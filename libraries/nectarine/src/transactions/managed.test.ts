import { describe, expect, it } from "vitest";
import { NectarineError, TransactionError } from "../contracts/errors.js";
import { beginStatement, runManagedTransaction } from "./managed.js";
import { newTransactionScope } from "./scopes.js";

function fakeClient(script: (sql: string) => unknown = () => ({ rows: [] })) {
    const sqls: string[] = [];
    const releases: Array<boolean | undefined> = [];
    const client = {
        query: async (sql: string) => {
            sqls.push(sql);
            return script(sql);
        },
        release: (destroy?: boolean) => {
            releases.push(destroy);
        },
    };
    return { client, sqls, releases };
}

describe("runManagedTransaction", () => {
    it("commits, returns the handler result and notifies after release", async () => {
        const { client, sqls, releases } = fakeClient();
        const scope = newTransactionScope("place-order");
        const events: string[] = [];

        const result = await runManagedTransaction(
            { acquire: async () => client },
            {
                name: "place-order",
                handler: async (tx) => {
                    expect(tx.name).toBe("place-order");
                    expect(tx.isolation).toBe("readCommitted");
                    expect(tx.readOnly).toBe(false);
                    await tx.query("INSERT INTO orders (id) VALUES ($1)", ["o1"]);
                    return "ok";
                },
                onCommit: () => {
                    events.push("commit");
                },
                onRollback: () => {
                    events.push("rollback");
                },
                onUnknown: () => {
                    events.push("unknown");
                },
            },
            scope,
        );

        expect(result).toBe("ok");
        expect(sqls).toEqual([
            beginStatement("readCommitted", false),
            "INSERT INTO orders (id) VALUES ($1)",
            "COMMIT",
        ]);
        expect(releases).toEqual([false]);
        expect(scope.state).toBe("settled");
        expect(events).toEqual(["commit"]);
    });

    it("emits isolation and read-only in the begin statement", async () => {
        const { client, sqls } = fakeClient();
        const scope = newTransactionScope("read-report");

        await runManagedTransaction(
            { acquire: async () => client },
            {
                name: "read-report",
                isolation: "serializable",
                readOnly: true,
                handler: async () => undefined,
            },
            scope,
        );

        expect(sqls[0]).toBe("BEGIN ISOLATION LEVEL SERIALIZABLE READ ONLY");
    });

    it("rolls back on a handler error and rejects with the original error", async () => {
        const handlerError = new Error("handler failed");
        const { client, sqls, releases } = fakeClient();
        const scope = newTransactionScope("t");
        let failure;

        await expect(
            runManagedTransaction(
                { acquire: async () => client },
                {
                    name: "t",
                    handler: async () => {
                        throw handlerError;
                    },
                    onRollback: (reported) => {
                        failure = reported;
                    },
                },
                scope,
            ),
        ).rejects.toBe(handlerError);

        expect(sqls.at(-1)).toBe("ROLLBACK");
        expect(releases).toEqual([false]);
        expect(failure).toMatchObject({ outcome: "rolledBack", phase: "handler", error: handlerError });
    });

    it("reports an unacknowledged commit as unknown, never as a rollback", async () => {
        const commitError = new Error("connection lost during commit");
        const { client, releases } = fakeClient((sql) => {
            if (sql === "COMMIT") throw commitError;
            return { rows: [] };
        });
        const scope = newTransactionScope("t");
        const events: string[] = [];
        let failure;

        await expect(
            runManagedTransaction(
                { acquire: async () => client },
                {
                    name: "t",
                    handler: async () => "done",
                    onCommit: () => events.push("commit"),
                    onRollback: () => events.push("rollback"),
                    onUnknown: (reported) => {
                        events.push("unknown");
                        failure = reported;
                    },
                },
                scope,
            ),
        ).rejects.toMatchObject({
            name: "TransactionError",
            code: "NECTARINE_TX_COMMIT_FAILED",
            outcome: "unknown",
            committed: false,
        });

        expect(events).toEqual(["unknown"]);
        expect(failure).toMatchObject({ outcome: "unknown", phase: "commit", error: commitError });
        expect(releases).toEqual([true]);
    });

    it("reports a failed rollback through onUnknown and destroys the client", async () => {
        const handlerError = new Error("handler failed");
        const rollbackError = new Error("rollback failed");
        const { client, releases } = fakeClient((sql) => {
            if (sql === "ROLLBACK") throw rollbackError;
            return { rows: [] };
        });
        const scope = newTransactionScope("t");
        let unknownFailure: { outcome: string; suppressed: readonly unknown[] } | undefined;
        let rolledBackCalls = 0;

        await expect(
            runManagedTransaction(
                { acquire: async () => client },
                {
                    name: "t",
                    handler: async () => {
                        throw handlerError;
                    },
                    onRollback: () => {
                        rolledBackCalls += 1;
                    },
                    onUnknown: (failure) => {
                        unknownFailure = failure;
                    },
                },
                scope,
            ),
        ).rejects.toBe(handlerError);

        expect(rolledBackCalls).toBe(0);
        expect(unknownFailure?.outcome).toBe("unknown");
        expect(unknownFailure?.suppressed).toEqual([rollbackError]);
        expect(releases).toEqual([true]);
    });

    it("reports a transaction that never began without firing callbacks", async () => {
        const beginError = new Error("BEGIN rejected");
        const { client, releases } = fakeClient((sql) => {
            if (sql.startsWith("BEGIN")) throw beginError;
            return { rows: [] };
        });
        const scope = newTransactionScope("t");
        let called = false;

        await expect(
            runManagedTransaction(
                { acquire: async () => client },
                {
                    name: "t",
                    handler: async () => undefined,
                    onRollback: () => {
                        called = true;
                    },
                    onUnknown: () => {
                        called = true;
                    },
                },
                scope,
            ),
        ).rejects.toMatchObject({
            code: "NECTARINE_TX_BEGIN_FAILED",
            outcome: "rolledBack",
            phase: "begin",
            details: { began: false },
        });

        expect(called).toBe(false);
        expect(releases).toEqual([false]);
    });

    it("reports an acquire failure without a release", async () => {
        const scope = newTransactionScope("t");
        const { releases } = fakeClient();

        await expect(
            runManagedTransaction(
                {
                    acquire: async () => {
                        throw new Error("pool exhausted");
                    },
                },
                { name: "t", handler: async () => undefined },
                scope,
            ),
        ).rejects.toMatchObject({ code: "NECTARINE_TX_ACQUIRE_FAILED", phase: "acquire" });

        expect(releases).toEqual([]);
    });

    it("expires the client after settlement without reaching the driver", async () => {
        const { client, sqls } = fakeClient();
        const scope = newTransactionScope("t");
        let captured: { query: (sql: string, params?: readonly unknown[]) => Promise<unknown> } | undefined;

        await runManagedTransaction(
            { acquire: async () => client },
            {
                name: "t",
                handler: async (tx) => {
                    captured = tx;
                },
            },
            scope,
        );
        const before = sqls.length;

        expect(() => captured?.query("SELECT 1")).toThrowError(NectarineError);
        try {
            captured?.query("SELECT 1");
        } catch (error) {
            expect((error as NectarineError).code).toBe("NECTARINE_TX_CLIENT_EXPIRED");
        }
        expect(sqls.length).toBe(before);
    });

    it("never passes the client to a lifecycle callback", async () => {
        const { client } = fakeClient();
        const scope = newTransactionScope("t");
        let commitArgs: unknown[] = [];

        await runManagedTransaction(
            { acquire: async () => client },
            {
                name: "t",
                handler: async () => "result",
                onCommit: (...args) => {
                    commitArgs = args;
                },
            },
            scope,
        );

        expect(commitArgs[0]).toBe("result");
        expect(Object.keys(commitArgs[1] as object).sort()).toEqual(["isolation", "name", "txId"]);
    });

    it("rejects with AFTER_COMMIT_FAILED when onCommit throws, with the write already safe", async () => {
        const { client } = fakeClient();
        const scope = newTransactionScope("t");
        const callbackError = new Error("notification failed");

        await expect(
            runManagedTransaction(
                { acquire: async () => client },
                {
                    name: "t",
                    handler: async () => "result",
                    onCommit: () => {
                        throw callbackError;
                    },
                },
                scope,
            ),
        ).rejects.toMatchObject({
            code: "NECTARINE_TX_AFTER_COMMIT_FAILED",
            outcome: "committed",
            committed: true,
        });
    });

    it("keeps the original handler error when onRollback throws", async () => {
        const handlerError = new Error("handler failed");
        const callbackError = new Error("reporting failed");
        const { client } = fakeClient();
        const scope = newTransactionScope("t");
        let reported;

        await expect(
            runManagedTransaction(
                { acquire: async () => client },
                {
                    name: "t",
                    handler: async () => {
                        throw handlerError;
                    },
                    onRollback: (failure) => {
                        reported = failure;
                        throw callbackError;
                    },
                },
                scope,
            ),
        ).rejects.toBe(handlerError);

        expect(reported?.suppressed).toEqual([callbackError]);
    });

    it("does not mislabel a commit failure as a TransactionError with committed true", async () => {
        const { client } = fakeClient((sql) => {
            if (sql === "COMMIT") throw new Error("lost");
            return { rows: [] };
        });
        const scope = newTransactionScope("t");

        try {
            await runManagedTransaction(
                { acquire: async () => client },
                { name: "t", handler: async () => undefined },
                scope,
            );
        } catch (error) {
            expect(error).toBeInstanceOf(TransactionError);
            expect((error as TransactionError).committed).toBe(false);
            expect((error as TransactionError).outcome).toBe("unknown");
        }
    });
});
    it("keeps a committed outcome when release throws", async () => {
        const client = {
            query: async () => ({ rows: [] }),
            release: () => {
                throw new Error("release failed");
            },
        };
        const scope = newTransactionScope("t");
        let committed = false;

        await expect(
            runManagedTransaction(
                { acquire: async () => client },
                {
                    name: "t",
                    handler: async () => "result",
                    onCommit: () => {
                        committed = true;
                    },
                },
                scope,
            ),
        ).resolves.toBe("result");
        expect(committed).toBe(true);
    });

    it("keeps the handler error when release throws during rollback", async () => {
        const handlerError = new Error("handler failed");
        const client = {
            query: async () => ({ rows: [] }),
            release: () => {
                throw new Error("release failed");
            },
        };
        const scope = newTransactionScope("t");

        await expect(
            runManagedTransaction(
                { acquire: async () => client },
                {
                    name: "t",
                    handler: async () => {
                        throw handlerError;
                    },
                },
                scope,
            ),
        ).rejects.toBe(handlerError);
    });

