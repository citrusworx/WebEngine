/** How long a stored response and an in-flight reservation live. 24 hours. */
export declare const DEFAULT_IDEMPOTENCY_TTL_MS = 86400000;
/** `Idempotency-Key` must be this many characters or fewer. */
export declare const MAX_IDEMPOTENCY_KEY_LENGTH = 255;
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
export type IdempotencyBeginResult = {
    outcome: "started";
    leaseToken: string;
} | {
    outcome: "pending";
} | {
    outcome: "mismatch";
} | {
    outcome: "capacity";
} | {
    outcome: "replay";
    response: IdempotencyResponse;
};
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
    complete(key: string, fingerprint: string, leaseToken: string, response: IdempotencyResponse): Promise<void>;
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
/**
 * Process-local idempotency map.
 *
 * Expiry is lazy on each key, plus a bounded scan once the map is larger than
 * `cleanupThreshold`. There is no interval, so stored responses do not keep
 * the process alive.
 */
export declare class MemoryIdempotencyStore implements IdempotencyStore {
    private readonly records;
    private readonly now;
    private readonly cleanupThreshold;
    private readonly maxRecords;
    private readonly maxPendingRecords;
    private readonly maxCachedResponseBytes;
    private sweepCursor?;
    constructor(options?: MemoryIdempotencyStoreOptions);
    begin(key: string, fingerprint: string, ttlMs: number): Promise<IdempotencyBeginResult>;
    complete(key: string, fingerprint: string, leaseToken: string, response: IdempotencyResponse): Promise<void>;
    release(key: string, fingerprint: string, leaseToken: string): Promise<void>;
    /** Drop one expired key. Live records stay. */
    private read;
    /** Visit a bounded batch, resuming across calls so live records cannot starve later entries. */
    private sweep;
    /** Sweep all expired entries before capacity rejection. Live records stay. */
    private sweepExpired;
    private sweepBatch;
    private pendingCount;
}
export declare function fingerprintBytes(bytes: Buffer): string;
export declare function cloneResponse(response: IdempotencyResponse): IdempotencyResponse;
