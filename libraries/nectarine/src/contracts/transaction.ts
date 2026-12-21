import type { QueryFn } from "./connection.js";
import type {
    IsolationLevel,
    TransactionContext,
    TransactionFailure,
} from "./errors.js";

/**
 * Options for a managed transaction.
 *
 * `name` is required because every error, diagnostic and callback identifies
 * the transaction by it. There is deliberately no `timeoutMs`: statement
 * timeouts stay gated until vendor behaviour is verified (D-N19).
 */
export type TransactionOptions<T> = {
    name: string;
    isolation?: IsolationLevel;
    readOnly?: boolean;
    handler: (tx: TransactionClient) => Promise<T>;
    onCommit?: (result: T, context: TransactionContext) => void | Promise<void>;
    onRollback?: (failure: TransactionFailure, context: TransactionContext) => void | Promise<void>;
    onUnknown?: (failure: TransactionFailure, context: TransactionContext) => void | Promise<void>;
};

/**
 * The client handed to a transaction handler.
 *
 * It expires when the transaction settles: any later `query` throws
 * `NECTARINE_TX_CLIENT_EXPIRED` without reaching the driver. It carries no
 * `savepoint` until B5.
 */
export type TransactionClient = {
    readonly name: string;
    readonly isolation: IsolationLevel;
    readonly readOnly: boolean;
    query: QueryFn;
};
