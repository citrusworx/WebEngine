import { once } from "node:events";
import http from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import * as seltzer from "../index.js";
import {
    AbortError,
    DEFAULT_BODY_LIMIT_BYTES,
    DEFAULT_CLIENT_TIMEOUT_MS,
    DEFAULT_HEADERS_TIMEOUT_MS,
    DEFAULT_IDEMPOTENCY_TTL_MS,
    DEFAULT_KEEP_ALIVE_TIMEOUT_MS,
    DEFAULT_LISTEN_HOST,
    DEFAULT_REQUEST_TIMEOUT_MS,
    HttpError,
    MAX_IDEMPOTENCY_KEY_LENGTH,
    MemoryIdempotencyStore,
    NetworkError,
    response,
    STAGE_NAMES,
    Seltzer,
    TimeoutError,
    UnboundOperationsError,
    UrlError,
    client,
    createClient,
    generateRoutes,
    isExplicitResponse,
    isResponseData,
    resolveRequestUrl,
    validationError,
    type ApiOperation,
    type ResponseData,
} from "../index.js";

const servers: http.Server[] = [];

afterEach(async () => {
    await Promise.all(
        servers.splice(0).map(
            (server) =>
                new Promise<void>((resolve) => {
                    server.closeAllConnections?.();
                    if (!server.listening) {
                        resolve();
                        return;
                    }
                    server.close(() => resolve());
                    server.closeIdleConnections?.();
                }),
        ),
    );
});

async function listen(server: http.Server): Promise<number> {
    servers.push(server);
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string") {
        throw new Error("Expected TCP address");
    }
    return address.port;
}

function appBase(app: Seltzer): Promise<string> {
    const server = app.listen(0, { onListening: () => undefined });
    servers.push(server);
    return new Promise((resolve, reject) => {
        server.once("listening", () => {
            const address = server.address();
            if (!address || typeof address === "string") {
                reject(new Error("Expected TCP address"));
                return;
            }
            resolve(`http://127.0.0.1:${address.port}`);
        });
        server.once("error", reject);
    });
}

const PUBLIC_RUNTIME_EXPORTS = [
    "AbortError",
    "DEFAULT_BODY_LIMIT_BYTES",
    "DEFAULT_CLIENT_TIMEOUT_MS",
    "DEFAULT_HEADERS_TIMEOUT_MS",
    "DEFAULT_IDEMPOTENCY_TTL_MS",
    "DEFAULT_KEEP_ALIVE_TIMEOUT_MS",
    "DEFAULT_LISTEN_HOST",
    "DEFAULT_REQUEST_TIMEOUT_MS",
    "HttpError",
    "MAX_IDEMPOTENCY_KEY_LENGTH",
    "MemoryIdempotencyStore",
    "NetworkError",
    "STAGE_NAMES",
    "Seltzer",
    "TimeoutError",
    "UnboundOperationsError",
    "UrlError",
    "client",
    "createClient",
    "generateRoutes",
    "isExplicitResponse",
    "isResponseData",
    "resolveRequestUrl",
    "response",
    "send",
    "validationError",
];

