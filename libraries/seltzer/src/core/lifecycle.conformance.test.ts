import { readFileSync } from "node:fs";
import http from "node:http";
import net from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { Seltzer } from "./seltzer.js";
import type { ResponseData } from "./response.js";

const servers: http.Server[] = [];
const sockets: net.Socket[] = [];

afterEach(async () => {
    for (const socket of sockets.splice(0)) {
        socket.destroy();
    }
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
    const address = server.address();
    if (!address || typeof address === "string") {
        throw new Error("Expected TCP address");
    }
    return { server, port: address.port };
}

function connect(port: number): Promise<net.Socket> {
    return new Promise((resolve, reject) => {
        const socket = net.connect(port, "127.0.0.1");
        sockets.push(socket);
        socket.once("connect", () => resolve(socket));
        socket.once("error", reject);
    });
}

function waitForText(socket: net.Socket, needle: string, timeoutMs = 1500): Promise<string> {
    return new Promise((resolve, reject) => {
        let data = "";
        const timer = setTimeout(() => {
            cleanup();
            reject(new Error(`Timed out waiting for ${needle}; got ${JSON.stringify(data)}`));
        }, timeoutMs);
        const onData = (chunk: Buffer) => {
            data += chunk.toString();
            if (data.includes(needle)) {
                cleanup();
                resolve(data);
            }
        };
        const onClose = () => {
            cleanup();
            reject(new Error(`Socket closed before ${needle}; got ${JSON.stringify(data)}`));
        };
        const onError = (error: Error) => {
            cleanup();
            reject(error);
        };
        const cleanup = () => {
            clearTimeout(timer);
            socket.off("data", onData);
            socket.off("close", onClose);
            socket.off("error", onError);
        };
        socket.on("data", onData);
        socket.once("close", onClose);
        socket.once("error", onError);
    });
}

function rawExchange(port: number, chunks: string[], waitMs = 1600): Promise<string> {
    return new Promise((resolve) => {
        const socket = net.connect(port, "127.0.0.1");
        sockets.push(socket);
        let data = "";
        const timer = setTimeout(() => {
            socket.destroy();
            resolve(data || "<timeout>");
        }, waitMs);
        socket.on("connect", () => {
            for (const chunk of chunks) {
                socket.write(chunk);
            }
        });
        socket.on("data", (chunk) => {
            data += chunk.toString();
        });
        socket.on("close", () => {
            clearTimeout(timer);
            resolve(data || "<closed>");
        });
        socket.on("error", () => {
            clearTimeout(timer);
            resolve(data);
        });
    });
}

function wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

describe("host lifecycle", () => {
    it("declares the Node >=24 floor, has no runtime dependencies, and runs on it", () => {
        const manifest = JSON.parse(
            readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
        ) as {
            engines?: { node?: string };
            dependencies?: Record<string, string>;
        };
        expect(manifest.engines?.node).toBe(">=24");
        expect(manifest.dependencies ?? {}).toEqual({});
        expect(Number(process.versions.node.split(".")[0])).toBeGreaterThanOrEqual(24);
    });

    it("enforces receiving deadlines but does not abort an in-flight handler", async () => {
        let slowCalls = 0;
        let echoCalls = 0;
        const logs: string[] = [];
        const app = Seltzer.init({ logger: (message) => logs.push(message) })
            .route({
                method: "GET",
                path: "/slow",
                handler: async (): Promise<ResponseData> => {
                    slowCalls += 1;
                    await wait(400);
                    return { body: { ok: true } };
                },
            })
            .route({
                method: "POST",
                path: "/echo",
                handler: (ctx): ResponseData => {
                    echoCalls += 1;
                    return { body: { body: ctx.body } };
                },
            });
        const server = app.listen(0, {
            headersTimeout: 150,
            requestTimeout: 200,
            keepAliveTimeout: 50,
            onListening: () => undefined,
        });
        // Node captures the connection check interval when listening starts.
        server.connectionsCheckingInterval = 50;
        servers.push(server);
        await new Promise<void>((resolve, reject) => {
            server.once("listening", () => resolve());
            server.once("error", reject);
        });
        const address = server.address();
        if (!address || typeof address === "string") {
            throw new Error("Expected TCP address");
        }
        const port = address.port;

        const slow = await fetch(`http://127.0.0.1:${port}/slow`);
        expect(slow.status).toBe(200);
        expect(await slow.json()).toEqual({ ok: true });
        expect(slowCalls).toBe(1);

        const partialHeaders = await rawExchange(port, [
            "GET /slow HTTP/1.1\r\nHost: 127.0.0.1\r\n",
        ]);
        expect(partialHeaders).toMatch(/^HTTP\/1\.1 408 Request Timeout/);

        const partialBody = await rawExchange(port, [
            "POST /echo HTTP/1.1\r\nHost: 127.0.0.1\r\nContent-Type: text/plain\r\nContent-Length: 20\r\n\r\nx",
        ]);
        expect(partialBody).toMatch(/^HTTP\/1\.1 408 Request Timeout/);
        expect(slowCalls).toBe(1);
        expect(echoCalls).toBe(0);
        expect(logs).toEqual([]);
    });

    it("drains an in-flight request on close and releases idle keep-alive sockets", async () => {
        let release!: () => void;
        const gate = new Promise<void>((resolve) => {
            release = resolve;
        });
        let entered!: () => void;
        const handlerEntered = new Promise<void>((resolve) => {
            entered = resolve;
        });

        const app = Seltzer.init()
            .route({
                method: "GET",
                path: "/slow",
                handler: async (): Promise<ResponseData> => {
                    entered();
                    await gate;
                    return { body: { ok: "slow" } };
                },
            })
            .route({
                method: "GET",
                path: "/fast",
                handler: (): ResponseData => ({ body: { ok: "fast" } }),
            });
        const { server, port } = await listen(app);

        const idleSocket = await connect(port);
        idleSocket.write("GET /fast HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: keep-alive\r\n\r\n");
        await waitForText(idleSocket, '{"ok":"fast"}');
        const idleClosed = new Promise<void>((resolve) => idleSocket.once("close", () => resolve()));

        const slowSocket = await connect(port);
        slowSocket.write("GET /slow HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: keep-alive\r\n\r\n");
        await handlerEntered;

        let closed = false;
        const closePromise = new Promise<void>((resolve) => {
            server.close(() => {
                closed = true;
                resolve();
            });
        });

        await idleClosed;
        expect(closed).toBe(false);
        await wait(20);
        await expect(
            new Promise<void>((resolve, reject) => {
                const probe = net.connect(port, "127.0.0.1");
                sockets.push(probe);
                probe.once("connect", () => {
                    probe.destroy();
                    resolve();
                });
                probe.once("error", reject);
            }),
        ).rejects.toMatchObject({ code: "ECONNREFUSED" });

        release();
        const slowResponse = await waitForText(slowSocket, '{"ok":"slow"}');
        expect(slowResponse).toMatch(/^HTTP\/1\.1 200 OK/);
        await wait(20);
        expect(closed).toBe(false);

        server.closeIdleConnections();
        await closePromise;
        expect(closed).toBe(true);
    });
});
