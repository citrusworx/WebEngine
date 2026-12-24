import { createHash, randomUUID } from "node:crypto";

/** How long a stored response and an in-flight reservation live. 24 hours. */
export const DEFAULT_IDEMPOTENCY_TTL_MS = 86_400_000;

/** `Idempotency-Key` must be this many characters or fewer. */
export const MAX_IDEMPOTENCY_KEY_LENGTH = 255;

/**
 * Final response kept for replay. `body` may be a `Buffer`.
 * `status` is the status `send` would use (`200` when the handler omitted it).
 */
export type IdempotencyResponse = {
    status: number;
    headers?: Record<string, string>;
    body?: unknown;
};

/**
 * Result of an atomic {@link IdempotencyStore.begin}.
 *
 * - `started` — this caller owns the in-flight reservation.
 * - `pending` — the same key and fingerprint are already in flight (409).
 * - `mismatch` — the key is stored with a different fingerprint, in flight or complete (422).
 * - `replay` — a completed response for this fingerprint is still inside its TTL.
 */
export type IdempotencyBeginResult =
    | { outcome: "started"; leaseToken: string }
    | { outcome: "pending" }
    | { outcome: "mismatch" }
    | { outcome: "capacity" }
    | { outcome: "replay"; response: IdempotencyResponse };

/**
 * Persistence for the built-in idempotency stage.
 *
 * `begin` must be atomic for one key: either insert a new in-flight reservation
 * or return the record already stored. Do not await between the read and the insert.
 * The stage scopes keys with a version marker, the resolved principal / tenant
 * scope, method, route pattern or path, and the client supplied key. Credential
 * strings and raw tokens must not be stored in the key.
 *
 * `complete` stores a finished 2xx/3xx/4xx response. `release` drops an in-flight
 * reservation after a 5xx or a thrown error so the client can retry.
 * Both require the opaque lease token returned from `begin({ outcome:
 * "started" })` and no-op when the fingerprint or lease token does not match
 * the pending reservation.
 */
export interface IdempotencyStore {
    begin(key: string, fingerprint: string, ttlMs: number): Promise<IdempotencyBeginResult>;
    complete(
        key: string,
        fingerprint: string,
        leaseToken: string,
        response: IdempotencyResponse,
    ): Promise<void>;
    release(key: string, fingerprint: string, leaseToken: string): Promise<void>;
}

export type MemoryIdempotencyStoreOptions = {
    /** Clock for TTL checks. Default `Date.now`. Tests pass a fake. */
    now?: () => number;
    /**
     * When the map grows past this many records, scan a bounded batch and drop
     * expired ones. Default 1024. Live records are not evicted.
     */
    cleanupThreshold?: number;
    /** Maximum total pending plus completed records admitted. Default 10,000. */
    maxRecords?: number;
    /** Maximum live pending reservations admitted. Default 1,000. */
    maxPendingRecords?: number;
    /** Maximum stored response size in bytes. Larger responses are not replayed. Default 1 MiB. */
    maxCachedResponseBytes?: number;
};

type MemoryRecord = {
    fingerprint: string;
    state: "pending" | "complete";
    leaseToken: string;
    response?: IdempotencyResponse;
    expiresAt: number;
    ttlMs: number;
};

const CLEANUP_BATCH = 32;
const DEFAULT_MAX_RECORDS = 10_000;
const DEFAULT_MAX_PENDING_RECORDS = 1_000;
const DEFAULT_MAX_CACHED_RESPONSE_BYTES = 1_048_576;

/**
 * Process-local idempotency map.
 *
 * Expiry is lazy on each key, plus a bounded scan once the map is larger than
 * `cleanupThreshold`. There is no interval, so stored responses do not keep
 * the process alive.
 */
export class MemoryIdempotencyStore implements IdempotencyStore {
    private readonly records = new Map<string, MemoryRecord>();
    private readonly now: () => number;
    private readonly cleanupThreshold: number;
    private readonly maxRecords: number;
    private readonly maxPendingRecords: number;
    private readonly maxCachedResponseBytes: number;
    private sweepCursor?: IterableIterator<[string, MemoryRecord]>;

    constructor(options: MemoryIdempotencyStoreOptions = {}) {
        this.now = options.now ?? Date.now;
        const threshold = options.cleanupThreshold ?? 1024;
        if (!Number.isInteger(threshold) || threshold < 0) {
            throw new Error(
                "MemoryIdempotencyStore cleanupThreshold must be a non-negative integer.",
            );
        }
        this.cleanupThreshold = threshold;
        this.maxRecords = requireNonNegativeInteger(
            options.maxRecords ?? DEFAULT_MAX_RECORDS,
            "maxRecords",
        );
        this.maxPendingRecords = requireNonNegativeInteger(
            options.maxPendingRecords ?? DEFAULT_MAX_PENDING_RECORDS,
            "maxPendingRecords",
        );
        this.maxCachedResponseBytes = requireNonNegativeInteger(
            options.maxCachedResponseBytes ?? DEFAULT_MAX_CACHED_RESPONSE_BYTES,
            "maxCachedResponseBytes",
        );
    }

