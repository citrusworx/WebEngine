import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadNectarineConfig } from "@citrusworx/nectarine/config";
import { Seltzer } from "@citrusworx/seltzer";
import type { PgSql } from "@citrusworx/nectarine/adapters/pg";
import { connectPlaytestDatabase } from "./db/postgres.js";
import { loadBackEnv } from "./env.js";
import { createPlaytestRoutes } from "./routes.js";

const here = path.dirname(fileURLToPath(import.meta.url));
loadBackEnv();

const port = Number(process.env.PLAYTEST_API_PORT ?? 3002);
const corsOrigin = process.env.CORS_ORIGIN?.trim();
const adminToken = process.env.PLAYTEST_ADMIN_TOKEN?.trim();
const allowQueryToken = process.env.PLAYTEST_ALLOW_QUERY_TOKEN === "1";
const allowLocalReads = process.env.NODE_ENV !== "production";
const configPath =
  process.env.NECTARINE_CONFIG?.trim() ||
  path.resolve(here, "../nectarine.config.yaml");

const nectarine = loadNectarineConfig(configPath);

let adapter: PgSql;
try {
  adapter = await connectPlaytestDatabase(nectarine);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Trivia! Royale waitlist API boot failed: ${message}`);
  process.exit(1);
}

const app = Seltzer.init({ bodyLimit: 8 * 1024 });

for (const route of createPlaytestRoutes(nectarine, adapter, {
  adminToken,
  allowQueryToken,
  allowLocalReads
})) {
  app.route(route);
}

const server = app.listen(port, {
  host: "0.0.0.0",
  ...(corsOrigin
    ? {
        cors: {
          origin: corsOrigin,
          methods: ["POST", "OPTIONS"],
          headers: ["Content-Type"]
        }
      }
    : {}),
  onListening: (listeningPort) => {
    console.log(`Trivia! Royale waitlist API listening on http://localhost:${listeningPort}`);
    console.log(
      `Playtest waitlist reads: ${
        adminToken
          ? `admin token required${allowLocalReads ? " (local reads enabled)" : ""}${allowQueryToken ? " (query token enabled)" : ""}`
          : "disabled (PLAYTEST_ADMIN_TOKEN is unset)"
      }`
    );
  }
});

function shutdown(signal: string) {
  console.log(`${signal}: shutting down Trivia! Royale waitlist API`);
  server.close(() => {
    void adapter.disconnect().finally(() => {
      process.exit(0);
    });
  });

  setTimeout(() => {
    console.error("Shutdown timed out; exiting");
    process.exit(1);
  }, 10_000).unref();
}

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));
