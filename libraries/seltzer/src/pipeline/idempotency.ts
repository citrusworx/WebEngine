import { emitLog, routePhrase } from "../core/log.js";
import {
    cloneResponse,
    fingerprintBytes,
    MAX_IDEMPOTENCY_KEY_LENGTH,
    type IdempotencyResponse,
} from "../core/idempotency.js";
import { isResponseData, type ResponseData } from "../core/response.js";
import { parseRequestTarget } from "./request-target.js";
import type { PipelineContext } from "./types.js";

const REPLAY_HEADER = "Idempotent-Replayed";
const IDEMPOTENT_METHODS = new Set(["POST", "PATCH"]);
const FINGERPRINT_VERSION = "seltzer-idempotency-fingerprint-v2";
const STORAGE_KEY_VERSION = "seltzer-idempotency-key-v2";

/**
 * Reserve `Idempotency-Key` for POST and PATCH, or replay a stored response.
 *
 * No header, any other method, or `idempotency` left unset on ctx: continue.
 * An empty key or a key longer than 255 characters is 400 and does not reserve.
 * Same key and body fingerprint while the first request is in flight is 409.
 * Same key with a different body fingerprint is 422, including while the first
 * request is still in flight. A completed match returns the stored response
 * with `Idempotent-Replayed: true` and does not run the handler.
 *
 * The reservation is finished in `send`, after the final status is known.
 */
export async function idempotencyStage(ctx: PipelineContext): Promise<ResponseData | void> {
    const config = ctx.idempotency;
    if (!config) {
        return;
    }

    const method = (ctx.method ?? "").toUpperCase();
    if (!IDEMPOTENT_METHODS.has(method)) {
        return;
    }

    if (hasDuplicateHeader(ctx.req.rawHeaders, "idempotency-key")) {
        return {
            status: 400,
            body: { error: "Duplicate Idempotency-Key headers are not allowed" },
        };
    }

    const key = headerValue(ctx.headers, "idempotency-key");
    if (key === undefined) {
        return;
    }
    if (key.length < 1 || key.length > MAX_IDEMPOTENCY_KEY_LENGTH) {
        return {
            status: 400,
            body: { error: "Idempotency-Key must be 1-255 characters" },
        };
    }

    const scope = config.scope ? await config.scope(ctx) : undefined;
    if (!isResolvedScope(scope)) {
        return {
            status: 500,
            body: { error: "Idempotency scope was not resolved" },
        };
    }

    const routePattern = ctx.route?.path;
    const fingerprint = requestFingerprint(ctx, method, routePattern);
    const storageKey = storageKeyFor({
        tenantId: scope.tenantId,
        principalId: scope.principalId,
        method,
        routePattern,
        path: ctx.path ?? "",
        key,
    });
    const result = await config.store.begin(storageKey, fingerprint, config.ttlMs);
    if (result.outcome === "started") {
        ctx.idempotencyClaim = { key: storageKey, fingerprint, leaseToken: result.leaseToken };
        return;
    }
    if (result.outcome === "pending") {
        return {
            status: 409,
            body: { error: "Idempotency key is already in progress" },
        };
    }
    if (result.outcome === "mismatch") {
        return {
            status: 422,
            body: { error: "Idempotency key was used with a different request body" },
        };
    }
    if (result.outcome === "capacity") {
        return {
            status: 503,
            body: { error: "Idempotency store capacity exceeded" },
        };
    }

    return replay(result.response);
}

/**
 * Store a finished 2xx/4xx response except 401, 403, and 429, or release the
 * reservation otherwise.
 * Called from `send` so `before("send")` hooks are part of the cached result.
 * A store failure is logged. The HTTP response is still written.
 * If storing a cacheable response throws, the reservation is released.
 */
export async function settleIdempotency(ctx: PipelineContext): Promise<void> {
    const claim = ctx.idempotencyClaim;
    const config = ctx.idempotency;
    if (!claim || !config) {
        return;
    }
    ctx.idempotencyClaim = undefined;

    const data = ctx.response;
    const status = isResponseData(data) ? (data.status ?? 200) : 500;
    const cacheable = isResponseData(data) && isCacheableStatus(status);

    try {
        if (cacheable) {
            await config.store.complete(claim.key, claim.fingerprint, claim.leaseToken, toStored(data));
            return;
        }
        await config.store.release(claim.key, claim.fingerprint, claim.leaseToken);
    } catch (error) {
        emitLog(
            ctx,
            `Seltzer: ${routePhrase(ctx)} idempotency store failed: ${
                error instanceof Error ? error.message : String(error)
            }`,
        );
        if (!cacheable) {
            return;
        }
        try {
            await config.store.release(claim.key, claim.fingerprint, claim.leaseToken);
        } catch {
            // The response is already decided. A stuck key expires with its TTL.
        }
    }
}

