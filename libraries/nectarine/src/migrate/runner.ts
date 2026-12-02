/**
 * Apply schema bootstrap + versioned migrations through an adapter `query()`.
 *
 * Order (greenfield and existing volumes):
 * 1. Ledger table (`nectarine_schema_migrations`)
 * 2. `CREATE TABLE IF NOT EXISTS` from current `*Schema.yml`
 * 3. Pending versioned migrations (rename / drop / type change) with skip-if-already-there
 * 4. Additive `ADD COLUMN IF NOT EXISTS` (Postgres) for genuinely new columns
 * 5. `CREATE INDEX` from current schema (after rename, so existing volumes do
 *    not index a column that still has the old name)
 *
 * Postgres runs pending operations and the ledger insert in one transaction
 * when the executor supplies a pinned connection. MySQL DDL implicit-commits
 * and missing ledger entries are retried through the operation guards.
 *
 * Not Flyway: no down migrations, no raw SQL scripts, no silent schema-diff.
 */

import {
    compileSchemasPlan,
    schemaPlanStatements,
    type DdlVendor,
} from "../compiler/ddl.js";
import {
    compileMigrations,
    MigrationCompileError,
    type CompiledMigration,
    type CompiledMigrationOp,
} from "../compiler/migration.js";
import { isRecord } from "../compiler/errors.js";
import {
    columnExistsSql,
    ledgerCreateTableSql,
    ledgerInsertSql,
    ledgerListSql,
} from "./ledger.js";

export class MigrationRunError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "MigrationRunError";
    }
}

export type MigrationQuery = (
    sql: string,
    params?: readonly unknown[],
) => Promise<unknown>;

export type MigrationExecutor = {
    query: MigrationQuery;
    /**
     * Run `work` on one connection. Required for real Postgres atomicity when
     * `query()` is a pool (`pg.Pool.query` would otherwise BEGIN on one client
     * and ALTER on another). The Postgres adapter implements this.
     */
    withTransaction?: <T>(work: (query: MigrationQuery) => Promise<T>) => Promise<T>;
};

export type ProtectedColumn = {
    table: string;
    column: string;
};

export type ApplyMigrationsOptions = {
    execute: MigrationExecutor;
    vendor?: DdlVendor | string;
    /** Current `*Schema.yml` documents (parsed objects or paths). */
    schemas?: unknown[];
    /** Versioned migration documents (parsed objects, paths, or directory-loaded). */
    migrations?: unknown[];
    /**
     * Catalog / schema used for information_schema lookups.
     * Postgres default `public`. MySQL callers should pass the database name.
     */
    tableSchema?: string;
    /** Columns the runner will refuse to rename, drop, or retype. */
    protectedColumns?: readonly ProtectedColumn[];
};

export type MigrationRunResult = {
    applied: string[];
    skipped: string[];
};

function resultRows(result: unknown): Record<string, unknown>[] {
    if (!isRecord(result) || !("rows" in result)) {
        return [];
    }
    const rows = result.rows;
    if (!Array.isArray(rows)) {
        return [];
    }
    return rows.filter(isRecord);
}

function rowField(row: Record<string, unknown>, name: string): unknown {
    if (row[name] !== undefined) {
        return row[name];
    }
    const match = Object.keys(row).find((key) => key.toLowerCase() === name.toLowerCase());
    return match === undefined ? undefined : row[match];
}

async function columnExists(
    execute: { query: MigrationQuery },
    tableSchema: string,
    table: string,
    column: string,
): Promise<boolean> {
    const result = await execute.query(columnExistsSql, [tableSchema, table, column]);
    return resultRows(result).length > 0;
}

function isProtected(
    protectedColumns: readonly ProtectedColumn[],
    table: string,
    column: string,
): boolean {
    return protectedColumns.some((entry) => entry.table === table && entry.column === column);
}

function protectedTarget(op: CompiledMigrationOp): { table: string; column: string } {
    switch (op.kind) {
        case "renameColumn":
            return { table: op.table, column: op.from };
        case "dropColumn":
            return { table: op.table, column: op.column };
        case "changeType":
            return { table: op.table, column: op.column };
    }
}

/**
 * Wrap one migration’s ops + ledger insert.
 *
 * Postgres: real transactional DDL when `execute.withTransaction` pins a client.
 * MySQL: DDL implicit-commits, so execute each operation directly.
 */
async function runInTransaction<T>(
    execute: MigrationExecutor,
    vendor: string,
    work: (query: MigrationQuery) => Promise<T>,
): Promise<T> {
    if (vendor === "mysql") {
        return work((sql, params) => execute.query(sql, params));
    }
    const run = async (query: MigrationQuery): Promise<T> => {
        await query("BEGIN");
        try {
            const result = await work(query);
            await query("COMMIT");
            return result;
        } catch (error) {
            await query("ROLLBACK").catch(() => undefined);
            throw error;
        }
    };

    if (execute.withTransaction) {
        return execute.withTransaction(run);
    }
    return run((sql, params) => execute.query(sql, params));
}

