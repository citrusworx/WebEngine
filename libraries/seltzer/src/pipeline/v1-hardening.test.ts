import { Readable } from "node:stream";
import { describe, expect, it } from "vitest";
import { MemoryIdempotencyStore, type IdempotencyResponse, type IdempotencyStore } from "../core/idempotency.js";
import { compileRoute, paramsFromMatch } from "./router.js";
import { contextStage, parseStage, validateStage } from "./stages.js";
import type { PipelineContext } from "./types.js";

function ctx(overrides: Partial<PipelineContext> = {}): PipelineContext {
    return {
        req: {} as PipelineContext["req"], res: {} as PipelineContext["res"],
        method: "POST", path: "/items", query: {}, params: {}, body: undefined,
        headers: {}, locals: {}, ...overrides,
    };
}

function parseContext(contentType: string, raw: string): PipelineContext {
    const req = Object.assign(Readable.from([Buffer.from(raw)]), {
        method: "POST", headers: { "content-type": contentType },
    });
    return ctx({ req: req as unknown as PipelineContext["req"] });
}

describe("v1 request boundaries", () => {
    it.each(["constructor", "toString", "__proto__"])("requires an own body field: %s", (field) => {
        const route = { method: "POST", path: "/items", handler: () => ({ body: true }),
            contract: { resource: "items", name: "create", body: { [field]: "string.required" } } };
        expect(validateStage(ctx({ route, body: {} }))).toEqual({
            status: 400, body: { error: `Missing required field: ${field}` },
        });
        expect(validateStage(ctx({ route, body: { [field]: "present" } }))).toBeUndefined();
    });

    it("preserves query and route parameters named __proto__ as own data properties", () => {
        const request = ctx({ req: { method: "GET", url: "/items?__proto__=value&x=1&x=2", headers: {} } as PipelineContext["req"] });
        contextStage(request);
        expect(Object.getOwnPropertyDescriptor(request.query, "__proto__")?.value).toBe("value");
        expect(request.query.x).toBe("2");
        const route = compileRoute({ method: "GET", path: "/items/:__proto__", handler: () => ({}) });
        const params = paramsFromMatch(route, "/items/value");
        expect(Object.getOwnPropertyDescriptor(params, "__proto__")?.value).toBe("value");
        expect(Object.getPrototypeOf(params)).toBe(Object.prototype);
    });

    it.each(["Application/JSON; charset=UTF-8", "application/problem+json", "application/vnd.api+json"])("parses JSON media type %s", async (type) => {
        const request = parseContext(type, '{"value":1}');
        expect(await parseStage(request)).toBeUndefined();
        expect(request.body).toEqual({ value: 1 });
        expect(request.rawBody).toEqual(Buffer.from('{"value":1}'));
    });

    it("does not mistake application/json-seq for ordinary JSON", async () => {
        const request = parseContext("application/json-seq", "not JSON");
        expect(await parseStage(request)).toBeUndefined();
        expect(request.body).toBe("not JSON");
    });
});

