import type { DatabaseCredentials, NectarineConfig } from "@citrusworx/nectarine/config";
import type { RequestContext } from "@citrusworx/seltzer";
import { seedExamples } from "./data/seed-examples.js";
import { createStore, type StoreHandle } from "./store/index.js";

export type AppLocals = {
  store: StoreHandle;
  nectarine: NectarineConfig;
};

export type AppContext = RequestContext<AppLocals>;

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

export function resolveBootCredentials(config: NectarineConfig): DatabaseCredentials | null {
  const status = config.credentialStatus();
  if (status.credentials) {
    return status.credentials;
  }

  const keyNames = Object.values(status.keys).join(", ");
  const missing = status.missing.join(", ") || keyNames;

  if (status.present.length > 0) {
    throw new Error(
      `Nectarine ${status.vendor} env is incomplete (partially set). Present: ${status.present.join(", ")}. Missing: ${missing}. Set all of ${keyNames}, or unset them all to use the in-process store.`
    );
  }

  if (processRequiresDatabase() || !config.seedFallback) {
    const nodeEnv = process.env.NODE_ENV ?? "(unset)";
    throw new Error(
      `Nectarine ${status.vendor} env is incomplete and this process requires a database (NODE_ENV=${nodeEnv}, fallback.seed=${config.seedFallback}). Missing: ${missing}. Set ${keyNames}. For local development, omit those vars and run with NODE_ENV unset or ALLOW_SEED_FALLBACK=1.`
    );
  }

  console.warn(
    `Nectarine ${status.vendor} env is incomplete; using the in-process store. Missing: ${missing}. Not for production.`
  );
  return null;
}

export async function createAppContext(nectarine: NectarineConfig): Promise<AppLocals> {
  const credentials = resolveBootCredentials(nectarine);
  const store = createStore(credentials);

  try {
    await store.connect();
    await store.migrate();
    await store.examples.seed(seedExamples);
    return { store, nectarine };
  } catch (error) {
    await store.close();
    throw error;
  }
}