function replay(stored: IdempotencyResponse): ResponseData {
    const copy = cloneResponse(stored);
    return {
        status: copy.status,
        headers: { ...(copy.headers ?? {}), [REPLAY_HEADER]: "true" },
        body: copy.body,
    };
}

function toStored(data: ResponseData): IdempotencyResponse {
    return cloneResponse({
        status: data.status ?? 200,
        headers: data.headers,
        body: data.body,
    });
}

function isResolvedScope(value: unknown): value is { principalId: string; tenantId?: string } {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }
    const scope = value as { principalId?: unknown; tenantId?: unknown };
    if (typeof scope.principalId !== "string" || scope.principalId.length === 0) {
        return false;
    }
    return scope.tenantId === undefined || (typeof scope.tenantId === "string" && scope.tenantId.length > 0);
}

function requestFingerprint(
    ctx: PipelineContext,
    method: string,
    routePattern: string | undefined,
): string {
    return fingerprintBytes(
        Buffer.from(
            JSON.stringify({
                version: FINGERPRINT_VERSION,
                method,
                routePattern,
                path: ctx.path ?? "",
                query: canonicalQuery(ctx),
                contentType: normalizedContentType(headerValue(ctx.headers, "content-type")),
                bodySha256: fingerprintBytes(bodyBytes(ctx)),
            }),
            "utf8",
        ),
    );
}

function storageKeyFor(input: {
    tenantId: string | undefined;
    principalId: string;
    method: string;
    routePattern: string | undefined;
    path: string;
    key: string;
}): string {
    return JSON.stringify([
        STORAGE_KEY_VERSION,
        "scope",
        input.tenantId ?? null,
        input.principalId,
        input.method,
        input.routePattern ?? input.path,
        input.key,
    ]);
}

function canonicalQuery(ctx: PipelineContext): [string, string][] {
    const target = parseRequestTarget(ctx.req.url);
    if (!target) {
        return [];
    }

    return [...target.queryEntries].sort(([leftKey, leftValue], [rightKey, rightValue]) => {
        if (leftKey !== rightKey) {
            return leftKey < rightKey ? -1 : 1;
        }
        if (leftValue === rightValue) {
            return 0;
        }
        return leftValue < rightValue ? -1 : 1;
    });
}

function normalizedContentType(value: string | undefined): string {
    return (value ?? "").split(";")[0].trim().toLowerCase();
}

/**
 * Auth denials and rate limits depend on state that can change inside the
 * TTL, so a cached denial would outlive the condition that caused it.
 */
function isCacheableStatus(status: number): boolean {
    if (!Number.isInteger(status) || status < 200 || status > 499) {
        return false;
    }

    return status !== 401 && status !== 403 && status !== 429;
}

/** Two field lines would be joined into one ambiguous key by normalization. */
function hasDuplicateHeader(rawHeaders: string[] | undefined, name: string): boolean {
    if (!Array.isArray(rawHeaders)) {
        return false;
    }

    let count = 0;
    for (let index = 0; index < rawHeaders.length; index += 2) {
        if (rawHeaders[index]?.toLowerCase() === name) {
            count += 1;
            if (count > 1) {
                return true;
            }
        }
    }

    return false;
}

function headerValue(headers: Record<string, string>, name: string): string | undefined {
    if (Object.prototype.hasOwnProperty.call(headers, name)) {
        return headers[name];
    }
    const lower = name.toLowerCase();
    for (const [key, value] of Object.entries(headers)) {
        if (key.toLowerCase() === lower) {
            return value;
        }
    }
    return undefined;
}

/**
 * SHA-256 input. `parse` sets `rawBody` to the exact bytes.
 * A replacement `parse` that omits `rawBody` is fingerprinted from `ctx.body`:
 * bytes as-is, strings as UTF-8, anything else as `JSON.stringify`.
 */
function bodyBytes(ctx: PipelineContext): Buffer {
    if (ctx.rawBody !== undefined) {
        return ctx.rawBody;
    }
    const body = ctx.body;
    if (body === undefined || body === null) {
        return Buffer.alloc(0);
    }
    if (Buffer.isBuffer(body)) {
        return body;
    }
    if (body instanceof Uint8Array) {
        return Buffer.from(body.buffer, body.byteOffset, body.byteLength);
    }
    if (typeof body === "string") {
        return Buffer.from(body, "utf8");
    }
    return Buffer.from(JSON.stringify(body) ?? "", "utf8");
}
