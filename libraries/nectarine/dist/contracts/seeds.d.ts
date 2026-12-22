import type { DdlVendor } from "../compiler/ddl.js";
import type { MigrationExecutor, MigrationQuery } from "../migrate/runner.js";
/** Guarantee level for a seed run. Unsupported levels are errors, never downgrades. */
export type SeedAtomicity = "all" | "document" | "none";
/** `skip` maps to Postgres ON CONFLICT DO NOTHING; it is refused on MySQL. */
export type SeedConflict = "none" | "skip";
export type SeedCounts = {
    inserted: number;
    updated: number;
    skipped: number;
};
/**
 * One table's records.
 *
 * Columns are explicit and ordered; every record must carry exactly those keys.
 * Positional order is never inferred from object key order.
 */
export type SeedDocument = {
    name: string;
    table: string;
    columns: readonly string[];
    records: readonly Readonly<Record<string, unknown>>[];
    conflict?: SeedConflict;
};
export type SeedRunEntry = SeedCounts & {
    name: string;
};
export type SeedContext = {
    seed: string;
    index: number;
};
/** Replaces SQL for one document; returns the counts the handler can prove. */
export type SeedRecordHandler = (record: Readonly<Record<string, unknown>>, context: SeedContext) => Promise<Partial<SeedCounts>>;
/**
 * A managed transaction: begins, commits and rolls back around `work`.
 *
 * `execute.withTransaction` is deliberately not this: it pins a client without
 * issuing BEGIN/COMMIT (N09).
 */
export type SeedTransaction = <T>(work: (query: MigrationQuery) => Promise<T>) => Promise<T>;
export type ApplySeedsOptions = {
    execute: MigrationExecutor;
    transaction?: SeedTransaction;
    vendor?: DdlVendor | string;
    seeds: readonly SeedDocument[];
    /** Default "all" on SQL vendors; "all"/"document" require `transaction`. */
    atomic?: SeedAtomicity;
    handlers?: Readonly<Record<string, SeedRecordHandler>>;
    /** Fired before a document is attempted. A throwing callback is isolated. */
    onSeedStart?: (event: {
        seed: SeedDocument;
    }) => void;
    /** Fired after the whole run succeeds, once per document. */
    onSeedApplied?: (entry: SeedRunEntry) => void;
    /** Fired after the whole run succeeds for a document that inserted nothing. */
    onSeedSkipped?: (entry: SeedRunEntry) => void;
    /** Fired for the document that failed; the run then throws. */
    onSeedFailed?: (event: {
        seed: SeedDocument;
        error: unknown;
    }) => void;
};
