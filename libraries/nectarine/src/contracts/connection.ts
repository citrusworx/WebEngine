import type { DatabaseVendor } from "../config/types.js";
import type { DiagnosticHandler } from "./diagnostics.js";

/**
 * Options shared by every adapter factory.
 *
 * B2 introduces the diagnostic sink as an additive second argument; existing
 * one-argument calls keep working. Pool and policy options arrive in B3.
 */
export type AdapterOptions = {
    /** Structured diagnostic sink. A throwing handler cannot change an outcome. */
    onDiagnostic?: DiagnosticHandler;
    /** When true, `info` and `debug` events reach the default sink. */
    debug?: boolean;
};

/**
 * A point-in-time view of an adapter.
 *
 * Deliberately small: only values the adapter can report without issuing a
 * query of its own. `pool` is present when a pool exists.
 */
export type DatabaseDiagnostics = {
    vendor: DatabaseVendor;
    connected: boolean;
    pool?: {
        total: number;
        idle: number;
        waiting: number;
    };
};
