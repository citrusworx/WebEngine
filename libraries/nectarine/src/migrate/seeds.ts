import { compileSeedInsert } from "../compiler/seeds.js";
import { isRecord } from "../compiler/errors.js";
import { NectarineError } from "../contracts/errors.js";
import type {
    ApplySeedsOptions,
    SeedCounts,
    SeedDocument,
    SeedRecordHandler,
    SeedRunEntry,
} from "../contracts/seeds.js";
import type { MigrationQuery } from "./runner.js";

/** A seed run that failed, carrying the entries that survived before the failure. */
export class SeedRunError extends NectarineError {
    readonly entries: readonly SeedRunEntry[];

    constructor(message: string, options: { entries: readonly SeedRunEntry[]; cause?: unknown }) {
        super("NECTARINE_SEED_FAILED", message, {
            cause: options.cause,
            details: { processed: options.entries.map((entry) => entry.name) },
        });
        this.name = "SeedRunError";
        this.entries = options.entries;
    }
}

function affectedRows(result: unknown): number {
    if (isRecord(result)) {
        if (typeof result.rowCount === "number") return result.rowCount;
        if (typeof result.affectedRows === "number") return result.affectedRows;
    }
    throw new NectarineError(
        "NECTARINE_SEED_FAILED",
        "Seed executor did not report rowCount or affectedRows",
    );
}

function validateDocument(seed: SeedDocument, seen: Set<string>): void {
    if (typeof seed.name !== "string" || seed.name.trim() === "") {
        throw new NectarineError("NECTARINE_CONFIG_INVALID", "Seed document requires a name");
    }
    if (seen.has(seed.name)) {
        throw new NectarineError(
            "NECTARINE_CONFIG_INVALID",
            `Duplicate seed document name: ${seed.name}`,
        );
    }
    seen.add(seed.name);
    if (seed.columns.length === 0) {
        throw new NectarineError(
            "NECTARINE_CONFIG_INVALID",
            `Seed "${seed.name}" requires at least one column`,
        );
    }
}

/**
 * Every record must carry exactly the declared columns: a missing key would
 * silently bind undefined, and an extra key is almost always a typo.
 */
function validateRecord(seed: SeedDocument, record: Readonly<Record<string, unknown>>, index: number): void {
    if (!isRecord(record)) {
        throw new NectarineError(
            "NECTARINE_CONFIG_INVALID",
            `Seed "${seed.name}" record ${index} is not an object`,
        );
    }
    const keys = Object.keys(record);
    for (const column of seed.columns) {
        if (!Object.prototype.hasOwnProperty.call(record, column)) {
            throw new NectarineError(
                "NECTARINE_CONFIG_INVALID",
                `Seed "${seed.name}" record ${index} is missing column "${column}"`,
            );
        }
    }
    for (const key of keys) {
        if (!seed.columns.includes(key)) {
            throw new NectarineError(
                "NECTARINE_CONFIG_INVALID",
                `Seed "${seed.name}" record ${index} has undeclared column "${key}"`,
            );
        }
    }
}

async function runDocument(
    query: MigrationQuery,
    seed: SeedDocument,
    vendor: string,
    handler: SeedRecordHandler | undefined,
): Promise<SeedCounts> {
    const counts: SeedCounts = { inserted: 0, updated: 0, skipped: 0 };
    if (handler !== undefined) {
        for (const [index, record] of seed.records.entries()) {
            validateRecord(seed, record, index);
            const reported = await handler(record, { seed: seed.name, index });
            counts.inserted += reported.inserted ?? 0;
            counts.updated += reported.updated ?? 0;
            counts.skipped += reported.skipped ?? 0;
        }
        return counts;
    }

    if (seed.records.length === 0) {
        return counts;
    }
    for (const [index, record] of seed.records.entries()) {
        validateRecord(seed, record, index);
    }

    const sql = compileSeedInsert({
        table: seed.table,
        columns: seed.columns,
        rowCount: seed.records.length,
        vendor,
        conflict: seed.conflict,
    });
    const binds = seed.records.flatMap((record) => seed.columns.map((column) => record[column]));
    const inserted = affectedRows(await query(sql, binds));
    counts.inserted = inserted;
    if ((seed.conflict ?? "none") === "skip") {
        counts.skipped = Math.max(0, seed.records.length - inserted);
    }
    return counts;
}

