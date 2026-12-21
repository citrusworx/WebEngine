import { createPool } from "mysql2/promise";
import type { FieldPacket, Pool, QueryResult, RowDataPacket } from "mysql2/promise";
import type { NectarineConfig } from "../../config/NectarineConfig.js";
import type { DatabaseCredentials, DatabaseVendor } from "../../config/types.js";
import { NectarineError } from "../../contracts/errors.js";
import type { AdapterOptions, DatabaseDiagnostics, NectarineConnectionOptions } from "../../contracts/connection.js";
import { createDiagnosticEmitter } from "../../diagnostics/emitter.js";
import type { DiagnosticEmitter } from "../../diagnostics/emitter.js";
import { rewriteMysqlPlaceholders } from "./placeholders.js";

export type { DatabaseCredentials, DatabaseVendor } from "../../config/types.js";
export { rewriteMysqlPlaceholders };
export type { MysqlRewriteResult } from "./placeholders.js";

/**
 * Result of {@link MysqlSql.query}. `rows` is a `RowDataPacket[]` for SELECT
 * and a `ResultSetHeader` for INSERT/UPDATE/DELETE (mysql2 `execute` shape).
 */
export type MysqlQueryResult<T extends QueryResult = RowDataPacket[]> = {
    rows: T;
    fields: FieldPacket[];
};

/**
 * MySQL adapter for parameterized SQL.
 *
 * Credentials are {@link DatabaseCredentials} from
 * {@link NectarineConfig.resolveCredentials} — YAML names the env keys;
 * this adapter receives the resolved values. It does not read `process.env`
 * itself.
 *
 * The Nectarine compiler is Postgres-first and emits `$1` / `$N::jsonb`.
 * {@link MysqlSql.query} rewrites those binds to MySQL `?` (and
 * `CAST(? AS JSON)` for json/jsonb) so compiled SQL can run here unchanged.
 * JSONB `@>` / `?` / `->>` become MySQL `JSON_CONTAINS` / `JSON_CONTAINS_PATH`
 * / `JSON_EXTRACT` (`JSON_QUOTE` wraps bound `has_key` names as one path segment).
 * `ON CONFLICT` and `RETURNING` are Postgres-only and are rejected at this boundary.
 *
 * @example
 * ```ts
 * const creds = config.resolveCredentials("mysql");
 * if (!creds) throw new Error("MySQL env is incomplete");
 * const mysql = createMysqlAdapter(creds);
 * await mysql.connect();
 * const result = await mysql.query("SELECT id FROM users WHERE id = $1", [1]);
 * await mysql.end();
 * ```
 */
export class MysqlSql {
    private pool: Pool | null = null;
    private connecting: Promise<Pool> | null = null;
    private readonly credentials: DatabaseCredentials;
    private readonly options: AdapterOptions;
    private readonly diagnostics: DiagnosticEmitter;

    constructor(credentials: DatabaseCredentials, options: AdapterOptions = {}) {
        this.credentials = requireMysqlCredentials(credentials);
        this.options = options;
        this.diagnostics = createDiagnosticEmitter({
            vendor: "mysql",
            onDiagnostic: options.onDiagnostic,
            debug: options.debug,
        });
    }

    static fromCredentials(credentials: DatabaseCredentials, options: AdapterOptions = {}): MysqlSql {
        return new MysqlSql(credentials, options);
    }

    get connected(): boolean {
        return this.pool !== null;
    }

