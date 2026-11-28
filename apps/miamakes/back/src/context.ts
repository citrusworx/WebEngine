import type { DatabaseCredentials, NectarineConfig } from "@citrusworx/nectarine/config";
import { createMediaStore } from "./media/index.js";
import { seedStoreIfEmpty } from "./seed.js";
import { createStore } from "./store/index.js";
import type { AppLocals } from "./types/context.js";

function envFlag(name: string): boolean {
  const value = process.env[name]?.trim().toLowerCase();
  return value === "1" || value === "true" || value === "yes";
}

function processRequiresDatabase(): boolean {
  if (envFlag("ALLOW_SEED_FALLBACK")) {
    return false;
  }

  return process.env.NODE_ENV === "production" || envFlag("REQUIRE_DATABASE");
}

/**
 * Complete PG_* → credentials.
 * Partial PG_* → throw.
 * Empty PG_* in production / REQUIRE_DATABASE → throw.
 * Empty PG_* locally → null, and the API runs an in-process store.
 */
export function resolveBootCredentials(config: NectarineConfig): DatabaseCredentials | null {
  const status = config.credentialStatus();
  if (status.credentials) {
    return status.credentials;
  }

  const keyNames = Object.values(status.keys).join(", ");
  const missing = status.missing.join(", ") || keyNames;

  if (status.present.length > 0) {
    throw new Error(
      `Nectarine ${status.vendor} env is incomplete (partially set). Present: ${status.present.join(", ")}. Missing: ${missing}. Set all of ${keyNames}, or unset them all to use the in-process store.`,
    );
  }

  if (processRequiresDatabase() || !config.seedFallback) {
    const nodeEnv = process.env.NODE_ENV ?? "(unset)";
    throw new Error(
      `Nectarine ${status.vendor} env is incomplete and this process requires a database (NODE_ENV=${nodeEnv}, fallback.seed=${config.seedFallback}). Missing: ${missing}. Set ${keyNames}. For local development, omit those vars and run with NODE_ENV unset or ALLOW_SEED_FALLBACK=1.`,
    );
  }

  console.warn(
    `Nectarine ${status.vendor} env is incomplete; using the in-process store. Missing: ${missing}. Not for production.`,
  );
  return null;
}

/** The demo account is development-only unless SEED_DEMO=1 is explicit. */
function demoSeedAllowed(): boolean {
  return process.env.NODE_ENV !== "production" || envFlag("SEED_DEMO");
}

/**
 * Production must set an invite code; registration is invite-only. In
 * development an unset code leaves registration open for testing.
 */
function resolveInviteCode(): string | null {
  const code = process.env.INVITE_CODE?.trim();
  if (process.env.NODE_ENV === "production" && !code) {
    throw new Error(
      "INVITE_CODE is required in production. Set it to the code you will share, or run with NODE_ENV unset for local open registration.",
    );
  }
  return code || null;
}

export async function createAppContext(nectarine: NectarineConfig): Promise<AppLocals> {
  const creds = resolveBootCredentials(nectarine);
  const inviteCode = resolveInviteCode();
  const store = createStore(creds);
  const media = createMediaStore();

  try {
    await store.connect();
    await store.migrate();
    await seedStoreIfEmpty(store, { allowDemo: demoSeedAllowed() });
    return { store, media, nectarine, inviteCode };
  } catch (error) {
    await store.close();
    throw error;
  }
}