describe("public API freeze", () => {
    it("keeps the root runtime export set and constant values", () => {
        expect(Object.keys(seltzer).sort()).toEqual(PUBLIC_RUNTIME_EXPORTS);
        expect(DEFAULT_BODY_LIMIT_BYTES).toBe(1_048_576);
        expect(DEFAULT_CLIENT_TIMEOUT_MS).toBe(30_000);
        expect(DEFAULT_HEADERS_TIMEOUT_MS).toBe(20_000);
        expect(DEFAULT_KEEP_ALIVE_TIMEOUT_MS).toBe(5_000);
        expect(DEFAULT_REQUEST_TIMEOUT_MS).toBe(30_000);
        expect(DEFAULT_IDEMPOTENCY_TTL_MS).toBe(86_400_000);
        expect(DEFAULT_LISTEN_HOST).toBe("127.0.0.1");
        expect(MAX_IDEMPOTENCY_KEY_LENGTH).toBe(255);
        expect([...STAGE_NAMES]).toEqual([
            "parse",
            "context",
            "route",
            "validate",
            "idempotency",
            "handle",
            "response",
            "send",
        ]);
    });

    it("keeps the documented error classes and codes", () => {
        const httpError = new HttpError(
            404,
            "Not Found",
            { "content-type": "application/json" },
            { error: "missing" },
            '{"error":"missing"}',
        );
        expect(httpError).toBeInstanceOf(Error);
        expect(httpError.name).toBe("HttpError");
        expect(httpError.code).toBe("HTTP_ERROR");
        expect(httpError.status).toBe(404);
        expect(httpError.statusText).toBe("Not Found");
        expect(httpError.headers).toEqual({ "content-type": "application/json" });
        expect(httpError.body).toEqual({ error: "missing" });
        expect(httpError.message).toBe('HTTP 404 Not Found: {"error":"missing"}');

        const timeoutError = new TimeoutError(1500);
        expect(timeoutError).toBeInstanceOf(Error);
        expect(timeoutError.name).toBe("TimeoutError");
        expect(timeoutError.code).toBe("TIMEOUT");
        expect(timeoutError.timeoutMs).toBe(1500);
        expect(timeoutError.message).toBe("Request timed out after 1500ms");

        const abortCause = new Error("caller stopped");
        const abortError = new AbortError(abortCause);
        expect(abortError).toBeInstanceOf(Error);
        expect(abortError.name).toBe("AbortError");
        expect(abortError.code).toBe("ABORTED");
        expect(abortError.reason).toBe(abortCause);
        expect(abortError.message).toBe("caller stopped");
        expect(new AbortError().message).toBe("The request was aborted");

        const networkCause = new Error("socket closed");
        const networkError = new NetworkError("request failed", { cause: networkCause });
        expect(networkError).toBeInstanceOf(Error);
        expect(networkError.name).toBe("NetworkError");
        expect(networkError.code).toBe("NETWORK");
        expect(networkError.cause).toBe(networkCause);

        const urlError = new UrlError("Invalid URL");
        expect(urlError).toBeInstanceOf(Error);
        expect(urlError.name).toBe("UrlError");
        expect(urlError.code).toBe("INVALID_URL");

        const operation: ApiOperation = {
            resource: "items",
            crud: "list",
            name: "listItems",
            method: "GET",
            path: "/items",
        };
        const unbound = new UnboundOperationsError([operation]);
        expect(unbound).toBeInstanceOf(Error);
        expect(unbound.name).toBe("UnboundOperationsError");
        expect(unbound.operations).toEqual([operation]);
        expect(unbound.message).toContain("listItems GET /items");

        const explicit = response({ status: 201, body: { ok: true } });
        expect(isExplicitResponse(explicit)).toBe(true);
        expect(isResponseData(explicit)).toBe(true);
        expect(isExplicitResponse({ status: 201, body: { ok: true } })).toBe(false);

        const invalid = validationError([{ path: ["items", 0, "name"], message: "Required" }]);
        expect(invalid).toEqual({
            status: 400,
            body: {
                error: "Validation failed",
                issues: [{ path: ["items", 0, "name"], message: "Required" }],
            },
        });
    });

    it("keeps the outbound client surface and error mapping", async () => {
        const server = http.createServer((req, res) => {
            if (req.url === "/items") {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ id: "item-1", name: "demo" }));
                return;
            }
            if (req.url === "/missing") {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "not found" }));
                return;
            }
            if (req.url === "/slow") {
                setTimeout(() => {
                    if (!res.destroyed) {
                        res.writeHead(200, { "Content-Type": "application/json" });
                        res.end("{}");
                    }
                }, 80);
                return;
            }
            res.writeHead(204);
            res.end();
        });
        const port = await listen(server);
        const baseUrl = `http://127.0.0.1:${port}`;

        const typed = createClient<{ id: string; name: string }>({
            baseUrl,
            decode: (body) => {
                const value = body as { id?: unknown; name?: unknown };
                if (typeof value.id !== "string" || typeof value.name !== "string") {
                    throw new Error("Invalid item");
                }
                return { id: value.id, name: value.name };
            },
        });
        await expect(typed.get({ path: "/items", endpoint: "items.get" })).resolves.toEqual({
            id: "item-1",
            name: "demo",
        });

        await expect(
            typed.get({ path: "/missing", endpoint: "items.missing" }),
        ).rejects.toMatchObject({
            name: "HttpError",
            code: "HTTP_ERROR",
            status: 404,
            statusText: "Not Found",
            body: { error: "not found" },
        });

        await expect(
            typed.get({ path: "/slow", endpoint: "items.slow", options: { timeout: 10 } }),
        ).rejects.toMatchObject({
            name: "TimeoutError",
            code: "TIMEOUT",
            timeoutMs: 10,
        });

        const aborted = new AbortController();
        aborted.abort(new Error("caller stopped"));
        await expect(
            typed.get({
                path: "/items",
                endpoint: "items.aborted",
                options: { signal: aborted.signal },
            }),
        ).rejects.toMatchObject({
            name: "AbortError",
            code: "ABORTED",
            reason: expect.any(Error),
        });

        await expect(
            typed.get({ path: "https://example.test/items", endpoint: "items.absolute" }),
        ).rejects.toBeInstanceOf(UrlError);

        const closed = http.createServer();
        const closedPort = await listen(closed);
        await new Promise<void>((resolve) => closed.close(() => resolve()));
        const unreachable = createClient({ baseUrl: `http://127.0.0.1:${closedPort}` });
        await expect(
            unreachable.get({ path: "/items", endpoint: "items.unreachable" }),
        ).rejects.toBeInstanceOf(NetworkError);

        expect(typeof client.get).toBe("function");
        expect(typeof client.post).toBe("function");
        expect(resolveRequestUrl("https://api.example/v1/", "/items", { query: { limit: 2 } })).toBe(
            "https://api.example/v1/items?limit=2",
        );
        expect(() => resolveRequestUrl(undefined, "https://example.test/items")).toThrow(UrlError);
    });

    it("keeps the Emerging idempotency, adapter, and validation surfaces compatible", async () => {
        let now = 1_000;
        const store = new MemoryIdempotencyStore({ now: () => now });
        const begun = await store.begin("scope:key", "fingerprint", 500);
        expect(begun.outcome).toBe("started");
        if (begun.outcome !== "started") {
            throw new Error("Expected a started reservation");
        }
        await store.complete("scope:key", "fingerprint", begun.leaseToken, {
            status: 201,
            body: { stored: true },
        });
        await expect(store.begin("scope:key", "fingerprint", 500)).resolves.toMatchObject({
            outcome: "replay",
            response: { status: 201, body: { stored: true } },
        });
        await store.release("scope:key", "fingerprint", begun.leaseToken);
        now = 2_000;
        await expect(store.begin("scope:key", "fingerprint", 500)).resolves.toMatchObject({
            outcome: "started",
        });

        let calls = 0;
        const app = Seltzer.init({
            idempotency: { scope: () => ({ principalId: "compat-tester" }), store },
        })
            .adapter({
                adapter: "node:http",
                options: { baseUrl: "https://stash.example", headers: { "X-App": "1" } },
            })
            .replace("validate", (ctx) => {
                const raw = ctx.body;
                const parsedName =
                    typeof raw === "object" &&
                    raw !== null &&
                    "name" in raw &&
                    typeof (raw as { name?: unknown }).name === "string"
                        ? (raw as { name: string }).name
                        : null;
                ctx.valid = { body: { parsedName } };
            })
            .route({
                method: "GET",
                path: "/adapter",
                handler: (ctx): ResponseData => ({ body: { options: ctx.options ?? null } }),
            })
            .route({
                method: "POST",
                path: "/jobs",
                handler: (ctx): ResponseData => {
                    calls += 1;
                    return {
                        status: 201,
                        headers: { "X-Job": "created" },
                        body: { call: calls, valid: ctx.valid ?? null },
                    };
                },
            });

        const baseUrl = await appBase(app);

        const adapter = await fetch(`${baseUrl}/adapter`);
        expect(adapter.status).toBe(200);
        expect(await adapter.json()).toEqual({
            options: {
                baseUrl: "https://stash.example",
                headers: { "X-App": "1" },
            },
        });

        const body = JSON.stringify({ name: "demo" });
        const first = await fetch(`${baseUrl}/jobs`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Idempotency-Key": "compat-1" },
            body,
        });
        expect(first.status).toBe(201);
        expect(first.headers.get("x-job")).toBe("created");
        expect(await first.json()).toEqual({ call: 1, valid: { body: { parsedName: "demo" } } });

        const replay = await fetch(`${baseUrl}/jobs`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Idempotency-Key": "compat-1" },
            body,
        });
        expect(replay.status).toBe(201);
        expect(replay.headers.get("idempotent-replayed")).toBe("true");
        expect(await replay.json()).toEqual({ call: 1, valid: { body: { parsedName: "demo" } } });
        expect(calls).toBe(1);

        const operation: ApiOperation = {
            resource: "items",
            crud: "list",
            name: "listItems",
            method: "GET",
            path: "/items",
        };
        expect(() => generateRoutes([operation], {})).toThrowError(UnboundOperationsError);
    });
});
