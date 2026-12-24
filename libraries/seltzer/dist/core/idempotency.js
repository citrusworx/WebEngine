import { createHash, randomUUID } from "node:crypto";
/** How long a stored response and an in-flight reservation live. 24 hours. */
export const DEFAULT_IDEMPOTENCY_TTL_MS = 86400000;
/** `Idempotency-Key` must be this many characters or fewer. */
export const MAX_IDEMPOTENCY_KEY_LENGTH = 255;
const CLEANUP_BATCH = 32;
const DEFAULT_MAX_RECORDS = 10000;
const DEFAULT_MAX_PENDING_RECORDS = 1000;
const DEFAULT_MAX_CACHED_RESPONSE_BYTES = 1048576;
/**
 * Process-local idempotency map.
 *
 * Expiry is lazy on each key, plus a bounded scan once the map is larger than
 * `cleanupThreshold`. There is no interval, so stored responses do not keep
 * the process alive.
 */
export class MemoryIdempotencyStore {
    constructor(options = {}) {
        this.records = new Map();
        this.now = options.now ?? Date.now;
        const threshold = options.cleanupThreshold ?? 1024;
        if (!Number.isInteger(threshold) || threshold < 0) {
            throw new Error("MemoryIdempotencyStore cleanupThreshold must be a non-negative integer.");
        }
        this.cleanupThreshold = threshold;
        this.maxRecords = requireNonNegativeInteger(options.maxRecords ?? DEFAULT_MAX_RECORDS, "maxRecords");
        this.maxPendingRecords = requireNonNegativeInteger(options.maxPendingRecords ?? DEFAULT_MAX_PENDING_RECORDS, "maxPendingRecords");
        this.maxCachedResponseBytes = requireNonNegativeInteger(options.maxCachedResponseBytes ?? DEFAULT_MAX_CACHED_RESPONSE_BYTES, "maxCachedResponseBytes");
    }
    async begin(key, fingerprint, ttlMs) {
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
    async complete(key, fingerprint, leaseToken, response) {
        const current = this.read(key);
        if (!current ||
            current.fingerprint !== fingerprint ||
            current.leaseToken !== leaseToken ||
            current.state !== "pending") {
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
    async release(key, fingerprint, leaseToken) {
        const current = this.read(key);
        if (!current ||
            current.fingerprint !== fingerprint ||
            current.leaseToken !== leaseToken ||
            current.state !== "pending") {
            return;
        }
        this.records.delete(key);
    }
    /** Drop one expired key. Live records stay. */
    read(key) {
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
    sweep() {
        if (this.records.size <= this.cleanupThreshold) {
            return;
        }
        this.sweepBatch();
    }
    /** Sweep all expired entries before capacity rejection. Live records stay. */
    sweepExpired() {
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
    sweepBatch() {
        const now = this.now();
        this.sweepCursor ?? (this.sweepCursor = this.records.entries());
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
    pendingCount() {
        let count = 0;
        for (const record of this.records.values()) {
            if (record.state === "pending" && record.expiresAt > this.now()) {
                count += 1;
            }
        }
        return count;
    }
}
export function fingerprintBytes(bytes) {
    return createHash("sha256").update(bytes).digest("hex");
}
export function cloneResponse(response) {
    return {
        status: response.status,
        headers: response.headers ? { ...response.headers } : undefined,
        body: cloneBody(response.body),
    };
}
function cloneBody(body) {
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
function requireNonNegativeInteger(value, name) {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(`MemoryIdempotencyStore ${name} must be a non-negative integer.`);
    }
    return value;
}
function cachedResponseBytes(response) {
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
//# sourceMappingURL=idempotency.js.map