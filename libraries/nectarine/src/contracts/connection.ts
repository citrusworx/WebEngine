import type { DatabaseCredentials, DatabaseVendor } from "../config/types.js";
import type { DiagnosticHandler } from "./diagnostics.js";

/**
 * Pool sizing. Every field is optional and each adapter applies the subset its
 * driver supports; omitted fields keep the adapter's existing defaults.
 */
export type ConnectionPoolOptions = {
    max?: number;
    idleTimeoutMs?: number;
    connectionTimeoutMs?: number;
};

/**
 * Options shared by every adapter factory.
 *
 * B2 introduced the diagnostic sink as an additive second argument; B3 adds
 * pool sizing. Existing one-argument calls keep working. Lifecycle callbacks
 * (`onConnect`, `onDisconnect`) and statement timeouts arrive with the managed
 * lifecycle that owns them (B7); no inert option is added before then.
 */
export type ConnectionPolicies = {
    /**
     * Default "reject": a transaction opened inside a pinned client scope
     * throws NECTARINE_TX_NESTED. "allow" permits it; the pinned scope then
     * shares a session with a second transaction owner, which is the
     * caller's risk to take.
     */
    nestedPinnedScope?: "reject" | "allow";
};

export type AdapterOptions = {
    /** Structured diagnostic sink. A throwing handler cannot change an outcome. */
    onDiagnostic?: DiagnosticHandler;
    /** When true, `info` and `debug` events reach the default sink. */
    debug?: boolean;
    /** Pool sizing. Unsupported fields are ignored, not emulated. */
    pool?: ConnectionPoolOptions;
    /** Policies that affect scope behaviour. */
    policies?: ConnectionPolicies;
};

/**
 * Options for the unified, driver-independent connection factories
 * (`createPgConnection`, `createMysqlConnection`, `createMongoConnection`).
 *
 * These factories live on the adapter subpaths, never on the package root: the
 * root entry must not load a driver (see the package export contract).
 */
export type NectarineConnectionOptions = {
    credentials: DatabaseCredentials;
    pool?: ConnectionPoolOptions;
    onDiagnostic?: DiagnosticHandler;
    debug?: boolean;
};

/** Run one parameterized statement on a pinned client. */
export type QueryFn = (sql: string, params?: readonly unknown[]) => Promise<unknown>;

/** A client pinned for the duration of one handler. */
export type PinnedClient = {
    query: QueryFn;
    /** "You own session state. You do not own transaction boundaries." */
    driver: () => unknown;
};

export type WithPinnedClientOptions<T> = {
    handler: (client: PinnedClient) => Promise<T>;
    onDiagnostic?: DiagnosticHandler;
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