it("runs a savepoint, releases it, and returns its result", async () => {
    const { client, sqls } = fakeClient();
    const scope = newTransactionScope("t");

    const result = await runManagedTransaction(
        { acquire: async () => client },
        {
            name: "t",
            handler: async (tx) =>
                tx.savepoint({
                    handler: async (savepoint) => {
                        await savepoint.query("INSERT INTO audit (id) VALUES ($1)", ["a"]);
                        return 7;
                    },
                }),
        },
        scope,
    );

    expect(result).toBe(7);
    expect(sqls).toEqual([
        "BEGIN ISOLATION LEVEL READ COMMITTED",
        "SAVEPOINT sp_1",
        "INSERT INTO audit (id) VALUES ($1)",
        "RELEASE SAVEPOINT sp_1",
        "COMMIT",
    ]);
});

it("rolls back only the savepoint and lets the transaction continue", async () => {
    const { client, sqls } = fakeClient();
    const scope = newTransactionScope("t");
    const failures: Array<{ outcome: string; phase: string }> = [];

    await runManagedTransaction(
        { acquire: async () => client },
        {
            name: "t",
            handler: async (tx) => {
                await expect(
                    tx.savepoint({
                        name: "attempt",
                        handler: async () => {
                            throw new Error("inner failure");
                        },
                        onRollback: (failure) => {
                            failures.push(failure);
                        },
                    }),
                ).rejects.toThrow("inner failure");
                await tx.query("INSERT INTO audit (id) VALUES ($1)", ["kept"]);
            },
        },
        scope,
    );

    expect(sqls).toEqual([
        "BEGIN ISOLATION LEVEL READ COMMITTED",
        "SAVEPOINT attempt",
        "ROLLBACK TO SAVEPOINT attempt",
        "RELEASE SAVEPOINT attempt",
        "INSERT INTO audit (id) VALUES ($1)",
        "COMMIT",
    ]);
    expect(failures[0]).toMatchObject({ outcome: "rolledBack", phase: "rollback" });
});

