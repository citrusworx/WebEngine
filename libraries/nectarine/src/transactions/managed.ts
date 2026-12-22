import { NectarineError, TransactionError } from "../contracts/errors.js";
import type { IsolationLevel, TransactionFailure } from "../contracts/errors.js";
import type { SavepointClient, SavepointOptions, TransactionClient, TransactionOptions } from "../contracts/transaction.js";
import type { ExecutionScope } from "./scopes.js";

/** The minimum a driver client must provide to run a managed transaction. */
export type TransactionClientHandle = {
    query(sql: string, params?: readonly unknown[]): Promise<unknown>;
    release(destroy?: boolean): void;
};

export type ManagedTransactionDeps = {
    acquire: () => Promise<TransactionClientHandle>;
};

const BEGIN: Record<IsolationLevel, string> = {
    readCommitted: "BEGIN ISOLATION LEVEL READ COMMITTED",
    repeatableRead: "BEGIN ISOLATION LEVEL REPEATABLE READ",
    serializable: "BEGIN ISOLATION LEVEL SERIALIZABLE",
};

export function beginStatement(isolation: IsolationLevel, readOnly: boolean): string {
    return readOnly ? `${BEGIN[isolation]} READ ONLY` : BEGIN[isolation];
}

const SAVEPOINT_NAME = /^[A-Za-z_][A-Za-z0-9_]{0,62}$/;

export function requireSavepointName(name: string): string {
    const trimmed = name.trim();
    if (!SAVEPOINT_NAME.test(trimmed)) {
        throw new NectarineError(
            "NECTARINE_CONFIG_INVALID",
            `Invalid savepoint name: ${JSON.stringify(name)}`,
        );
    }
    return trimmed;
}

/** Settle before release and before callbacks: clients expire at settlement. */
function settle(scope: ExecutionScope): void {
    scope.state = "settled";
}

/**
 * Report a failure without letting the reporter change the outcome.
 * A throwing callback is appended to `suppressed`, never rethrown.
 */
async function notify(
    callback: ((failure: TransactionFailure, context: { txId: string; name: string; isolation: IsolationLevel }) => void | Promise<void>) | undefined,
    failure: TransactionFailure,
    context: { txId: string; name: string; isolation: IsolationLevel },
): Promise<void> {
    if (callback === undefined) {
        return;
    }
    try {
        await callback(failure, context);
    } catch (error) {
        (failure.suppressed as unknown[]).push(error);
    }
}

function clientFor(
    handle: TransactionClientHandle,
    scope: ExecutionScope,
    isolation: IsolationLevel,
    readOnly: boolean,
    savepoint: <T>(options: SavepointOptions<T>) => Promise<T>,
): TransactionClient {
    return {
        name: scope.name,
        isolation,
        readOnly,
        query: (sql, params) => {
            if (scope.state !== "active") {
                throw new NectarineError(
                    "NECTARINE_TX_CLIENT_EXPIRED",
                    `Transaction client "${scope.name}" is no longer active`,
                );
            }
            return handle.query(sql, params);
        },
        savepoint,
    };
}

/**
 * Run one managed transaction with a proven outcome.
 *
 * Rules that must not drift (see 05-architecture-contracts.md 5):
 * - a failed COMMIT proves no acknowledgement, never a rollback;
 * - a failed ROLLBACK is `unknown` and reports through `onUnknown` (E-6);
 * - a transaction that never began reports `rolledBack`, `began: false`, and
 *   fires no lifecycle callback;
 * - a suspect session is destroyed, never returned to the pool.
 */
