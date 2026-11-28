import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadNectarineConfig } from "@citrusworx/nectarine/config";
import { Seltzer } from "@citrusworx/seltzer";
import { createAppContext } from "./context.js";
import { createRoutes } from "./routes/index.js";
import type { AppLocals } from "./types/context.js";

const port = Number(process.env.PORT ?? 3010);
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
  console.error(`MiaMakes boot failed: ${message}`);
  process.exit(1);
}

const app = Seltzer.init();

for (const route of createRoutes(nectarine)) {
  app.route(route);
}

const corsMethods = ["GET", "POST", "PUT", "DELETE", "OPTIONS"];
const corsHeaders = ["Content-Type", "Authorization", "X-Client"];
const corsOptions = {
  methods: corsMethods,
  headers: corsHeaders,
  credentials: true,
};

// Cookie sessions need an explicit origin plus credentials. In production
// without CORS_ORIGIN the web app is expected to be served same-origin, so no
// CORS headers are sent at all.
const cors = corsOrigin
  ? { ...corsOptions, origin: corsOrigin }
  : process.env.NODE_ENV === "production"
    ? undefined
    : { ...corsOptions, origin: "http://localhost:5174" };

const server = app.listen(port, {
  // Seltzer defaults to 127.0.0.1. This process is the public API.
  host: "0.0.0.0",
  locals,
  cors,
  // Photos arrive as base64 JSON; 12 MB covers a 5 MB image after encoding.
  bodyLimit: 12 * 1024 * 1024,
  onListening: (listeningPort) => {
    const storeStatus =
      locals.store.kind === "postgres"
        ? `Nectarine Postgres → ${nectarine.getEnvKeys().database}`
        : "in-process store (no PG_* set)";

    console.log(`MiaMakes API listening on http://localhost:${listeningPort}`);
    console.log(`Seltzer + Nectarine ${nectarine.version} (${nectarine.resources.size} resources)`);
    console.log(`Store → ${storeStatus}`);
  },
});

function shutdown(signal: string) {
  console.log(`${signal}: shutting down MiaMakes API`);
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
