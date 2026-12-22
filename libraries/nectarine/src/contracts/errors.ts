/**
 * Stable error and transaction vocabulary.
 *
 * This module is contracts only (B1). It defines the names and shapes that later
 * phases implement against; it changes no existing behaviour.
 *
 * The existing error classes (`QueryCompileError`, `SchemaCompileError`,
 * `MigrationCompileError`, `MigrationRunError`) still extend `Error` directly.
 * Rebasing them onto {@link NectarineError} is B2 work, and must preserve their
 * `instanceof` identity for existing `catch` blocks.
 */

/**
 * Stable error identifiers. Message text is never the contract.
 *
 * `NECTARINE_TX_UNSUPPORTED_VENDOR` is included because the revised contracts
 * require it for Mongo transaction attempts (Â§7.1); the earlier codes list
 * omitted it.
 */
export type NectarineErrorCode =
    | "NECTARINE_CONFIG_INVALID"
    | "NECTARINE_CREDENTIALS_INCOMPLETE"
    | "NECTARINE_NOT_CONNECTED"
    | "NECTARINE_QUERY_INVALID"
    | "NECTARINE_QUERY_FAILED"
    | "NECTARINE_RUNTIME_UNSUPPORTED"
    | "NECTARINE_TX_NESTED"
    | "NECTARINE_TX_ACQUIRE_FAILED"
    | "NECTARINE_TX_BEGIN_FAILED"
    | "NECTARINE_TX_COMMIT_FAILED"
    | "NECTARINE_TX_AFTER_COMMIT_FAILED"
    | "NECTARINE_TX_ROLLBACK_FAILED"
    | "NECTARINE_TX_CLIENT_EXPIRED"
    | "NECTARINE_TX_ISOLATION_UNSUPPORTED"
    | "NECTARINE_TX_TIMEOUT_UNSUPPORTED"
    | "NECTARINE_TX_UNSUPPORTED_VENDOR"
    | "NECTARINE_MIGRATION_REFUSED"
    | "NECTARINE_SEED_ATOMICITY_UNSUPPORTED"
    | "NECTARINE_SEED_FAILED";

/** The outcome of a managed transaction, as far as the library can prove it. */
export type TransactionOutcome = "committed" | "rolledBack" | "unknown";

/**
 * The phase a transaction failure occurred in.
 *
 * `validate` and `acquire` cover failures before a transaction exists.
 * `afterRollback` covers a failed caller notification, matching `afterCommit`.
 */
export type TransactionPhase =
    | "validate"
    | "acquire"
    | "begin"
    | "handler"
    | "commit"
    | "afterCommit"
    | "rollback"
    | "afterRollback"
    | "release";

/**
 * A transaction failure, including whether the outcome is proven.
 *
 * `outcome` is never `"committed"`: a commit that succeeded is not a failure.
 */
export type TransactionFailure = {
    txId: string;
    name: string;
    outcome: Exclude<TransactionOutcome, "committed">;
    phase: TransactionPhase;
    error: unknown;
    suppressed: readonly unknown[];
};

/** Context passed to lifecycle callbacks. Never carries the transaction client. */
export type TransactionContext = {
    txId: string;
    name: string;
    isolation: IsolationLevel;
};

/** Isolation levels the managed transaction API accepts. */
export type IsolationLevel = "readCommitted" | "repeatableRead" | "serializable";

/** Optional detail and cause for a structured error. */
export type NectarineErrorOptions = {
    details?: Readonly<Record<string, unknown>>;
    cause?: unknown;
};

/**
 * Base class for library errors that carry a stable code, optional details, and
 * an optional cause. Details are built from a per-code allowlist once B2 wires
 * diagnostics; they must never contain credentials or bound values.
 */
export class NectarineError extends Error {
    readonly code: NectarineErrorCode;
    readonly details?: Readonly<Record<string, unknown>>;
    readonly cause?: unknown;

    constructor(code: NectarineErrorCode, message: string, options?: NectarineErrorOptions) {
        super(message);
        this.name = "NectarineError";
        this.code = code;
        if (options !== undefined && options.details !== undefined) {
            this.details = options.details;
        }
        if (options !== undefined && options.cause !== undefined) {
            this.cause = options.cause;
        }
    }
}

/** Options for {@link TransactionError}. */
export type TransactionErrorOptions = NectarineErrorOptions & {
    code: NectarineErrorCode;
    outcome: TransactionOutcome;
    phase: TransactionPhase;
    suppressed?: readonly unknown[];
};

/**
 * A transaction failure with its phase and proven outcome.
 *
 * `committed` is derived, never supplied: it is true only when `outcome` is
 * `"committed"`, and a `TransactionError` is normally constructed when the
 * outcome is `"rolledBack"` or `"unknown"`.
 */
export class TransactionError extends NectarineError {
    readonly outcome: TransactionOutcome;
    readonly phase: TransactionPhase;
    readonly committed: boolean;
    readonly suppressed: readonly unknown[];

    constructor(message: string, options: TransactionErrorOptions) {
        super(options.code, message, options);
        this.name = "TransactionError";
        this.outcome = options.outcome;
        this.phase = options.phase;
        this.committed = options.outcome === "committed";
        this.suppressed = options.suppressed ?? [];
    }
}