it("rejects a savepoint name that is not an identifier", async () => {
    const { client } = fakeClient();
    const scope = newTransactionScope("t");

    await expect(
        runManagedTransaction(
            { acquire: async () => client },
            {
                name: "t",
                handler: async (tx) =>
                    tx.savepoint({ name: "bad name; DROP TABLE users", handler: async () => 1 }),
            },
            scope,
        ),
    ).rejects.toMatchObject({ code: "NECTARINE_CONFIG_INVALID" });
});

it("reports a failed savepoint rollback as unknown", async () => {
    const { client } = fakeClient((sql) => {
        if (sql.startsWith("ROLLBACK TO SAVEPOINT")) throw new Error("savepoint lost");
        return { rows: [] };
    });
    const scope = newTransactionScope("t");

    await expect(
        runManagedTransaction(
            { acquire: async () => client },
            {
                name: "t",
                handler: async (tx) =>
                    tx.savepoint({
                        handler: async () => {
                            throw new Error("inner failure");
                        },
                    }),
            },
            scope,
        ),
    ).rejects.toMatchObject({
        code: "NECTARINE_TX_ROLLBACK_FAILED",
        outcome: "unknown",
        phase: "rollback",
    });
});

it("expires a savepoint client with its transaction", async () => {
    const { client, sqls } = fakeClient();
    const scope = newTransactionScope("t");
    let captured;

    await runManagedTransaction(
        { acquire: async () => client },
        {
            name: "t",
            handler: async (tx) => {
                await tx.savepoint({
                    handler: async (savepoint) => {
                        captured = savepoint;
                    },
                });
            },
        },
        scope,
    );
    const before = sqls.length;

    expect(() => captured?.query("SELECT 1")).toThrowError(NectarineError);
    expect(() => captured?.query("SELECT 1")).toThrowError(/no longer active/);
    expect(sqls.length).toBe(before);
});

