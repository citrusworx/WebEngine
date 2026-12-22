import { Pool } from "pg";
import type { QueryResult, QueryResultRow } from "pg";
import type { NectarineConfig } from "../../config/NectarineConfig.js";
import type { DatabaseCredentials, DatabaseVendor } from "../../config/types.js";
import { NectarineError } from "../../contracts/errors.js";
import type { AdapterOptions, DatabaseDiagnostics, NectarineConnectionOptions, WithPinnedClientOptions } from "../../contracts/connection.js";
import { createDiagnosticEmitter } from "../../diagnostics/emitter.js";
import type { DiagnosticEmitter } from "../../diagnostics/emitter.js";
import { runManagedTransaction } from "../../transactions/managed.js";
import { assertNoNestedScope, newPinnedScope, newTransactionScope, scopeStorage } from "../../transactions/scopes.js";
import type { TransactionOptions } from "../../contracts/transaction.js";
import { encodePgJsonBinds } from "./json-binds.js";

export { encodePgJsonBinds } from "./json-binds.js";

export type { DatabaseCredentials, DatabaseVendor } from "../../config/types.js";

function diagnosticErrorName(error: unknown): string {
    return error instanceof Error ? error.name : typeof error;
}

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
export class PgSql {
    private pool: Pool | null = null;
    private connecting: Promise<Pool> | null = null;
    private readonly credentials: DatabaseCredentials;
    private readonly options: AdapterOptions;
    private readonly diagnostics: DiagnosticEmitter;

    constructor(credentials: DatabaseCredentials, options: AdapterOptions = {}) {
        this.credentials = requirePgCredentials(credentials);
        this.options = options;
        this.diagnostics = createDiagnosticEmitter({
            vendor: "postgres",
            onDiagnostic: options.onDiagnostic,
            debug: options.debug,
        });
    }

    static fromCredentials(credentials: DatabaseCredentials, options: AdapterOptions = {}): PgSql {
        return new PgSql(credentials, options);
    }

    get connected(): boolean {
        return this.pool !== null;
    }

    /**
     * Create the connection pool and check out one client so failures
     * surface here instead of on the first query.
     */
    async connect(): Promise<Pool> {
        if (this.pool) {
            return this.pool;
        }
        if (!this.connecting) {
            const startedAt = Date.now();
            this.connecting = this.openPool()
                .then((pool) => {
                    this.diagnostics.emit(
                        "info",
                        "NECTARINE_CONNECTED",
                        "connect",
                        "Postgres connection pool ready",
                        { durationMs: Date.now() - startedAt },
                    );
                    return pool;
                })
                .catch((error: unknown) => {
                    this.diagnostics.emit(
                        "error",
                        "NECTARINE_CONNECT_FAILED",
                        "connect",
                        "Postgres connection pool failed",
                        { errorName: diagnosticErrorName(error) },
                    );
                    throw error;
                })
                .finally(() => {
                    this.connecting = null;
                });
        }
        return this.connecting;
    }

    private async openPool(): Promise<Pool> {
        const poolOptions = this.options.pool ?? {};
        const pool = new Pool({
            user: this.credentials.user,
            password: this.credentials.password,
            host: this.credentials.host,
            port: this.credentials.port,
            database: this.credentials.database,
            max: poolOptions.max ?? 10,
            idleTimeoutMillis: poolOptions.idleTimeoutMs ?? 30_000,
            connectionTimeoutMillis: poolOptions.connectionTimeoutMs ?? 5_000,
        });

        pool.on("error", (error) => {
            this.diagnostics.emit(
                "warn",
                "NECTARINE_POOL_IDLE_ERROR",
                "connect",
                "Postgres pool idle client error",
                { errorName: diagnosticErrorName(error) },
            );
        });

        try {
            const client = await pool.connect();
            client.release();
        } catch (error) {
            await pool.end().catch(() => undefined);
            throw error;
        }

        this.pool = pool;
        return pool;
    }

