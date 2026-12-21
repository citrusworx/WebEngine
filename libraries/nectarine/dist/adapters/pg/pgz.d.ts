import { Pool } from "pg";
import type { QueryResult, QueryResultRow } from "pg";
import type { NectarineConfig } from "../../config/NectarineConfig.js";
import type { DatabaseCredentials, DatabaseVendor } from "../../config/types.js";
import type { AdapterOptions, DatabaseDiagnostics, NectarineConnectionOptions, WithPinnedClientOptions } from "../../contracts/connection.js";
import type { TransactionOptions } from "../../contracts/transaction.js";
export { encodePgJsonBinds } from "./json-binds.js";
export type { DatabaseCredentials, DatabaseVendor } from "../../config/types.js";
/**
 * Postgres adapter for parameterized SQL from the Nectarine compiler.
 *
 * Uses a `pg.Pool` so concurrent HTTP requests do not share a single client.
 * Credentials are {@link DatabaseCredentials} from
 * {@link NectarineConfig.resolveCredentials} â€” YAML names the env keys;
 * this adapter receives the resolved values. It does not read `process.env`
 * itself.
 *
 * `$N::json` and `$N::jsonb` binds that are plain objects or arrays are
 * `JSON.stringify`'d before `pg` sees them. The driver would otherwise send
 * a JavaScript array as a Postgres array, which a JSONB column rejects.
 * Strings are left alone. Schema `json` / `jsonb` columns get that cast from
 * query phonics (`{ cast: jsonb }`) or from `compileQuery` `jsonColumns`.
 *
 * @example
 * ```ts
 * const creds = config.resolveCredentials("postgres");
 * if (!creds) throw new Error("Postgres env is incomplete");
 * const pg = createPgAdapter(creds);
 * await pg.connect();
 * const result = await pg.query("SELECT id FROM users WHERE id = $1", [1]);
 * await pg.end();
 * ```
 */
export declare class PgSql {
    private pool;
    private connecting;
    private readonly credentials;
    private readonly options;
    private readonly diagnostics;
    constructor(credentials: DatabaseCredentials, options?: AdapterOptions);
    static fromCredentials(credentials: DatabaseCredentials, options?: AdapterOptions): PgSql;
    get connected(): boolean;
    /**
     * Create the connection pool and check out one client so failures
     * surface here instead of on the first query.
     */
    connect(): Promise<Pool>;
    private openPool;
    /**
     * Run parameterized SQL (`$1`, `$2`, â€¦) against the connected pool.
     */
    query<T extends QueryResultRow = QueryResultRow>(sql: string, params?: readonly unknown[]): Promise<QueryResult<T>>;
    /**
     * Pin one pooled client for `work`. The migrator sends BEGIN/COMMIT through
     * this query callback so a multi-op migration and its ledger insert share
     * a transaction (`pool.query()` would use a different client per call).
     */
    withTransaction<T>(work: (query: <R extends QueryResultRow = QueryResultRow>(sql: string, params?: readonly unknown[]) => Promise<QueryResult<R>>) => Promise<T>): Promise<T>;
    /**
     * Run one managed transaction on a pinned client.
     *
     * Outcomes are `committed`, `rolledBack` or `unknown`. A failed COMMIT is
     * never reported as a rollback; a failed ROLLBACK reports through
     * `onUnknown` and destroys the client.
     */
    transaction<T>(options: TransactionOptions<T>): Promise<T>;
    /**
     * Pin one client for a handler without starting a transaction.
     *
     * The handler owns session state; the adapter owns release. No `BEGIN`,
     * `COMMIT` or `ROLLBACK` is issued, which is the documented distinction
     * behind N09 and `withPinnedClient`.
     */
    withPinnedClient<T>(options: WithPinnedClientOptions<T>): Promise<T>;
    /** Driver-independent lifecycle: connect and discard the driver handle. */
    open(): Promise<void>;
    /** Point-in-time adapter state. Issues no query of its own. */
    inspect(): DatabaseDiagnostics;
    disconnect(): Promise<void>;
    end(): Promise<void>;
}
export declare function createPgAdapter(credentials: DatabaseCredentials, options?: AdapterOptions): PgSql;
/**
 * Unified connection factory for Postgres. Lives on the adapter subpath, never
 * on the package root: the root entry must not load a driver.
 */
export declare function createPgConnection(options: NectarineConnectionOptions): PgSql;
/**
 * Build a Postgres adapter from a loaded config when the active vendor is
 * postgres and env values resolve. Returns `null` when the vendor is not
 * postgres or credentials are incomplete (same as `resolveCredentials()`).
 */
export declare function createPgAdapterFromConfig(config: NectarineConfig, vendor?: DatabaseVendor, options?: AdapterOptions): PgSql | null;
export declare function requirePgCredentials(credentials: Partial<DatabaseCredentials> | null | undefined): DatabaseCredentials;
