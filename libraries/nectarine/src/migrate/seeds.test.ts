import { describe, expect, it, vi } from "vitest";
import { NectarineError } from "../contracts/errors.js";
import type { SeedDocument } from "../contracts/seeds.js";
import { applySeeds, SeedRunError } from "./seeds.js";

type Call = { sql: string; params?: readonly unknown[] };

function fakeExecutor(script: (sql: string, params: readonly unknown[]) => unknown = () => ({ rowCount: 1 })) {
    const calls: Call[] = [];
    return {
        calls,
        query: async (sql: string, params: readonly unknown[] = []) => {
            calls.push({ sql, params });
            return script(sql, params);
        },
    };
}

function fakeTransaction(query: (sql: string, params?: readonly unknown[]) => Promise<unknown>) {
    const runs: Call[] = [];
    const transaction = async <T>(work: (q: typeof query) => Promise<T>): Promise<T> => work(query);
    return { transaction, runs };
}

const products: SeedDocument = {
    name: "products",
    table: "products",
    columns: ["id", "name"],
    records: [
        { id: "p1", name: "apple" },
        { id: "p2", name: "pear" },
    ],
};

describe("applySeeds", () => {
    it("wraps every document in one transaction for atomic all", async () => {
        const exec = fakeExecutor((sql) => ({ rowCount: sql.includes("INSERT") ? 2 : 0 }));
        const { transaction } = fakeTransaction(exec.query);
        let transactions = 0;
        const wrapped = async <T>(work: (q: typeof exec.query) => Promise<T>) => {
            transactions += 1;
            return transaction(work);
        };
        const applied: string[] = [];

        const entries = await applySeeds({
            execute: exec,
            transaction: wrapped,
            seeds: [products],
            onSeedApplied: (entry) => applied.push(entry.name),
        });

        expect(transactions).toBe(1);
        expect(entries).toEqual([{ name: "products", inserted: 2, updated: 0, skipped: 0 }]);
        expect(applied).toEqual(["products"]);
        expect(exec.calls[0].sql).toContain("INSERT INTO products (id, name)");
        expect(exec.calls[0].params).toEqual(["p1", "apple", "p2", "pear"]);
    });

    it("uses one transaction per document for atomic document", async () => {
        const exec = fakeExecutor(() => ({ rowCount: 1 }));
        const { transaction } = fakeTransaction(exec.query);
        let transactions = 0;
        const wrapped = async <T>(work: (q: typeof exec.query) => Promise<T>) => {
            transactions += 1;
            return transaction(work);
        };

        const second: SeedDocument = { ...products, name: "more", table: "more" };
        await applySeeds({ execute: exec, transaction: wrapped, seeds: [products, second], atomic: "document" });

        expect(transactions).toBe(2);
    });

    it("refuses atomic all without a managed transaction", async () => {
        const exec = fakeExecutor();
        await expect(applySeeds({ execute: exec, seeds: [products] })).rejects.toMatchObject({
            code: "NECTARINE_SEED_ATOMICITY_UNSUPPORTED",
        });
    });

    it("autocommits and reports partial state for atomic none", async () => {
        const exec = fakeExecutor((sql) => {
            if (sql.includes("INSERT INTO broken")) throw new Error("insert failed");
            return { rowCount: 1 };
        });
        const failed: string[] = [];

        const broken: SeedDocument = { name: "broken", table: "broken", columns: ["id"], records: [{ id: "x" }] };
        await expect(
            applySeeds({
                execute: exec,
                seeds: [products, broken],
                atomic: "none",
                onSeedFailed: (event) => failed.push(event.seed.name),
            }),
        ).rejects.toBeInstanceOf(SeedRunError);

        expect(failed).toEqual(["broken"]);
        try {
            await applySeeds({ execute: exec, seeds: [products, broken], atomic: "none" });
        } catch (error) {
            expect((error as SeedRunError).entries).toEqual([
                { name: "products", inserted: 1, updated: 0, skipped: 0 },
            ]);
        }
    });

    it("records skipped rows for conflict skip", async () => {
        const exec = fakeExecutor(() => ({ rowCount: 0 }));
        const { transaction } = fakeTransaction(exec.query);
        const skipped: string[] = [];

        const entries = await applySeeds({
            execute: exec,
            transaction,
            seeds: [{ ...products, conflict: "skip" }],
            onSeedSkipped: (entry) => skipped.push(entry.name),
        });

        expect(entries[0]).toEqual({ name: "products", inserted: 0, updated: 0, skipped: 2 });
        expect(skipped).toEqual(["products"]);
    });

    it("lets a handler replace SQL for its document", async () => {
        const exec = fakeExecutor();
        const { transaction } = fakeTransaction(exec.query);
        const seen: Array<[string, number]> = [];

        const entries = await applySeeds({
            execute: exec,
            transaction,
            seeds: [products],
            handlers: {
                products: async (record, context) => {
                    seen.push([String(record.id), context.index]);
                    return { inserted: 1 };
                },
            },
        });

        expect(seen).toEqual([["p1", 0], ["p2", 1]]);
        expect(entries[0].inserted).toBe(2);
        expect(exec.calls).toHaveLength(0);
    });

    it("rejects records that do not match the declared columns", async () => {
        const exec = fakeExecutor();
        const { transaction } = fakeTransaction(exec.query);

        await expect(
            applySeeds({
                execute: exec,
                transaction,
                seeds: [{ ...products, records: [{ id: "p1" }] }],
            }),
        ).rejects.toMatchObject({ code: "NECTARINE_SEED_FAILED" });

        await expect(
            applySeeds({
                execute: exec,
                transaction,
                seeds: [{ ...products, records: [{ id: "p1", name: "a", extra: 1 }] }],
            }),
        ).rejects.toMatchObject({ code: "NECTARINE_SEED_FAILED" });

        expect(exec.calls).toHaveLength(0);
    });

    it("rejects duplicate document names before any SQL", async () => {
        const exec = fakeExecutor();
        const { transaction } = fakeTransaction(exec.query);

        await expect(
            applySeeds({ execute: exec, transaction, seeds: [products, products] }),
        ).rejects.toMatchObject({ code: "NECTARINE_CONFIG_INVALID" });
        expect(exec.calls).toHaveLength(0);
    });

    it("refuses MongoDB seeds until A7", async () => {
        const exec = fakeExecutor();
        await expect(
            applySeeds({ execute: exec, seeds: [products], vendor: "mongodb", atomic: "none" }),
        ).rejects.toMatchObject({ code: "NECTARINE_RUNTIME_UNSUPPORTED" });
    });

    it("refuses an executor that does not report affected rows", async () => {
        const exec = fakeExecutor(() => ({ rows: [] }));
        const { transaction } = fakeTransaction(exec.query);

        await expect(
            applySeeds({ execute: exec, transaction, seeds: [products] }),
        ).rejects.toBeInstanceOf(SeedRunError);
    });

    it("reports the failing document when a transaction rolls back", async () => {
        const exec = fakeExecutor((sql) => {
            if (sql.includes("INSERT INTO broken")) throw new Error("nope");
            return { rowCount: 1 };
        });
        const transaction = async <T>(work: (q: typeof exec.query) => Promise<T>) => work(exec.query);
        const failed: string[] = [];

        await expect(
            applySeeds({
                execute: exec,
                transaction,
                seeds: [products, { name: "broken", table: "broken", columns: ["id"], records: [{ id: "x" }] }],
                onSeedFailed: (event) => failed.push(event.seed.name),
            }),
        ).rejects.toBeInstanceOf(SeedRunError);

        expect(failed).toEqual(["broken"]);
    });

    it("isolates a throwing seed callback", async () => {
        const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
        const exec = fakeExecutor(() => ({ rowCount: 1 }));
        const { transaction } = fakeTransaction(exec.query);

        await expect(
            applySeeds({
                execute: exec,
                transaction,
                seeds: [products],
                onSeedApplied: () => {
                    throw new TypeError("callback boom");
                },
            }),
        ).resolves.toHaveLength(1);
        expect(spy).toHaveBeenCalledWith(expect.stringContaining("TypeError"));
        spy.mockRestore();
    });

    it("throws coded errors rather than bare Errors", async () => {
        const exec = fakeExecutor();
        await expect(
            applySeeds({ execute: exec, seeds: [], atomic: "all" }),
        ).rejects.toBeInstanceOf(NectarineError);
    });
});
