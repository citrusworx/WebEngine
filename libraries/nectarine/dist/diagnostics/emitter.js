"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redactDetails = redactDetails;
exports.createDiagnosticEmitter = createDiagnosticEmitter;
/**
 * Detail keys each code is allowed to carry.
 *
 * This is an allowlist, not a denylist: anything absent is dropped before the
 * event reaches a handler. Credentials, connection strings, bound values, row
 * contents and SQL text have no key here on purpose.
 */
const ALLOWED_DETAIL_KEYS = {
    NECTARINE_CONNECTED: ["durationMs"],
    NECTARINE_CONNECT_FAILED: ["errorName"],
    NECTARINE_DISCONNECTED: ["reason"],
    NECTARINE_QUERY_FAILED: ["bindCount", "errorName"],
    NECTARINE_POOL_IDLE_ERROR: ["errorName"],
};
function errorName(error) {
    if (error instanceof Error) {
        return error.name;
    }
    return typeof error;
}
/** Keep only the detail keys the code allows. */
function redactDetails(code, details) {
    if (details === undefined) {
        return undefined;
    }
    const allowed = ALLOWED_DETAIL_KEYS[code];
    const kept = {};
    for (const key of allowed) {
        if (Object.prototype.hasOwnProperty.call(details, key)) {
            kept[key] = details[key];
        }
    }
    return Object.keys(kept).length > 0 ? kept : undefined;
}
/**
 * Build a diagnostic sink for one adapter.
 *
 * With a handler, every event is delivered to it and the default sink is
 * silent. Without one, `warn` and `error` reach the writer and `info`/`debug`
 * are dropped unless `debug` is on. A throwing handler is isolated: one stderr
 * line, never a changed connection, transaction, migration or seed outcome.
 */
function createDiagnosticEmitter(options) {
    const write = options.write ?? ((line) => console.error(line));
    const now = options.now ?? (() => new Date());
    return {
        emit(severity, code, operation, message, details) {
            const event = {
                severity,
                code,
                vendor: options.vendor,
                operation,
                message,
                timestamp: now().toISOString(),
            };
            const redacted = redactDetails(code, details);
            if (redacted !== undefined) {
                event.details = redacted;
            }
            if (options.onDiagnostic !== undefined) {
                try {
                    options.onDiagnostic(event);
                }
                catch (error) {
                    write(`Nectarine diagnostic handler failed: ${errorName(error)}`);
                }
                return;
            }
            if (severity === "warn" || severity === "error") {
                write(`${severity}: ${message}`);
                return;
            }
            if (options.debug === true) {
                write(`${severity}: ${message}`);
            }
        },
    };
}
//# sourceMappingURL=emitter.js.map