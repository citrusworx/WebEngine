import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadNectarineConfig } from "../config/loadConfig.js";
import type { LoadedResource } from "../config/types.js";
import { NectarineError } from "../contracts/errors.js";
import { createNectarineRuntime } from "./index.js";

function resource(name: string, queries: Record<string, unknown>, schema: Record<string, unknown> = {}): LoadedResource {
    return { name, schema, queries, api: {}, paths: { schema: "", queries: "", api: "" } };
}

const product = resource("product", {
    product: {
        get: {
            byId: {
                select: ["*"],
                from: "products",
                where: { column: "id", operator: "eq", value: "$1" },
            },
            all: { select: ["*"], from: "products" },
        },
    },
});

function recorder() {
    const calls: Array<{ sql: string; params?: readonly unknown[] }> = [];
    const query = async (sql: string, params?: readonly unknown[]) => {
        calls.push({ sql, params });
        return { rows: [] };
    };
    return { calls, query };
}

describe("Nectarine runtime", () => {
    it("compiles a named query and executes it through the supplied executor", async () => {
        const { calls, query } = recorder();
        const runtime = createNectarineRuntime({ resources: new Map([["product", product]]), query });

        const result = await runtime.execute({
            resource: "product",
            method: "get",
            name: "byId",
            binds: ["p1"],
        });

        expect(result).toEqual({ rows: [] });
        expect(calls).toHaveLength(1);
        expect(calls[0].sql).toContain("SELECT * FROM products");
        expect(calls[0].sql).toContain("WHERE id = $1");
        expect(calls[0].params).toEqual(["p1"]);
    });

    it("treats read as an alias of get", async () => {
        const { calls, query } = recorder();
        const runtime = createNectarineRuntime({ resources: new Map([["product", product]]), query });

        await runtime.execute({ resource: "product", method: "read", name: "all" });

        expect(calls[0].sql).toBe("SELECT * FROM products");
    });

    it("prefers a named handler over compilation", async () => {
        const { calls, query } = recorder();
        const runtime = createNectarineRuntime({
            resources: new Map([["product", product]]),
            query,
            handlers: {
                "product.get.byId": async (args) => ({ handled: args.name, method: args.method }),
            },
        });

        const result = await runtime.execute({ resource: "product", method: "get", name: "byId" });

        expect(result).toEqual({ handled: "byId", method: "get" });
        expect(calls).toHaveLength(0);
    });

    it("uses the catch-all only when no named handler matches", async () => {
        const { query } = recorder();
        const runtime = createNectarineRuntime({
            resources: new Map([["product", product]]),
            query,
            execute: async (args) => `catch:${args.name}`,
        });

        expect(await runtime.execute({ resource: "product", method: "get", name: "all" })).toBe(
            "catch:all",
        );
    });

    it("treats a filter rejection as unbound", async () => {
        const { query } = recorder();
        const runtime = createNectarineRuntime({
            resources: new Map([["product", product]]),
            query,
            filter: () => false,
        });

        await expect(
            runtime.execute({ resource: "product", method: "get", name: "all" }),
        ).rejects.toMatchObject({ code: "NECTARINE_QUERY_INVALID" });
    });

    it("returns a typed sentinel when unbound is notImplemented", async () => {
        const { query } = recorder();
        const runtime = createNectarineRuntime({
            resources: new Map([["product", product]]),
            query,
            unbound: "notImplemented",
        });

        await expect(
            runtime.execute({ resource: "product", method: "get", name: "missing" }),
        ).resolves.toEqual({
            status: "notImplemented",
            resource: "product",
            method: "get",
            name: "missing",
        });
    });

    it("refuses a MongoDB-shaped resource instead of compiling it as SQL", async () => {
        const { query } = recorder();
        const mongo = resource("thing", { thing: { get: {} } }, { Thing: { collection: "things" } });
        const runtime = createNectarineRuntime({ resources: new Map([["thing", mongo]]), query });

        await expect(
            runtime.execute({ resource: "thing", method: "get", name: "any" }),
        ).rejects.toMatchObject({ code: "NECTARINE_RUNTIME_UNSUPPORTED" });
    });

    it("rejects an unknown resource and an unknown method", async () => {
        const { query } = recorder();
        const runtime = createNectarineRuntime({ resources: new Map([["product", product]]), query });

        await expect(
            runtime.execute({ resource: "nope", method: "get", name: "x" }),
        ).rejects.toMatchObject({ code: "NECTARINE_CONFIG_INVALID" });
        await expect(
            runtime.execute({
                resource: "product",
                method: "upsert" as unknown as "get",
                name: "x",
            }),
        ).rejects.toMatchObject({ code: "NECTARINE_CONFIG_INVALID" });
    });

    it("delegates inspect() to the supplied source and refuses without one", async () => {
        const { query } = recorder();
        const diagnostics = { vendor: "postgres" as const, connected: true };
        const runtime = createNectarineRuntime({
            resources: new Map([["product", product]]),
            query,
            inspect: () => diagnostics,
        });

        await expect(runtime.inspect()).resolves.toEqual(diagnostics);

        const blind = createNectarineRuntime({ resources: new Map([["product", product]]), query });
        await expect(blind.inspect()).rejects.toMatchObject({ code: "NECTARINE_CONFIG_INVALID" });
    });

    it("accepts a loaded NectarineConfig as the resource source", async () => {
        const configPath = path.resolve(
            import.meta.dirname,
            "../config/__fixtures__/nectarine.config.yaml",
        );
        const config = loadNectarineConfig(configPath);
        const { calls, query } = recorder();
        const runtime = createNectarineRuntime({ resources: config, query });

        await runtime.execute({ resource: "product", method: "read", name: "allProducts" });

        expect(calls[0].sql).toBe("SELECT * FROM products");
    });

    it("throws a coded error rather than a bare Error", async () => {
        const { query } = recorder();
        const runtime = createNectarineRuntime({ resources: new Map(), query });
        await expect(
            runtime.execute({ resource: "product", method: "get", name: "all" }),
        ).rejects.toBeInstanceOf(NectarineError);
    });
});
