import { QueryCompileError } from "./errors.js";
import { isSqlIdentifier, quoteIdent } from "./identifiers.js";


export type CompileSeedInsertOptions = {
    table: string;
    /** Explicit order; identifiers are validated, never interpolated raw. */
    columns: readonly string[];
    rowCount: number;
    vendor?: "postgres" | "mysql" | string;
    /** `skip` emits Postgres ON CONFLICT DO NOTHING; refused on MySQL. */
    conflict?: "none" | "skip";
};

/**
 * Compile one multi-row INSERT for a seed document.
 *
 * The library builds this SQL so seeds never carry hand-written statements and
 * values stay bound. `conflict: "skip"` is Postgres-only: MySQL's INSERT IGNORE
 * would also hide truncation and constraint errors, so it is refused instead.
 */
export function compileSeedInsert(options: CompileSeedInsertOptions): string {
    const vendor = options.vendor ?? "postgres";
    if (vendor !== "postgres" && vendor !== "mysql") {
        throw new QueryCompileError(`Seed inserts support postgres and mysql, got ${vendor}`);
    }
    if (!isSqlIdentifier(options.table)) {
        throw new QueryCompileError(`Invalid seed table: ${JSON.stringify(options.table)}`);
    }
    if (options.columns.length === 0) {
        throw new QueryCompileError("Seed insert requires at least one column");
    }
    if (!Number.isInteger(options.rowCount) || options.rowCount < 1) {
        throw new QueryCompileError(`Seed insert requires a positive row count, got ${options.rowCount}`);
    }

    const seen = new Set<string>();
    for (const column of options.columns) {
        if (!isSqlIdentifier(column)) {
            throw new QueryCompileError(`Invalid seed column: ${JSON.stringify(column)}`);
        }
        if (seen.has(column)) {
            throw new QueryCompileError(`Duplicate seed column: ${column}`);
        }
        seen.add(column);
    }

    const conflict = options.conflict ?? "none";
    if (conflict === "skip" && vendor !== "postgres") {
        throw new QueryCompileError(
            "Seed conflict: skip is Postgres-only; MySQL INSERT IGNORE would hide real errors",
        );
    }
    if (conflict !== "none" && conflict !== "skip") {
        throw new QueryCompileError(`Unsupported seed conflict mode: ${String(conflict)}`);
    }

    let bind = 1;
    const rows: string[] = [];
    for (let row = 0; row < options.rowCount; row++) {
        const placeholders: string[] = [];
        for (let column = 0; column < options.columns.length; column++) {
            placeholders.push(`$${bind++}`);
        }
        rows.push(`(${placeholders.join(", ")})`);
    }

    const table = quoteIdent(options.table, vendor);
    const columns = options.columns.map((column) => quoteIdent(column, vendor)).join(", ");
    const suffix = conflict === "skip" ? " ON CONFLICT DO NOTHING" : "";
    return `INSERT INTO ${table} (${columns}) VALUES ${rows.join(", ")}${suffix}`;
}
