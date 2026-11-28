import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadNectarineConfig, type NectarineConfig } from "@citrusworx/nectarine/config";
import { Seltzer } from "@citrusworx/seltzer";
import { afterEach, describe, expect, it } from "vitest";
import { createMemoryMediaStore } from "../media/index.js";
import { createMemoryStore } from "../store/index.js";
import type { AppLocals } from "../types/context.js";
import { createRoutes } from "./index.js";

const configPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../nectarine.config.yaml",
);

const servers: http.Server[] = [];

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise<void>((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        }),
    ),
  );
});

async function listen(inviteCode: string | null) {
  const nectarine: NectarineConfig = loadNectarineConfig(configPath);
  const locals: AppLocals = {
    store: createMemoryStore(),
    media: createMemoryMediaStore(),
    nectarine,
    inviteCode,
  };
  const app = Seltzer.init();
  for (const route of createRoutes(nectarine)) {
    app.route(route);
  }

  const server = app.listen(0, { locals, onListening: () => undefined });
  servers.push(server);

  if (!server.listening) {
    await new Promise<void>((resolve, reject) => {
      server.once("listening", () => resolve());
      server.once("error", reject);
    });
  }

  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Expected TCP address");
  }
  return `http://127.0.0.1:${address.port}`;
}

async function register(base: string, invite?: string) {
  const response = await fetch(`${base}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "mia@example.com",
      display_name: "Mia",
      password: "a-long-enough-password",
      ...(invite === undefined ? {} : { invite_code: invite }),
    }),
  });
  const text = await response.text();
  return {
    status: response.status,
    json: text ? (JSON.parse(text) as Record<string, unknown>) : undefined,
  };
}

describe("invite registration", () => {
  it("rejects a missing or wrong code when one is configured", async () => {
    const base = await listen("family-table");

    expect((await register(base)).status).toBe(403);
    expect((await register(base, "wrong-code")).status).toBe(403);
    expect((await register(base, "family-table")).status).toBe(201);
  });

  it("allows registration without a code in development", async () => {
    const base = await listen(null);
    expect((await register(base)).status).toBe(201);
  });
});
