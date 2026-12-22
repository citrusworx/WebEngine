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
export declare function compileSeedInsert(options: CompileSeedInsertOptions): string;