    async begin(key: string, fingerprint: string, ttlMs: number): Promise<IdempotencyBeginResult> {
        this.sweepExpired();
        const current = this.read(key);
        if (current) {
            if (current.fingerprint !== fingerprint) {
                return { outcome: "mismatch" };
            }
            if (current.state !== "complete" || current.response === undefined) {
                return { outcome: "pending" };
            }
            return { outcome: "replay", response: cloneResponse(current.response) };
        }

        const now = this.now();
        if (this.records.size >= this.maxRecords || this.pendingCount() >= this.maxPendingRecords) {
            return { outcome: "capacity" };
        }
        const leaseToken = randomUUID();
        this.records.set(key, {
            fingerprint,
            state: "pending",
            leaseToken,
            expiresAt: now + ttlMs,
            ttlMs,
        });
        return { outcome: "started", leaseToken };
    }

    async complete(
        key: string,
        fingerprint: string,
        leaseToken: string,
        response: IdempotencyResponse,
    ): Promise<void> {
        const current = this.read(key);
        if (
            !current ||
            current.fingerprint !== fingerprint ||
            current.leaseToken !== leaseToken ||
            current.state !== "pending"
        ) {
            return;
        }
        if (cachedResponseBytes(response) > this.maxCachedResponseBytes) {
            this.records.delete(key);
            return;
        }
        current.state = "complete";
        current.response = cloneResponse(response);
        current.expiresAt = this.now() + current.ttlMs;
    }

    async release(key: string, fingerprint: string, leaseToken: string): Promise<void> {
        const current = this.read(key);
        if (
            !current ||
            current.fingerprint !== fingerprint ||
            current.leaseToken !== leaseToken ||
            current.state !== "pending"
        ) {
            return;
        }
        this.records.delete(key);
    }

    /** Drop one expired key. Live records stay. */
    private read(key: string): MemoryRecord | undefined {
        const record = this.records.get(key);
        if (!record) {
            return undefined;
        }
        if (record.expiresAt <= this.now()) {
            this.records.delete(key);
            return undefined;
        }
        return record;
    }

    /** Visit a bounded batch, resuming across calls so live records cannot starve later entries. */
    private sweep(): void {
        if (this.records.size <= this.cleanupThreshold) {
            return;
        }
        this.sweepBatch();
    }

    /** Sweep all expired entries before capacity rejection. Live records stay. */
    private sweepExpired(): void {
        this.sweep();
        if (this.records.size < this.maxRecords && this.pendingCount() < this.maxPendingRecords) {
            return;
        }
        const now = this.now();
        for (const [key, record] of this.records) {
            if (record.expiresAt <= now) {
                this.records.delete(key);
            }
        }
        this.sweepCursor = undefined;
    }

    private sweepBatch(): void {
        const now = this.now();
        this.sweepCursor ??= this.records.entries();
        for (let scanned = 0; scanned < CLEANUP_BATCH; scanned += 1) {
            const next = this.sweepCursor.next();
            if (next.done) {
                this.sweepCursor = undefined;
                break;
            }
            const [key, record] = next.value;
            if (record.expiresAt <= now) {
                this.records.delete(key);
            }
        }
    }

    private pendingCount(): number {
        let count = 0;
        for (const record of this.records.values()) {
            if (record.state === "pending" && record.expiresAt > this.now()) {
                count += 1;
            }
        }
        return count;
    }
}

export function fingerprintBytes(bytes: Buffer): string {
    return createHash("sha256").update(bytes).digest("hex");
}

export function cloneResponse(response: IdempotencyResponse): IdempotencyResponse {
    return {
        status: response.status,
        headers: response.headers ? { ...response.headers } : undefined,
        body: cloneBody(response.body),
    };
}

function cloneBody(body: unknown): unknown {
    if (Buffer.isBuffer(body)) {
        return Buffer.from(body);
    }
    if (body instanceof Uint8Array) {
        return Buffer.from(body);
    }
    if (body !== null && typeof body === "object") {
        return structuredClone(body);
    }
    return body;
}

function requireNonNegativeInteger(value: number, name: string): number {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(`MemoryIdempotencyStore ${name} must be a non-negative integer.`);
    }
    return value;
}

function cachedResponseBytes(response: IdempotencyResponse): number {
    let bytes = 0;
    bytes += String(response.status).length;
    if (response.headers) {
        for (const [key, value] of Object.entries(response.headers)) {
            bytes += Buffer.byteLength(key) + Buffer.byteLength(value);
        }
    }
    const body = response.body;
    if (body === undefined) {
        return bytes;
    }
    if (Buffer.isBuffer(body)) {
        return bytes + body.byteLength;
    }
    if (body instanceof Uint8Array) {
        return bytes + body.byteLength;
    }
    if (typeof body === "string") {
        return bytes + Buffer.byteLength(body);
    }
    return bytes + Buffer.byteLength(JSON.stringify(body) ?? "");
}