export async function runManagedTransaction<T>(
    deps: ManagedTransactionDeps,
    options: TransactionOptions<T>,
    scope: ExecutionScope,
): Promise<T> {
    const isolation = options.isolation ?? "readCommitted";
    const readOnly = options.readOnly ?? false;
    const context = { txId: scope.id, name: scope.name, isolation };

    let handle: TransactionClientHandle | undefined;
    let released = false;
    const release = (destroy = false): void => {
        if (released || handle === undefined) {
            return;
        }
        released = true;
        try {
            handle.release(destroy);
        } catch {
            // Release must never change a proven outcome: a committed
            // transaction whose client fails to return is still committed.
        }
    };

    try {
        try {
            handle = await deps.acquire();
        } catch (error) {
            settle(scope);
            throw new TransactionError(`Transaction "${scope.name}" could not acquire a client`, {
                code: "NECTARINE_TX_ACQUIRE_FAILED",
                outcome: "rolledBack",
                phase: "acquire",
                cause: error,
                details: { began: false },
            });
        }

        try {
            await handle.query(beginStatement(isolation, readOnly));
        } catch (error) {
            settle(scope);
            release();
            throw new TransactionError(`Transaction "${scope.name}" failed to begin`, {
                code: "NECTARINE_TX_BEGIN_FAILED",
                outcome: "rolledBack",
                phase: "begin",
                cause: error,
                details: { began: false },
            });
        }

        const transactionHandle = handle;
        let savepointIndex = 0;
        const usedSavepointNames = new Set<string>();

        const nextSavepointName = (requested: string | undefined): string => {
            let name: string;
            if (requested === undefined) {
                do {
                    name = `sp_${++savepointIndex}`;
                } while (usedSavepointNames.has(name));
            } else {
                name = requireSavepointName(requested);
                if (usedSavepointNames.has(name)) {
                    throw new NectarineError(
                        "NECTARINE_CONFIG_INVALID",
                        `Savepoint name ${JSON.stringify(name)} is already in use in this transaction`,
                    );
                }
            }
            usedSavepointNames.add(name);
            return name;
        };
        const savepoint = async <S>(savepointOptions: SavepointOptions<S>): Promise<S> => {
            if (scope.state !== "active") {
                throw new NectarineError(
                    "NECTARINE_TX_CLIENT_EXPIRED",
                    `Transaction "${scope.name}" is no longer active`,
                );
            }
            const savepointName = nextSavepointName(savepointOptions.name);
            const savepointClient: SavepointClient = {
                query: (sql, params) => {
                    if (scope.state !== "active") {
                        throw new NectarineError(
                            "NECTARINE_TX_CLIENT_EXPIRED",
                            `Savepoint "${savepointName}" is no longer active`,
                        );
                    }
                    return transactionHandle.query(sql, params);
                },
            };

            await transactionHandle.query(`SAVEPOINT ${savepointName}`);
            let savepointResult: S;
            try {
                savepointResult = await savepointOptions.handler(savepointClient);
            } catch (savepointError) {
                try {
                    await transactionHandle.query(`ROLLBACK TO SAVEPOINT ${savepointName}`);
                } catch (rollbackError) {
                    const suppressed: unknown[] = [rollbackError];
                    const failure: TransactionFailure = {
                        txId: context.txId,
                        name: context.name,
                        outcome: "unknown",
                        phase: "rollback",
                        error: savepointError,
                        suppressed,
                    };
                    await notify(savepointOptions.onRollback, failure, context);
                    throw new TransactionError(`Savepoint "${savepointName}" rollback failed`, {
                        code: "NECTARINE_TX_ROLLBACK_FAILED",
                        outcome: "unknown",
                        phase: "rollback",
                        cause: rollbackError,
                        details: { savepoint: savepointName },
                    });
                }
                await transactionHandle
                    .query(`RELEASE SAVEPOINT ${savepointName}`)
                    .catch(() => undefined);
                const failure: TransactionFailure = {
                    txId: context.txId,
                    name: context.name,
                    outcome: "rolledBack",
                    phase: "rollback",
                    error: savepointError,
                    suppressed: [],
                };
                await notify(savepointOptions.onRollback, failure, context);
                throw savepointError;
            }

            await transactionHandle.query(`RELEASE SAVEPOINT ${savepointName}`);
            return savepointResult;
        };

        let result: T;
        try {
            result = await options.handler(clientFor(handle, scope, isolation, readOnly, savepoint));
        } catch (handlerError) {
            try {
                await handle.query("ROLLBACK");
            } catch (rollbackError) {
                settle(scope);
                release(true);
                const suppressed: unknown[] = [rollbackError];
                const failure: TransactionFailure = {
                    txId: context.txId,
                    name: context.name,
                    outcome: "unknown",
                    phase: "rollback",
                    error: handlerError,
                    suppressed,
                };
                await notify(options.onUnknown, failure, context);
                throw handlerError;
            }

            settle(scope);
            release();
            const suppressed: unknown[] = [];
            const failure: TransactionFailure = {
                txId: context.txId,
                name: context.name,
                outcome: "rolledBack",
                phase: "handler",
                error: handlerError,
                suppressed,
            };
            await notify(options.onRollback, failure, context);
            throw handlerError;
        }

        try {
            await handle.query("COMMIT");
        } catch (commitError) {
            settle(scope);
            release(true);
            const suppressed: unknown[] = [];
            const failure: TransactionFailure = {
                txId: context.txId,
                name: context.name,
                outcome: "unknown",
                phase: "commit",
                error: commitError,
                suppressed,
            };
            await notify(options.onUnknown, failure, context);
            throw new TransactionError(`Transaction "${scope.name}" commit was not acknowledged`, {
                code: "NECTARINE_TX_COMMIT_FAILED",
                outcome: "unknown",
                phase: "commit",
                cause: commitError,
                details: { committed: false, outcome: "unknown" },
            });
        }

        settle(scope);
        release();

        if (options.onCommit !== undefined) {
            try {
                await options.onCommit(result, context);
            } catch (callbackError) {
                throw new TransactionError(`Transaction "${scope.name}" committed but onCommit failed`, {
                    code: "NECTARINE_TX_AFTER_COMMIT_FAILED",
                    outcome: "committed",
                    phase: "afterCommit",
                    cause: callbackError,
                });
            }
        }

        return result;
    } finally {
        settle(scope);
        release();
    }
}