describe("v1 memory store boundaries", () => {
    it("snapshots Uint8Array bodies and does not expose stored bytes through a replay", async () => {
        const store = new MemoryIdempotencyStore();
        const value = new Uint8Array([99, 1, 2, 99]).subarray(1, 3);
        const started = await store.begin("key", "fingerprint", 1000);
        expect(started.outcome).toBe("started");
        if (started.outcome !== "started") throw new Error("Expected started");
        await store.complete("key", "fingerprint", started.leaseToken, { status: 200, body: value });
        value[0] = 9;
        const first = await store.begin("key", "fingerprint", 1000);
        expect(first.outcome).toBe("replay");
        if (first.outcome !== "replay") throw new Error("Expected replay");
        expect(first.response.body).toEqual(Buffer.from([1, 2]));
        (first.response.body as Buffer)[0] = 8;
        const second = await store.begin("key", "fingerprint", 1000);
        expect(second).toMatchObject({ outcome: "replay", response: { body: Buffer.from([1, 2]) } });
    });

    it("eventually sweeps expired entries behind a full batch of live records", async () => {
        let now = 0;
        const store = new MemoryIdempotencyStore({ now: () => now, cleanupThreshold: 32 });
        for (let i = 0; i < 32; i++) await store.begin(`live-${i}`, "fp", 1000);
        await store.begin("expired", "fp", 1);
        now = 2;
        await store.begin("trigger-1", "fp", 1000);
        await store.begin("trigger-2", "fp", 1000);
        // Inspect the map without requesting expired itself (which would lazily delete it).
        const records = (store as unknown as { records: Map<string, unknown> }).records;
        expect(records.has("expired")).toBe(false);
        expect(records.has("live-0")).toBe(true);
    });

    it("requires lease ownership and ignores stale completion or release", async () => {
        let now = 0;
        const store = new MemoryIdempotencyStore({ now: () => now });
        const first = await store.begin("key", "fp", 10);
        expect(first.outcome).toBe("started");
        if (first.outcome !== "started") throw new Error("Expected started");

        now = 10;
        const second = await store.begin("key", "fp", 100);
        expect(second.outcome).toBe("started");
        if (second.outcome !== "started") throw new Error("Expected second started");
        expect(second.leaseToken).not.toBe(first.leaseToken);

        await store.complete("key", "fp", first.leaseToken, { status: 200, body: { stale: true } });
        let pending = await store.begin("key", "fp", 100);
        expect(pending.outcome).toBe("pending");

        await store.release("key", "fp", first.leaseToken);
        pending = await store.begin("key", "fp", 100);
        expect(pending.outcome).toBe("pending");

        await store.complete("key", "fp", second.leaseToken, { status: 200, body: { fresh: true } });
        const replay = await store.begin("key", "fp", 100);
        expect(replay).toMatchObject({ outcome: "replay", response: { body: { fresh: true } } });
    });

    it("reports capacity without evicting live pending or completed records", async () => {
        let now = 0;
        const store = new MemoryIdempotencyStore({ now: () => now, maxRecords: 2, maxPendingRecords: 1 });
        const pending = await store.begin("pending", "fp", 100);
        expect(pending.outcome).toBe("started");
        const secondPending = await store.begin("blocked-pending", "fp", 100);
        expect(secondPending.outcome).toBe("capacity");

        if (pending.outcome !== "started") throw new Error("Expected started");
        await store.complete("pending", "fp", pending.leaseToken, { status: 200, body: { ok: 1 } });
        const live = await store.begin("live", "fp", 100);
        expect(live.outcome).toBe("started");
        const full = await store.begin("full", "fp", 100);
        expect(full.outcome).toBe("capacity");

        const completedReplay = await store.begin("pending", "fp", 100);
        expect(completedReplay).toMatchObject({ outcome: "replay", response: { body: { ok: 1 } } });
        const stillPending = await store.begin("live", "fp", 100);
        expect(stillPending.outcome).toBe("pending");

        now = 100;
        const afterSweep = await store.begin("after-sweep", "fp", 100);
        expect(afterSweep.outcome).toBe("started");
    });

    it("does not store responses over maxCachedResponseBytes", async () => {
        const store = new MemoryIdempotencyStore({ maxCachedResponseBytes: 8 });
        const started = await store.begin("key", "fp", 1000);
        expect(started.outcome).toBe("started");
        if (started.outcome !== "started") throw new Error("Expected started");
        await store.complete("key", "fp", started.leaseToken, {
            status: 200,
            body: "this is too large",
        });
        const reacquired = await store.begin("key", "fp", 1000);
        expect(reacquired.outcome).toBe("started");
    });

    it("documents lease behavior expected from a custom store", async () => {
        class FakeStore implements IdempotencyStore {
            record?: { fingerprint: string; leaseToken: string; response?: IdempotencyResponse };
            nextLease = 0;
            async begin(key: string, fingerprint: string) {
                void key;
                if (!this.record) {
                    const leaseToken = `lease-${++this.nextLease}`;
                    this.record = { fingerprint, leaseToken };
                    return { outcome: "started" as const, leaseToken };
                }
                if (this.record.fingerprint !== fingerprint) return { outcome: "mismatch" as const };
                if (this.record.response) return { outcome: "replay" as const, response: this.record.response };
                return { outcome: "pending" as const };
            }
            async complete(
                key: string,
                fingerprint: string,
                leaseToken: string,
                response: IdempotencyResponse,
            ) {
                void key;
                if (this.record?.fingerprint === fingerprint && this.record.leaseToken === leaseToken) {
                    this.record.response = response;
                }
            }
            async release(key: string, fingerprint: string, leaseToken: string) {
                void key;
                if (this.record?.fingerprint === fingerprint && this.record.leaseToken === leaseToken) {
                    this.record = undefined;
                }
            }
        }

        const store = new FakeStore();
        const started = await store.begin("key", "fp", 1000);
        expect(started.outcome).toBe("started");
        if (started.outcome !== "started") throw new Error("Expected started");
        await store.release("key", "fp", "stale");
        expect((await store.begin("key", "fp", 1000)).outcome).toBe("pending");
        await store.complete("key", "fp", started.leaseToken, { status: 200, body: { ok: true } });
        expect(await store.begin("key", "fp", 1000)).toMatchObject({
            outcome: "replay",
            response: { body: { ok: true } },
        });
    });
});
