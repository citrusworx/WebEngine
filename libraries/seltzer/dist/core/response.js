import { validateHeaderName, validateHeaderValue } from "node:http";
const RESPONSE_DATA_KEYS = new Set(["status", "headers", "body"]);
function isPlainObject(value) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}
function isStringRecord(value) {
    if (!isPlainObject(value)) {
        return false;
    }
    return Object.values(value).every((entry) => typeof entry === "string");
}
/**
 * True when `value` is a ResponseData shape: a plain object whose keys are only
 * `status`, `headers`, and/or `body`. Bare payloads (objects, arrays, strings)
 * are not wrapped — handlers must return `{ body: ... }`.
 */
export function isResponseData(value) {
    if (!isPlainObject(value)) {
        return false;
    }
    for (const key of Object.keys(value)) {
        if (!RESPONSE_DATA_KEYS.has(key)) {
            return false;
        }
    }
    if (value.status !== undefined && typeof value.status !== "number") {
        return false;
    }
    if (value.headers !== undefined && !isStringRecord(value.headers)) {
        return false;
    }
    return true;
}
const RESPONSE_BRAND = Symbol.for("@citrusworx/seltzer.ResponseData");
/**
 * Mark an object as an explicit transport result for `generateRoutes`.
 * Unbranded `{ status?, headers?, body? }` payloads stay wrapped as `{ body }`.
 */
export function response(data) {
    const branded = { ...data };
    Object.defineProperty(branded, RESPONSE_BRAND, {
        value: true,
        enumerable: false,
    });
    return branded;
}
/** True when `value` was produced by {@link response}. */
export function isExplicitResponse(value) {
    return isResponseData(value) && RESPONSE_BRAND in value;
}
function hasContentType(headers) {
    return Object.keys(headers).some((key) => key.toLowerCase() === "content-type");
}
function isJsonBody(body) {
    if (body === null) {
        return true;
    }
    if (Array.isArray(body)) {
        return true;
    }
    if (typeof body !== "object") {
        return false;
    }
    if (Buffer.isBuffer(body) || body instanceof Uint8Array) {
        return false;
    }
    return true;
}
const TEXT_CONTENT_TYPE = "text/plain; charset=utf-8";
const JSON_CONTENT_TYPE = "application/json";
const BYTES_CONTENT_TYPE = "application/octet-stream";
export class ResponsePreparationError extends Error {
    constructor(message, cause) {
        super(message);
        this.name = "ResponsePreparationError";
        this.cause = cause;
    }
}
/** 204 and 304 must not include a message body. */
function statusOmitsBody(status) {
    return status === 204 || status === 304;
}
function setDefaultContentType(headers, value) {
    if (!hasContentType(headers)) {
        headers["Content-Type"] = value;
    }
}
function hasHeader(headers, name) {
    const lower = name.toLowerCase();
    return Object.keys(headers).some((key) => key.toLowerCase() === lower);
}
function byteLength(payload) {
    if (typeof payload === "string") {
        return Buffer.byteLength(payload);
    }
    return payload.byteLength;
}
function encodeBody(body, headers) {
    if (body === undefined) {
        return undefined;
    }
    if (typeof body === "string") {
        setDefaultContentType(headers, TEXT_CONTENT_TYPE);
        return body;
    }
    if (Buffer.isBuffer(body) || body instanceof Uint8Array) {
        setDefaultContentType(headers, BYTES_CONTENT_TYPE);
        return body;
    }
    if (isJsonBody(body) || typeof body === "number" || typeof body === "boolean") {
        setDefaultContentType(headers, JSON_CONTENT_TYPE);
        try {
            return JSON.stringify(body);
        }
        catch (error) {
            throw new ResponsePreparationError("Response body could not be serialized.", error);
        }
    }
    return String(body);
}
function resolveStatus(status) {
    const resolved = status ?? 200;
    if (!Number.isInteger(resolved) || resolved < 100 || resolved > 999) {
        throw new ResponsePreparationError(`Response status must be an integer from 100 through 999; received ${String(status)}.`);
    }
    return resolved;
}
function validateHeaders(headers) {
    for (const [name, value] of Object.entries(headers)) {
        try {
            validateHeaderName(name);
            validateHeaderValue(name, value);
        }
        catch (error) {
            throw new ResponsePreparationError(`Response header "${name}" is invalid.`, error);
        }
    }
}
export function prepareResponse(data, options = {}) {
    const status = resolveStatus(data.status);
    const headers = { ...(data.headers ?? {}) };
    if (statusOmitsBody(status)) {
        validateHeaders(headers);
        return { status, headers };
    }
    const payload = encodeBody(data.body, headers);
    if (options.head && payload !== undefined && !hasHeader(headers, "content-length")) {
        headers["Content-Length"] = String(byteLength(payload));
    }
    validateHeaders(headers);
    return { status, headers, payload: options.head ? undefined : payload };
}
function varyValues(value) {
    if (value === undefined) {
        return [];
    }
    const raw = Array.isArray(value) ? value.join(",") : String(value);
    return raw
        .split(",")
        .map((part) => part.trim())
        .filter((part) => part.length > 0);
}
function mergeVary(existing, next) {
    const seen = new Set();
    const merged = [];
    for (const value of [...varyValues(existing), ...varyValues(next)]) {
        const lower = value.toLowerCase();
        if (!seen.has(lower)) {
            seen.add(lower);
            merged.push(value);
        }
    }
    return merged.join(", ");
}
function mergePreparedWithExistingHeaders(res, headers) {
    const varyEntry = Object.entries(headers).find(([name]) => name.toLowerCase() === "vary");
    if (!varyEntry || !res.hasHeader("Vary")) {
        return headers;
    }
    return {
        ...headers,
        [varyEntry[0]]: mergeVary(res.getHeader("Vary"), varyEntry[1]),
    };
}
export function writePreparedResponse(res, prepared) {
    if (res.headersSent || res.destroyed || res.writableEnded) {
        return;
    }
    const headers = mergePreparedWithExistingHeaders(res, prepared.headers);
    res.writeHead(prepared.status, headers);
    res.end(prepared.payload);
}
/**
 * Apply ResponseData defaults and write the HTTP response.
 * No-op if headers were already sent.
 * Status 204 and 304 never include a body. `head: true` never includes a body.
 */
export function send(res, data, options = {}) {
    if (res.headersSent) {
        return;
    }
    writePreparedResponse(res, prepareResponse(data, options));
}
//# sourceMappingURL=response.js.map