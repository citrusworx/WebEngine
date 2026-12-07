import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadNectarineConfig } from "@citrusworx/nectarine/config";
import { Seltzer } from "@citrusworx/seltzer";
import { createAppContext } from "./context.js";
import { createRoutes } from "./routes/index.js";
import type { AppLocals } from "./types/context.js";

const port = Number(process.env.PORT ?? 3011);
const corsOrigin = process.env.CORS_ORIGIN?.trim();

const configPath =
  process.env.NECTARINE_CONFIG?.trim() ||
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../nectarine.config.yaml");

const nectarine = loadNectarineConfig(configPath);

let locals: AppLocals;
try {
  locals = await createAppContext(nectarine);
} catch (error) {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  console.error(`Sig.js site API boot failed: ${message}`);
  process.exit(1);
}

const app = Seltzer.init();

for (const route of createRoutes(nectarine)) {
  app.route(route);
}

const corsMethods = ["GET", "OPTIONS"];
const corsHeaders = ["Content-Type"];

const cors = corsOrigin
  ? { origin: corsOrigin, methods: corsMethods, headers: corsHeaders }
  : process.env.NODE_ENV === "production"
    ? undefined
    : { origin: "http://localhost:5177", methods: corsMethods, headers: corsHeaders };

const server = app.listen(port, {
  // Seltzer defaults to 127.0.0.1. This process is the public API.
  host: "0.0.0.0",
  locals,
  cors,
  onListening: (listeningPort) => {
    const storeStatus =
      locals.store.kind === "postgres"
        ? `Nectarine Postgres -> ${nectarine.getEnvKeys().database}`
        : "in-process store (no PG_* set)";

    console.log(`Sig.js site API listening on http://localhost:${listeningPort}`);
    console.log(`Seltzer + Nectarine ${nectarine.version} (${nectarine.resources.size} resources)`);
    console.log(`Store -> ${storeStatus}`);
  }
});

function shutdown(signal: string) {
  console.log(`${signal}: shutting down the Sig.js site API`);
  server.close(() => {
    void locals.store.close().finally(() => {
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
