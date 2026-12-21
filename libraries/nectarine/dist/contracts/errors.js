"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionError = exports.NectarineError = void 0;
/**
 * Base class for library errors that carry a stable code, optional details, and
 * an optional cause. Details are built from a per-code allowlist once B2 wires
 * diagnostics; they must never contain credentials or bound values.
 */
class NectarineError extends Error {
    constructor(code, message, options) {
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
exports.NectarineError = NectarineError;
/**
 * A transaction failure with its phase and proven outcome.
 *
 * `committed` is derived, never supplied: it is true only when `outcome` is
 * `"committed"`, and a `TransactionError` is normally constructed when the
 * outcome is `"rolledBack"` or `"unknown"`.
 */
class TransactionError extends NectarineError {
    constructor(message, options) {
        super(options.code, message, options);
        this.name = "TransactionError";
        this.outcome = options.outcome;
        this.phase = options.phase;
        this.committed = options.outcome === "committed";
        this.suppressed = options.suppressed ?? [];
    }
}
exports.TransactionError = TransactionError;
//# sourceMappingURL=errors.js.map