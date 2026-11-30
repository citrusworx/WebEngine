import type { GrapeConfig } from "./schema.js";
export declare const DEFAULT_DO_TOKEN_ENV = "DO_TOKEN";
export interface ResolvedDoToken {
    /** Environment variable the caller asked Grapevine to read. */
    env: string;
    /** Whether a non-empty token was found. */
    set: boolean;
}
/**
 * Resolve the DigitalOcean token named by `credentials.env` and normalize it to
 * `DO_TOKEN`, which every provider helper reads. This is the single boundary for
 * apply, live inventory, status, and destroy; callers should not read
 * `process.env.DO_TOKEN` directly for a config-selected token.
 */
export declare function resolveDoToken(credentials?: GrapeConfig["credentials"]): string;
/** Non-throwing form used by status/help paths that still render a config. */
export declare function tryResolveDoToken(credentials?: GrapeConfig["credentials"]): ResolvedDoToken;