function notify(callback: (() => void) | undefined): void {
    if (callback === undefined) return;
    try {
        callback();
    } catch (error) {
        const name = error instanceof Error ? error.name : typeof error;
        console.error(`Nectarine seed callback failed: ${name}`);
    }
}

/**
 * Apply seed documents.
 *
 * `atomic: "all"` wraps every document in one managed transaction;
 * `"document"` uses one per document; `"none"` autocommits and reports partial
 * state through {@link SeedRunError}. A level the host cannot honour is an
 * error, never a silent downgrade.
 */
export async function applySeeds(options: ApplySeedsOptions): Promise<SeedRunEntry[]> {
    const execute = options.execute;
    if (!execute || typeof execute.query !== "function") {
        throw new NectarineError("NECTARINE_CONFIG_INVALID", "applySeeds requires execute.query");
    }

    const vendor = options.vendor ?? "postgres";
    if (vendor === "mongodb") {
        throw new NectarineError(
            "NECTARINE_RUNTIME_UNSUPPORTED",
            "Seeds are SQL-only until the recovered MongoDB executor lands (C-recovery, A7)",
        );
    }

    const atomic = options.atomic ?? "all";
    if (atomic !== "all" && atomic !== "document" && atomic !== "none") {
        throw new NectarineError(
            "NECTARINE_CONFIG_INVALID",
            `Unsupported seed atomicity: ${String(atomic)}`,
        );
    }
    if (atomic !== "none" && options.transaction === undefined) {
        throw new NectarineError(
            "NECTARINE_SEED_ATOMICITY_UNSUPPORTED",
            `atomic: "${atomic}" requires a managed transaction`,
            { details: { vendor, requested: atomic, supported: ["none"] } },
        );
    }

    const seen = new Set<string>();
    for (const seed of options.seeds) {
        validateDocument(seed, seen);
    }

    const entries: SeedRunEntry[] = [];
    let failing: SeedDocument | undefined;

    const runOne = async (query: MigrationQuery, seed: SeedDocument): Promise<SeedRunEntry> => {
        failing = seed;
        const counts = await runDocument(query, seed, vendor, options.handlers?.[seed.name]);
        return { name: seed.name, ...counts };
    };

    try {
        if (atomic === "none") {
            for (const seed of options.seeds) {
                notify(() => options.onSeedStart?.({ seed }));
                entries.push(await runOne(execute.query, seed));
            }
        } else if (atomic === "document") {
            for (const seed of options.seeds) {
                notify(() => options.onSeedStart?.({ seed }));
                const transaction = options.transaction!;
                entries.push(await transaction((query) => runOne(query, seed)));
            }
        } else {
            for (const seed of options.seeds) {
                notify(() => options.onSeedStart?.({ seed }));
            }
            const transaction = options.transaction!;
            const all = await transaction(async (query) => {
                const out: SeedRunEntry[] = [];
                for (const seed of options.seeds) {
                    out.push(await runOne(query, seed));
                }
                return out;
            });
            entries.push(...all);
        }
    } catch (error) {
        if (failing !== undefined) {
            notify(() => options.onSeedFailed?.({ seed: failing!, error }));
        }
        throw new SeedRunError(
            `Seed run failed${failing === undefined ? "" : ` at "${failing.name}"`}`,
            { entries, cause: error },
        );
    }

    for (const entry of entries) {
        const wrote = entry.inserted + entry.updated > 0;
        if (wrote) {
            notify(() => options.onSeedApplied?.(entry));
        } else {
            notify(() => options.onSeedSkipped?.(entry));
        }
    }

    return entries;
}