async function applyOperation(
    query: MigrationQuery,
    tableSchema: string,
    op: CompiledMigrationOp,
    version: string,
): Promise<"ran" | "skipped"> {
    const execute = { query };
    switch (op.kind) {
        case "renameColumn": {
            const fromExists = await columnExists(execute, tableSchema, op.table, op.from);
            const toExists = await columnExists(execute, tableSchema, op.table, op.to);
            if (fromExists && !toExists) {
                await query(op.sql);
                return "ran";
            }
            if (!fromExists && toExists) {
                return "skipped";
            }
            if (fromExists && toExists) {
                throw new MigrationRunError(
                    `Migration ${version}: cannot rename ${op.table}.${op.from} to ${op.to}; both columns exist`,
                );
            }
            throw new MigrationRunError(
                `Migration ${version}: cannot rename ${op.table}.${op.from} to ${op.to}; neither column exists`,
            );
        }
        case "dropColumn": {
            const exists = await columnExists(execute, tableSchema, op.table, op.column);
            if (!exists) {
                return "skipped";
            }
            await query(op.sql);
            return "ran";
        }
        case "changeType": {
            const exists = await columnExists(execute, tableSchema, op.table, op.column);
            if (!exists) {
                throw new MigrationRunError(
                    `Migration ${version}: cannot change type of ${op.table}.${op.column}; column does not exist`,
                );
            }
            await query(op.sql);
            return "ran";
        }
    }
}

function assertUnprotected(
    migration: CompiledMigration,
    protectedColumns: readonly ProtectedColumn[],
): void {
    for (const op of migration.operations) {
        const target = protectedTarget(op);
        if (isProtected(protectedColumns, target.table, target.column)) {
            throw new MigrationRunError(
                `Migration ${migration.version}: ${op.kind} on ${target.table}.${target.column} is protected`,
            );
        }
        if (op.kind === "renameColumn" && isProtected(protectedColumns, op.table, op.to)) {
            throw new MigrationRunError(
                `Migration ${migration.version}: rename onto protected ${op.table}.${op.to} is not allowed`,
            );
        }
    }
}

/**
 * Apply pending compiled migrations, then record versions in the ledger.
 */
export async function applyMigrations(options: ApplyMigrationsOptions): Promise<MigrationRunResult> {
    const execute = options.execute;
    if (!execute || typeof execute.query !== "function") {
        throw new MigrationRunError("applyMigrations requires execute.query");
    }

    const vendor = options.vendor ?? "postgres";
    const tableSchema = options.tableSchema ?? "public";
    const protectedColumns = options.protectedColumns ?? [];
    const schemas = options.schemas ?? [];
    const compiled = compileMigrations(options.migrations ?? [], vendor);

    await execute.query(ledgerCreateTableSql(vendor));

    const plan = schemas.length > 0 ? compileSchemasPlan(schemas, vendor) : [];
    for (const sql of schemaPlanStatements(plan, "create")) {
        await execute.query(sql);
    }

    const listed = resultRows(await execute.query(ledgerListSql));
    const appliedByVersion = new Map<string, string>();
    for (const row of listed) {
        const version = rowField(row, "version");
        const checksum = rowField(row, "checksum");
        if (typeof version !== "string" || typeof checksum !== "string") {
            throw new MigrationRunError("nectarine_schema_migrations rows must include version and checksum");
        }
        appliedByVersion.set(version, checksum);
    }

    const applied: string[] = [];
    const skipped: string[] = [];

    for (const migration of compiled) {
        const recorded = appliedByVersion.get(migration.version);
        if (recorded !== undefined) {
            if (recorded !== migration.checksum) {
                throw new MigrationRunError(
                    `Migration ${migration.version} checksum mismatch; refuse to re-run an edited applied migration`,
                );
            }
            skipped.push(migration.version);
            continue;
        }

        assertUnprotected(migration, protectedColumns);

        await runInTransaction(execute, vendor, async (query) => {
            for (const op of migration.operations) {
                await applyOperation(query, tableSchema, op, migration.version);
            }
            await query(ledgerInsertSql, [migration.version, migration.checksum]);
        });
        applied.push(migration.version);
    }

    if (vendor === "postgres") {
        for (const sql of schemaPlanStatements(plan, "additive")) {
            await execute.query(sql);
        }
    }
    for (const sql of schemaPlanStatements(plan, "indexes")) {
        try {
            await execute.query(sql);
        } catch (error) {
            // MySQL CREATE INDEX lacks IF NOT EXISTS. An existing name is
            // retained, as on Postgres. Index definition changes need a migration.
            if (vendor !== "mysql" || !isRecord(error) || error.code !== "ER_DUP_KEYNAME") {
                throw error;
            }
        }
    }

    return { applied, skipped };
}

export { MigrationCompileError };
export type { CompiledMigration, CompiledMigrationOp };
