import type { DatabaseVendor } from "../config/types.js";
import type { DiagnosticHandler, DiagnosticOperation, DiagnosticSeverity, NectarineDiagnosticCode } from "../contracts/diagnostics.js";
export type DiagnosticEmitterOptions = {
    vendor: DatabaseVendor;
    onDiagnostic?: DiagnosticHandler;
    debug?: boolean;
    /** Injected for tests; defaults to `Date`. */
    now?: () => Date;
    /** Injected for tests; defaults to `console.error`. */
    write?: (line: string) => void;
};
export type DiagnosticEmitter = {
    emit(severity: DiagnosticSeverity, code: NectarineDiagnosticCode, operation: DiagnosticOperation, message: string, details?: Readonly<Record<string, unknown>>): void;
};
/** Keep only the detail keys the code allows. */
export declare function redactDetails(code: NectarineDiagnosticCode, details: Readonly<Record<string, unknown>> | undefined): Readonly<Record<string, unknown>> | undefined;
/**
 * Build a diagnostic sink for one adapter.
 *
 * With a handler, every event is delivered to it and the default sink is
 * silent. Without one, `warn` and `error` reach the writer and `info`/`debug`
 * are dropped unless `debug` is on. A throwing handler is isolated: one stderr
 * line, never a changed connection, transaction, migration or seed outcome.
 */
export declare function createDiagnosticEmitter(options: DiagnosticEmitterOptions): DiagnosticEmitter;
