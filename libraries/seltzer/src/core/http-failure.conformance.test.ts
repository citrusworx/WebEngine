import http from "node:http";
import net from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryIdempotencyStore } from "./idempotency.js";
import { Seltzer } from "./seltzer.js";
import type { ResponseData } from "./response.js";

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

async function listen(app: Seltzer, options: Parameters<Seltzer["listen"]>[1] = {}) {
    const server = app.listen(0, {
        ...options,
        onListening: options.onListening ?? (() => undefined),
    });
    servers.push(server);
    if (!server.listening) {
        await new Promise<void>((resolve, reject) => {
            server.once("listening", () => resolve());
            server.once("error", reject);
        });
    }
    return server;
}

function portOf(server: http.Server): number {
    const address = server.address();
    if (!address || typeof address === "string") {
        throw new Error("Expected TCP address");
    }
    return address.port;
}

function rawExchange(port: number, request: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const socket = net.connect(port, "127.0.0.1");
        let data = "";
        const timer = setTimeout(() => {
            socket.destroy();
            resolve(data || "<timeout>");
        }, 2000);
        socket.on("connect", () => socket.write(request));
        socket.on("data", (chunk) => {
            data += chunk.toString();
        });
        socket.on("close", () => {
            clearTimeout(timer);
            resolve(data);
        });
        socket.on("error", reject);
    });
}

