import path from "node:path";
import { fileURLToPath } from "node:url";
import { createPgAdapterFromConfig } from "@citrusworx/nectarine/adapters/pg";
import { loadNectarineConfig } from "@citrusworx/nectarine/config";
import { applyMigrations } from "@citrusworx/nectarine/migrate";
import { loadBackEnv } from "./env.js";

const here = path.dirname(fileURLToPath(import.meta.url));
loadBackEnv();

const configPath =
  process.env.NECTARINE_CONFIG?.trim() ||
  path.resolve(here, "../nectarine.config.yaml");

const nectarine = loadNectarineConfig(configPath);
const adapter = createPgAdapterFromConfig(nectarine);

if (!adapter) {
  const status = nectarine.credentialStatus();
  console.error(
    `Refusing to migrate without Postgres. Missing: ${status.missing.join(", ")}.`
  );
  process.exit(1);
}

try {
  await adapter.connect();
  const result = await applyMigrations({
    execute: adapter,
    vendor: "postgres",
    schemas: [nectarine.getResource("playtestSignup").schema]
  });

  console.log(
    `Playtest migrations complete. applied=${result.applied.length} skipped=${result.skipped.length}`
  );
} catch (error) {
  console.error(
    "Playtest migration failed:",
    error instanceof Error ? error.message : String(error)
  );
  process.exitCode = 1;
} finally {
  await adapter.disconnect();
}
