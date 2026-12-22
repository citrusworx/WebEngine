import { NectarineError } from "../contracts/errors.js";
import type { ApplySeedsOptions, SeedRunEntry } from "../contracts/seeds.js";
/** A seed run that failed, carrying the entries that survived before the failure. */
export declare class SeedRunError extends NectarineError {
    readonly entries: readonly SeedRunEntry[];
    constructor(message: string, options: {
        entries: readonly SeedRunEntry[];
        cause?: unknown;
    });
}
/**
 * Apply seed documents.
 *
 * `atomic: "all"` wraps every document in one managed transaction;
 * `"document"` uses one per document; `"none"` autocommits and reports partial
 * state through {@link SeedRunError}. A level the host cannot honour is an
 * error, never a silent downgrade.
 */
export declare function applySeeds(options: ApplySeedsOptions): Promise<SeedRunEntry[]>;
