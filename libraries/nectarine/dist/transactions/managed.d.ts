import type { IsolationLevel } from "../contracts/errors.js";
import type { TransactionOptions } from "../contracts/transaction.js";
import type { ExecutionScope } from "./scopes.js";
/** The minimum a driver client must provide to run a managed transaction. */
export type TransactionClientHandle = {
    query(sql: string, params?: readonly unknown[]): Promise<unknown>;
    release(destroy?: boolean): void;
};
export type ManagedTransactionDeps = {
    acquire: () => Promise<TransactionClientHandle>;
};
export declare function beginStatement(isolation: IsolationLevel, readOnly: boolean): string;
export declare function requireSavepointName(name: string): string;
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
export declare function runManagedTransaction<T>(deps: ManagedTransactionDeps, options: TransactionOptions<T>, scope: ExecutionScope): Promise<T>;
