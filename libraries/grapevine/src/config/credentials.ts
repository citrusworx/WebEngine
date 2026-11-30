import { getDoToken } from "../providers/digitalocean/client.js";
import type { GrapeConfig } from "./schema.js";

export const DEFAULT_DO_TOKEN_ENV = "DO_TOKEN";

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
export function resolveDoToken(credentials?: GrapeConfig["credentials"]): string {
    const envName = credentials?.env ?? DEFAULT_DO_TOKEN_ENV;
    const token = getDoToken(envName);
    if (envName !== DEFAULT_DO_TOKEN_ENV) {
        process.env[DEFAULT_DO_TOKEN_ENV] = token;
    }
    return token;
}

/** Non-throwing form used by status/help paths that still render a config. */
export function tryResolveDoToken(credentials?: GrapeConfig["credentials"]): ResolvedDoToken {
    const env = credentials?.env ?? DEFAULT_DO_TOKEN_ENV;
    try {
        resolveDoToken(credentials);
        return { env, set: true };
    } catch {
        return { env, set: false };
    }
}