    /**
     * Run parameterized SQL (`$1`, `$2`, â€¦) against the connected pool.
     */
    async query<T extends QueryResultRow = QueryResultRow>(
        sql: string,
        params: readonly unknown[] = [],
    ): Promise<QueryResult<T>> {
        if (!this.pool) {
            throw new NectarineError(
                "NECTARINE_NOT_CONNECTED",
                "Postgres adapter is not connected. Call connect() before query()",
            );
        }
        if (typeof sql !== "string" || !sql.trim()) {
            throw new NectarineError(
                "NECTARINE_QUERY_INVALID",
                "Postgres adapter query() requires a SQL string",
            );
        }

        try {
            return await this.pool.query<T>(sql, encodePgJsonBinds(sql, params));
        } catch (error) {
            this.diagnostics.emit(
                "error",
                "NECTARINE_QUERY_FAILED",
                "query",
                "Postgres query failed",
                { bindCount: params.length, errorName: diagnosticErrorName(error) },
            );
            throw new NectarineError(
                "NECTARINE_QUERY_FAILED",
                error instanceof Error ? error.message : "Postgres query failed",
                { cause: error },
            );
        }
    }

    /**
     * Pin one pooled client for `work`. The migrator sends BEGIN/COMMIT through
     * this query callback so a multi-op migration and its ledger insert share
     * a transaction (`pool.query()` would use a different client per call).
     */
    async withTransaction<T>(
        work: (
            query: <R extends QueryResultRow = QueryResultRow>(
                sql: string,
                params?: readonly unknown[],
            ) => Promise<QueryResult<R>>,
        ) => Promise<T>,
    ): Promise<T> {
        if (!this.pool) {
            throw new NectarineError(
                "NECTARINE_NOT_CONNECTED",
                "Postgres adapter is not connected. Call connect() before withTransaction()",
            );
        }

        const client = await this.pool.connect();
        try {
            return await work((sql, params = []) => {
                if (typeof sql !== "string" || !sql.trim()) {
                    throw new NectarineError(
                        "NECTARINE_QUERY_INVALID",
                        "Postgres adapter query() requires a SQL string",
                    );
                }
                return client.query(sql, encodePgJsonBinds(sql, params));
            });
        } finally {
            client.release();
        }
    }

    /**
     * Run one managed transaction on a pinned client.
     *
     * Outcomes are `committed`, `rolledBack` or `unknown`. A failed COMMIT is
     * never reported as a rollback; a failed ROLLBACK reports through
     * `onUnknown` and destroys the client.
     */
    async transaction<T>(options: TransactionOptions<T>): Promise<T> {
        const name = options.name?.trim();
        if (!name) {
            throw new NectarineError(
                "NECTARINE_CONFIG_INVALID",
                "transaction() requires a non-empty name",
            );
        }
        const pool = this.pool;
        if (!pool) {
            throw new NectarineError(
                "NECTARINE_NOT_CONNECTED",
                "Postgres adapter is not connected. Call connect() before transaction()",
            );
        }
        assertNoNestedScope(this, {
            allowPinnedScope: this.options.policies?.nestedPinnedScope === "allow",
        });

        const scope = newTransactionScope(name);
        return scopeStorage(this).run(scope, () =>
            runManagedTransaction(
                {
                    acquire: async () => {
                        const client = await pool.connect();
                        return {
                            query: (sql, params = []) =>
                                client.query(sql, encodePgJsonBinds(sql, params)),
                            release: (destroy = false) => client.release(destroy),
                        };
                    },
                },
                { ...options, name },
                scope,
            ),
        );
    }

