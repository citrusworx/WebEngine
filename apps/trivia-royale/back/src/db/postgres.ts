import { createPgAdapterFromConfig, type PgSql } from "@citrusworx/nectarine/adapters/pg";
import type { NectarineConfig } from "@citrusworx/nectarine/config";

/** Connect the pg pool from the YAML-declared env keys. */
export async function connectPlaytestDatabase(nectarine: NectarineConfig): Promise<PgSql> {
  const adapter = createPgAdapterFromConfig(nectarine);
  if (!adapter) {
    const status = nectarine.credentialStatus();
    throw new Error(
      `Postgres env is incomplete. Missing: ${status.missing.join(", ")}. ` +
      "Set the names declared in nectarine.config.yaml."
    );
  }

  await adapter.connect();
  return adapter;
}
