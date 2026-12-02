import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadNectarineConfig } from "@citrusworx/nectarine/config";
import { resolveBootCredentials } from "./context.js";
import { createStore } from "./store/index.js";

const configPath =
  process.env.NECTARINE_CONFIG?.trim() ||
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../nectarine.config.yaml");

const nectarine = loadNectarineConfig(configPath);
const credentials = resolveBootCredentials(nectarine);

if (!credentials) {
  console.error("Refusing to migrate without Postgres. Set PG_USER, PG_PASS, PG_HOST, PG_PORT, and PG_DB.");
  process.exit(1);
}

const store = createStore(credentials);

try {
  await store.connect();
  const result = await store.migrate();
  console.log(
    `Sig.js site migrations applied. Ledger versions: ${result.applied.join(", ") || "(none pending)"}`
  );
} catch (error) {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  console.error(`Sig.js site migrate failed: ${message}`);
  process.exitCode = 1;
} finally {
  await store.close();
}