    /**
     * Pin one client for a handler without starting a transaction.
     *
     * The handler owns session state; the adapter owns release. No `BEGIN`,
     * `COMMIT` or `ROLLBACK` is issued, which is the documented distinction
     * behind N09 and `withPinnedClient`.
     */
    async withPinnedClient<T>(options: WithPinnedClientOptions<T>): Promise<T> {
        const pool = this.pool;
        if (!pool) {
            throw new NectarineError(
                "NECTARINE_NOT_CONNECTED",
                "Postgres adapter is not connected. Call connect() before withPinnedClient()",
            );
        }

        assertNoNestedScope(this);

        const scope = newPinnedScope();
        return scopeStorage(this).run(scope, async () => {
            const client = await pool.connect();
            try {
                return await options.handler({
                    query: (sql, params = []) => client.query(sql, encodePgJsonBinds(sql, params)),
                    driver: () => client,
                });
            } finally {
                scope.state = "settled";
                client.release();
            }
        });
    }

    /** Driver-independent lifecycle: connect and discard the driver handle. */
    async open(): Promise<void> {
        await this.connect();
    }

    /** Point-in-time adapter state. Issues no query of its own. */
    inspect(): DatabaseDiagnostics {
        const pool = this.pool;
        return {
            vendor: "postgres",
            connected: pool !== null,
            ...(pool === null
                ? {}
                : {
                      pool: {
                          total: pool.totalCount,
                          idle: pool.idleCount,
                          waiting: pool.waitingCount,
                      },
                  }),
        };
    }

    async disconnect(): Promise<void> {
        const pool = this.pool;
        if (!pool) {
            return;
        }
        this.pool = null;
        await pool.end();
        this.diagnostics.emit(
            "info",
            "NECTARINE_DISCONNECTED",
            "connect",
            "Postgres connection pool closed",
            { reason: "requested" },
        );
    }

    async end(): Promise<void> {
        return this.disconnect();
    }
}

export function createPgAdapter(
    credentials: DatabaseCredentials,
    options: AdapterOptions = {},
): PgSql {
    return PgSql.fromCredentials(credentials, options);
}

/**
 * Unified connection factory for Postgres. Lives on the adapter subpath, never
 * on the package root: the root entry must not load a driver.
 */
export function createPgConnection(options: NectarineConnectionOptions): PgSql {
    return createPgAdapter(options.credentials, {
        onDiagnostic: options.onDiagnostic,
        debug: options.debug,
        pool: options.pool,
    });
}

/**
 * Build a Postgres adapter from a loaded config when the active vendor is
 * postgres and env values resolve. Returns `null` when the vendor is not
 * postgres or credentials are incomplete (same as `resolveCredentials()`).
 */
export function createPgAdapterFromConfig(
    config: NectarineConfig,
    vendor?: DatabaseVendor,
    options: AdapterOptions = {},
): PgSql | null {
    if (config.getVendor(vendor) !== "postgres") {
        return null;
    }

    const credentials = config.resolveCredentials("postgres");
    if (!credentials) {
        return null;
    }

    return createPgAdapter(credentials, options);
}

export function requirePgCredentials(
    credentials: Partial<DatabaseCredentials> | null | undefined,
): DatabaseCredentials {
    if (!credentials) {
        throw new NectarineError(
            "NECTARINE_CREDENTIALS_INCOMPLETE",
            "Postgres adapter requires DatabaseCredentials",
        );
    }

    const user = credentials.user?.trim();
    const password = credentials.password;
    const host = credentials.host?.trim();
    const database = credentials.database?.trim();
    const port = Number(credentials.port);

    if (!user || password == null || password === "" || !host || !database) {
        throw new NectarineError(
            "NECTARINE_CREDENTIALS_INCOMPLETE",
            "Postgres adapter requires complete credentials: user, password, host, port, and database",
        );
    }

    if (!Number.isFinite(port)) {
        throw new NectarineError(
            "NECTARINE_CONFIG_INVALID",
            `Postgres adapter port must be a finite number, got ${JSON.stringify(credentials.port)}`,
        );
    }

    return { user, password, host, port, database };
}