describe("HTTP failure semantics", () => {
    it("answers a malformed absolute request target with 400 and ignores Host for routing", async () => {
        const logs: string[] = [];
        let handled = 0;
        const app = Seltzer.init({ logger: (message) => logs.push(message) })
            .route({
                method: "GET",
                path: "/ok",
                handler: (): ResponseData => {
                    handled += 1;
                    return { body: { ok: true } };
                },
            });
        const server = await listen(app);
        const port = portOf(server);

        const malformed = await rawExchange(
            port,
            "GET http://[ HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n",
        );
        expect(malformed).toMatch(/^HTTP\/1\.1 400 Bad Request/);
        expect(malformed).toContain('{"error":"Malformed request target"}');
        expect(handled).toBe(0);
        expect(logs).toEqual([]);

        const doubledSlash = await rawExchange(
            port,
            "GET //evil.example/ok HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n",
        );
        expect(doubledSlash).toMatch(/^HTTP\/1\.1 404 Not Found/);
        expect(handled).toBe(0);

        const absoluteForm = await rawExchange(
            port,
            "GET http://example.test/ok HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n",
        );
        expect(absoluteForm).toMatch(/^HTTP\/1\.1 200 OK/);
        expect(absoluteForm).toContain('{"ok":true}');
        expect(handled).toBe(1);

        const oddHost = await rawExchange(
            port,
            "GET /ok HTTP/1.1\r\nHost: bad host\r\nConnection: close\r\n\r\n",
        );
        expect(oddHost).toMatch(/^HTTP\/1\.1 200 OK/);
        expect(oddHost).toContain('{"ok":true}');
        expect(handled).toBe(2);
        expect(logs).toEqual([]);
    });

    it("rejects a chunked body over the limit with 413 and accepts one at the limit", async () => {
        let handled = 0;
        const app = Seltzer.init().route({
            method: "POST",
            path: "/upload",
            handler: (ctx): ResponseData => {
                handled += 1;
                return { body: { bytes: String(ctx.body).length } };
            },
        });
        const port = portOf(await listen(app, { bodyLimit: 8 }));

        const over = await rawExchange(
            port,
            [
                "POST /upload HTTP/1.1",
                "Host: 127.0.0.1",
                "Content-Type: text/plain",
                "Transfer-Encoding: chunked",
                "Connection: close",
                "",
                "4",
                "1234",
                "4",
                "5678",
                "4",
                "9abc",
                "0",
                "",
                "",
            ].join("\r\n"),
        );
        expect(over).toMatch(/^HTTP\/1\.1 413 Payload Too Large/);
        expect(over).toContain('{"error":"Payload Too Large"}');
        expect(handled).toBe(0);

        const exact = await rawExchange(
            port,
            [
                "POST /upload HTTP/1.1",
                "Host: 127.0.0.1",
                "Content-Type: text/plain",
                "Transfer-Encoding: chunked",
                "Connection: close",
                "",
                "4",
                "1234",
                "4",
                "5678",
                "0",
                "",
                "",
            ].join("\r\n"),
        );
        expect(exact).toMatch(/^HTTP\/1\.1 200 OK/);
        expect(exact).toContain('{"bytes":8}');
        expect(handled).toBe(1);
    });

    it("stops silently when the client disconnects mid-body and keeps serving", async () => {
        const logs: string[] = [];
        let handled = 0;
        let started!: () => void;
        const requestStarted = new Promise<void>((resolve) => {
            started = resolve;
        });
        const app = Seltzer.init({ logger: (message) => logs.push(message) })
            .before("parse", () => {
                started();
            })
            .route({
                method: "POST",
                path: "/upload",
                handler: (): ResponseData => {
                    handled += 1;
                    return { body: { ok: true } };
                },
            })
            .route({
                method: "GET",
                path: "/health",
                handler: (): ResponseData => ({ body: { ok: true } }),
            });
        const port = portOf(await listen(app));

        const socket = net.connect(port, "127.0.0.1");
        socket.on("error", () => undefined);
        await new Promise<void>((resolve, reject) => {
            socket.once("connect", () => resolve());
            socket.once("error", reject);
        });
        socket.write(
            "POST /upload HTTP/1.1\r\nHost: 127.0.0.1\r\nContent-Type: text/plain\r\nContent-Length: 10\r\n\r\nx",
        );
        await requestStarted;
        await new Promise((resolve) => setTimeout(resolve, 10));
        socket.destroy();
        await new Promise((resolve) => setTimeout(resolve, 50));

        expect(handled).toBe(0);
        expect(logs).toEqual([]);

        const health = await fetch(`http://127.0.0.1:${port}/health`);
        expect(health.status).toBe(200);
        expect(await health.json()).toEqual({ ok: true });
    });

    it("caches a completed handler response for retry after the client disconnects", async () => {
        const logs: string[] = [];
        let calls = 0;
        let entered!: () => void;
        const handlerEntered = new Promise<void>((resolve) => {
            entered = resolve;
        });
        let release!: () => void;
        const releaseHandler = new Promise<void>((resolve) => {
            release = resolve;
        });
        const store = new MemoryIdempotencyStore();
        const app = Seltzer.init({
            logger: (message) => logs.push(message),
            idempotency: { scope: () => ({ principalId: "client" }), store },
        })
            .route({
                method: "POST",
                path: "/jobs",
                handler: async (): Promise<ResponseData> => {
                    calls += 1;
                    entered();
                    await releaseHandler;
                    return { status: 201, body: { created: true } };
                },
            });
        const port = portOf(await listen(app));

        const socket = net.connect(port, "127.0.0.1");
        socket.on("error", () => undefined);
        await new Promise<void>((resolve, reject) => {
            socket.once("connect", () => resolve());
            socket.once("error", reject);
        });
        const body = "{}";
        socket.write(
            [
                "POST /jobs HTTP/1.1",
                "Host: 127.0.0.1",
                "Content-Type: application/json",
                "Idempotency-Key: disconnect-1",
                `Content-Length: ${Buffer.byteLength(body)}`,
                "",
                body,
            ].join("\r\n"),
        );
        await handlerEntered;
        socket.destroy();
        await new Promise((resolve) => setTimeout(resolve, 20));
        release();
        await new Promise((resolve) => setTimeout(resolve, 80));

        expect(logs).toEqual([]);
        expect(calls).toBe(1);

        const retry = await fetch(`http://127.0.0.1:${port}/jobs`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Idempotency-Key": "disconnect-1",
            },
            body,
        });
        expect(retry.status).toBe(201);
        expect(retry.headers.get("idempotent-replayed")).toBe("true");
        expect(await retry.json()).toEqual({ created: true });
        expect(calls).toBe(1);
        expect(logs).toEqual([]);
    });

    it("skips writing to an aborted socket after settling idempotency and replays on retry", async () => {
        const logs: string[] = [];
        let calls = 0;
        const store = new MemoryIdempotencyStore();
        const app = Seltzer.init({
            logger: (message) => logs.push(message),
            idempotency: { scope: () => ({ principalId: "client" }), store },
        })
            .before("send", (ctx) => {
                if (ctx.headers["x-abort-before-send"] === "1") {
                    ctx.req.socket.destroy();
                }
            })
            .route({
                method: "POST",
                path: "/jobs",
                handler: (): ResponseData => {
                    calls += 1;
                    return { status: 201, body: { created: true } };
                },
            });
        const port = portOf(await listen(app));

        const socket = net.connect(port, "127.0.0.1");
        socket.on("error", () => undefined);
        await new Promise<void>((resolve, reject) => {
            socket.once("connect", () => resolve());
            socket.once("error", reject);
        });
        const body = "{}";
        socket.write(
            [
                "POST /jobs HTTP/1.1",
                "Host: 127.0.0.1",
                "Content-Type: application/json",
                "Idempotency-Key: abort-write-1",
                "X-Abort-Before-Send: 1",
                `Content-Length: ${Buffer.byteLength(body)}`,
                "",
                body,
            ].join("\r\n"),
        );
        await new Promise<void>((resolve) => socket.once("close", () => resolve()));
        await new Promise((resolve) => setTimeout(resolve, 30));

        expect(calls).toBe(1);
        expect(logs).toEqual([]);

        const retry = await fetch(`http://127.0.0.1:${port}/jobs`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Idempotency-Key": "abort-write-1",
            },
            body,
        });
        expect(retry.status).toBe(201);
        expect(retry.headers.get("idempotent-replayed")).toBe("true");
        expect(await retry.json()).toEqual({ created: true });
        expect(calls).toBe(1);
        expect(logs).toEqual([]);
    });
});
