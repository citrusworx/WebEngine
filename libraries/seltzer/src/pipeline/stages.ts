import type { IncomingMessage, ServerResponse } from "node:http";
import { genericInternalError, logInvalidReturn, routePhrase } from "../core/log.js";
import { guardRawResponse } from "../core/raw-response.js";
import { DEFAULT_BODY_LIMIT_BYTES } from "../core/types.js";
import {
    isResponseData,
    prepareResponse,
    ResponsePreparationError,
    type ResponseData,
    writePreparedResponse,
} from "../core/response.js";
import { settleIdempotency } from "./idempotency.js";
import type { CompiledRoute } from "./router.js";
import { allowedMethods, matchRoute, paramsFromMatch } from "./router.js";
import type { PipelineContext, Stage } from "./types.js";

class InvalidJsonError extends Error {
    constructor() {
        super("Invalid JSON body");
        this.name = "InvalidJsonError";
    }
}

class PayloadTooLargeError extends Error {
    constructor() {
        super("Payload Too Large");
        this.name = "PayloadTooLargeError";
    }
}

function declaredContentLength(req: IncomingMessage): number | undefined {
    const raw = req.headers["content-length"];
    if (typeof raw !== "string" || !/^\d+$/.test(raw)) {
        return undefined;
    }

    const value = Number(raw);
    return Number.isSafeInteger(value) ? value : undefined;
}

/** Drop the rest of the socket after the response is written. Do not buffer it. */
function stopReading(req: IncomingMessage, res: ServerResponse): void {
    const destroy = () => {
        if (!req.destroyed) {
            req.destroy();
        }
    };

    req.on("error", () => undefined);

    if (res.writableFinished || res.destroyed) {
        destroy();
        return;
    }

    res.once("finish", destroy);
    res.once("close", destroy);
}

async function readBody(
    req: IncomingMessage,
    res: ServerResponse,
    limit: number,
): Promise<{ body: unknown; raw: Buffer }> {
    if (limit !== 0) {
        const declared = declaredContentLength(req);
        if (declared !== undefined && declared > limit) {
            stopReading(req, res);
            throw new PayloadTooLargeError();
        }
    }

    const chunks: Buffer[] = [];
    let received = 0;

    for await (const chunk of req) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        received += buf.length;
        if (limit !== 0 && received > limit) {
            stopReading(req, res);
            throw new PayloadTooLargeError();
        }
        chunks.push(buf);
    }

    if (chunks.length === 0) {
        return { body: undefined, raw: Buffer.alloc(0) };
    }

    const raw = Buffer.concat(chunks);
    const text = raw.toString("utf8");
    const contentType = String(req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();

    if (contentType === "application/json" || contentType.endsWith("+json")) {
        try {
            return { body: JSON.parse(text) as unknown, raw };
        } catch {
            throw new InvalidJsonError();
        }
    }

    return { body: text, raw };
}

function normalizeHeaders(headers: IncomingMessage["headers"]): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(headers)) {
        if (typeof value === "string") {
            result[key.toLowerCase()] = value;
        } else if (Array.isArray(value)) {
            result[key.toLowerCase()] = value.join(", ");
        }
    }
    return result;
}

function queryFromUrl(url: URL): Record<string, string> {
    // Own data properties, including __proto__; repeated keys remain last-wins.
    return Object.fromEntries(url.searchParams);
}

/**
 * Read the request body.
 * Invalid JSON is 400. A body over `bodyLimit` is 413 and is not read further.
 * GET/HEAD skip the body. An empty body is `undefined`.
 * Non-JSON content types are a UTF-8 string (not 415).
 */
export async function parseStage(ctx: PipelineContext): Promise<ResponseData | void> {
    const method = ctx.req.method ?? "GET";
    if (method === "GET" || method === "HEAD") {
        return;
    }

    const limit = ctx.bodyLimit ?? DEFAULT_BODY_LIMIT_BYTES;

    try {
        const parsed = await readBody(ctx.req, ctx.res, limit);
        ctx.body = parsed.body;
        ctx.rawBody = parsed.raw;
    } catch (error) {
        if (error instanceof PayloadTooLargeError) {
            return { status: 413, body: { error: "Payload Too Large" } };
        }

        if (error instanceof InvalidJsonError) {
            return { status: 400, body: { error: "Invalid JSON body" } };
        }

        throw error;
    }
}

/** Normalize method, path, query, and headers onto ctx. */
export function contextStage(ctx: PipelineContext): void {
    const url = new URL(ctx.req.url || "/", `http://${ctx.req.headers.host ?? "localhost"}`);
    ctx.method = ctx.req.method ?? "GET";
    ctx.path = url.pathname;
    ctx.query = queryFromUrl(url);
    ctx.headers = normalizeHeaders(ctx.req.headers);
}