it("never reuses a savepoint name, even when a generated one would collide", async () => {
    const { client, sqls } = fakeClient();
    const scope = newTransactionScope("t");

    await runManagedTransaction(
        { acquire: async () => client },
        {
            name: "t",
            handler: async (tx) => {
                await tx.savepoint({ name: "sp_1", handler: async () => undefined });
                await tx.savepoint({ handler: async () => undefined });
            },
        },
        scope,
    );

    expect(sqls.filter((sql) => sql.startsWith("SAVEPOINT "))).toEqual([
        "SAVEPOINT sp_1",
        "SAVEPOINT sp_2",
    ]);
});

it("rejects a duplicate explicit savepoint name before emitting SQL", async () => {
    const { client, sqls } = fakeClient();
    const scope = newTransactionScope("t");

    await expect(
        runManagedTransaction(
            { acquire: async () => client },
            {
                name: "t",
                handler: async (tx) => {
                    await tx.savepoint({ name: "same", handler: async () => undefined });
                    await tx.savepoint({ name: "same", handler: async () => undefined });
                },
            },
            scope,
        ),
    ).rejects.toMatchObject({ code: "NECTARINE_CONFIG_INVALID" });

    expect(sqls.filter((sql) => sql === "SAVEPOINT same")).toHaveLength(1);
});