    /**
     * Create the connection pool and check out one connection so failures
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
                        "MySQL connection pool ready",
                        { durationMs: Date.now() - startedAt },
                    );
                    return pool;
                })
                .catch((error: unknown) => {
                    this.diagnostics.emit(
                        "error",
                        "NECTARINE_CONNECT_FAILED",
                        "connect",
                        "MySQL connection pool failed",
                        { errorName: error instanceof Error ? error.name : typeof error },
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
        const pool = createPool({
            user: this.credentials.user,
            password: this.credentials.password,
            host: this.credentials.host,
            port: this.credentials.port,
            database: this.credentials.database,
            ...(poolOptions.max === undefined ? {} : { connectionLimit: poolOptions.max }),
            ...(poolOptions.idleTimeoutMs === undefined ? {} : { idleTimeout: poolOptions.idleTimeoutMs }),
            ...(poolOptions.connectionTimeoutMs === undefined
                ? {}
                : { connectTimeout: poolOptions.connectionTimeoutMs }),
        });

        try {
            const connection = await pool.getConnection();
            connection.release();
        } catch (error) {
            await pool.end().catch(() => undefined);
            throw error;
        }

        this.pool = pool;
        return pool;
    }

    /**
     * Run parameterized SQL against the connected pool.
     *
     * Compiler `$1` / `$N::jsonb` binds are rewritten to MySQL `?` here.
     * Existing `?` SQL is executed as given.
     */
    async query<T extends QueryResult = RowDataPacket[]>(
        sql: string,
        params: readonly unknown[] = [],
    ): Promise<MysqlQueryResult<T>> {
        if (!this.pool) {
            throw new NectarineError(
                "NECTARINE_NOT_CONNECTED",
                "MySQL adapter is not connected. Call connect() before query()",
            );
        }
        if (typeof sql !== "string" || !sql.trim()) {
            throw new NectarineError(
                "NECTARINE_QUERY_INVALID",
                "MySQL adapter query() requires a SQL string",
            );
        }

        const rewritten = rewriteMysqlPlaceholders(sql, params);
        try {
            const [rows, fields] = await this.pool.execute<T>(
                rewritten.sql,
                rewritten.params as (string | number | bigint | boolean | Date | Buffer | null)[],
            );
            return { rows, fields };
        } catch (error) {
            this.diagnostics.emit(
                "error",
                "NECTARINE_QUERY_FAILED",
                "query",
                "MySQL query failed",
                { bindCount: params.length, errorName: error instanceof Error ? error.name : typeof error },
            );
            throw new NectarineError(
                "NECTARINE_QUERY_FAILED",
                error instanceof Error ? error.message : "MySQL query failed",
                { cause: error },
            );
        }
    }

    /** Driver-independent lifecycle: connect and discard the driver handle. */
    async open(): Promise<void> {
        await this.connect();
    }

    /** Point-in-time adapter state. Issues no query of its own. */
    inspect(): DatabaseDiagnostics {
        return { vendor: "mysql", connected: this.pool !== null };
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
            "MySQL connection pool closed",
            { reason: "requested" },
        );
    }

    async end(): Promise<void> {
        return this.disconnect();
    }
}

export function createMysqlAdapter(
    credentials: DatabaseCredentials,
    options: AdapterOptions = {},
): MysqlSql {
    return MysqlSql.fromCredentials(credentials, options);
}

/**
 * Unified connection factory for MySQL. Lives on the adapter subpath, never on
 * the package root: the root entry must not load a driver.
 */
export function createMysqlConnection(options: NectarineConnectionOptions): MysqlSql {
    return createMysqlAdapter(options.credentials, {
        onDiagnostic: options.onDiagnostic,
        debug: options.debug,
        pool: options.pool,
    });
}

/**
 * Build a MySQL adapter from a loaded config when the active vendor is
 * mysql and env values resolve. Returns `null` when the vendor is not
 * mysql or credentials are incomplete (same as `resolveCredentials()`).
 */
export function createMysqlAdapterFromConfig(
    config: NectarineConfig,
    vendor?: DatabaseVendor,
): MysqlSql | null {
    if (config.getVendor(vendor) !== "mysql") {
        return null;
    }

    const credentials = config.resolveCredentials("mysql");
    if (!credentials) {
        return null;
    }

    return createMysqlAdapter(credentials);
}

export function requireMysqlCredentials(
    credentials: Partial<DatabaseCredentials> | null | undefined,
): DatabaseCredentials {
    if (!credentials) {
        throw new NectarineError(
            "NECTARINE_CREDENTIALS_INCOMPLETE",
            "MySQL adapter requires DatabaseCredentials",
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
            "MySQL adapter requires complete credentials: user, password, host, port, and database",
        );
    }

    if (!Number.isFinite(port)) {
        throw new NectarineError(
            "NECTARINE_CONFIG_INVALID",
            `MySQL adapter port must be a finite number, got ${JSON.stringify(credentials.port)}`,
        );
    }

    return { user, password, host, port, database };
}