export function createRouteStage(getRoutes: () => CompiledRoute[]): Stage {
    return (ctx) => {
        const routes = getRoutes();
        const match = matchRoute(routes, ctx.method, ctx.path);
        if (!match) {
            const allowed = allowedMethods(routes, ctx.path);
            if (allowed.length > 0) {
                return {
                    status: 405,
                    headers: { Allow: allowed.join(", ") },
                    body: { error: "Method Not Allowed" },
                };
            }

            return { status: 404, body: { error: "Not Found" } };
        }

        try {
            ctx.params = paramsFromMatch(match, ctx.path);
        } catch (error) {
            if (error instanceof URIError) {
                return { status: 400, body: { error: "Malformed path parameter" } };
            }

            throw error;
        }

        ctx.route = match;
    };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** YAML convention: `string.required`, `int.required`, … */
function isRequiredSpec(spec: string): boolean {
    return spec.split(".").includes("required");
}

function isPresent(value: unknown): boolean {
    if (value === undefined || value === null) {
        return false;
    }

    if (typeof value === "string") {
        return value.trim().length > 0;
    }

    return true;
}

/**
 * Enforce `.required` keys from `ctx.route.contract.body` on `ctx.body`.
 *
 * Presence only. The words `string` and `int` in a spec are not type checks.
 * Numbers, booleans, objects, and arrays count as present. `undefined`,
 * `null`, and blank strings do not.
 *
 * No body specs, or specs with no `.required` token, return undefined.
 * This stage does not read or write `ctx.valid` and does not replace
 * `ctx.body`. After a normal request, `ctx.valid` is still `undefined`
 * unless an earlier hook assigned it.
 *
 * Failures keep the presence messages, not `validationError()`:
 * `{ error: "Request body must be an object" }`,
 * `{ error: "Missing required field: email" }`, or
 * `{ error: "Missing required fields: email, name" }` (spec key order).
 *
 * `replace("validate", …)` removes this stage. Richer checks, including Zod,
 * belong in that replacement: set `ctx.valid` and return `validationError(issues)`.
 */
export function validateStage(ctx: PipelineContext): ResponseData | void {
    const specs = ctx.route?.contract?.body;
    if (!specs) {
        return;
    }

    const required = Object.entries(specs)
        .filter(([, spec]) => isRequiredSpec(spec))
        .map(([field]) => field);

    if (required.length === 0) {
        return;
    }

    const payload = ctx.body;
    if (!isPlainObject(payload)) {
        return { status: 400, body: { error: "Request body must be an object" } };
    }

    const missing = required.filter(
        (field) => !Object.prototype.hasOwnProperty.call(payload, field) || !isPresent(payload[field]),
    );
    if (missing.length === 0) {
        return;
    }

    const label = missing.length === 1 ? "field" : "fields";
    return {
        status: 400,
        body: { error: `Missing required ${label}: ${missing.join(", ")}` },
    };
}

export async function handleStage(ctx: PipelineContext): Promise<void> {
    if (!ctx.route) {
        return;
    }

    const real = ctx.res;
    ctx.res = guardRawResponse(real);
    try {
        ctx.response = await ctx.route.handler(ctx);
    } finally {
        ctx.res = real;
    }
}

/**
 * Reject non-ResponseData handler results with 500 and a log line that
 * names the route and the returned value. Defaults for valid results live in `send`.
 */
export function responseStage(ctx: PipelineContext): void {
    if (isResponseData(ctx.response)) {
        return;
    }

    logInvalidReturn(ctx, ctx.response, routePhrase(ctx));
    ctx.response = {
        status: 500,
        body: {
            error: "Internal Server Error",
            message:
                "Handler must return ResponseData ({ status?, headers?, body? }). Bare values are not wrapped.",
        },
    };
}

export async function sendStage(ctx: PipelineContext): Promise<void> {
    if (!isResponseData(ctx.response)) {
        logInvalidReturn(ctx, ctx.response, `${routePhrase(ctx)} send`);
        ctx.response = genericInternalError();
    }

    const sendOptions = {
        head: (ctx.method ?? "").toUpperCase() === "HEAD",
    };
    let prepared;
    try {
        prepared = prepareResponse(ctx.response, sendOptions);
    } catch (error) {
        const message =
            error instanceof ResponsePreparationError ? error.message : "Response could not be prepared.";
        ctx.response = genericInternalError();
        emitPreparationLog(ctx, message, error);
        prepared = prepareResponse(ctx.response, sendOptions);
    }

    await settleIdempotency(ctx);

    writePreparedResponse(ctx.res, prepared);
}

function emitPreparationLog(ctx: PipelineContext, message: string, error: unknown): void {
    const cause =
        error instanceof ResponsePreparationError && error.cause instanceof Error
            ? `: ${error.cause.message}`
            : "";
    const logger = ctx.logger ?? console.error;
    try {
        logger(`Seltzer: ${routePhrase(ctx)} response preparation failed: ${message}${cause}`);
    } catch {
        // Logging must not change the controlled 500 response.
    }
}
