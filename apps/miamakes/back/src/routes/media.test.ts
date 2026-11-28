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

async function listen(nectarine: NectarineConfig) {
  const locals: AppLocals = {
    store: createMemoryStore(),
    media: createMemoryMediaStore(),
    nectarine,
    inviteCode: null,
  };
  const app = Seltzer.init();
  for (const route of createRoutes(nectarine)) {
    app.route(route);
  }

  const server = app.listen(0, {
    locals,
    bodyLimit: 12 * 1024 * 1024,
    onListening: () => undefined,
  });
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

async function request(url: string, init?: RequestInit) {
  const response = await fetch(url, init);
  const text = await response.text();
  return {
    status: response.status,
    json: text ? (JSON.parse(text) as Record<string, unknown>) : undefined,
    headers: response.headers,
  };
}

function cookieOf(result: { headers: Headers }): string {
  return (result.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
}

async function register(base: string) {
  const result = await request(`${base}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "mia@example.com",
      display_name: "Mia",
      password: "a-long-enough-password",
    }),
  });
  return cookieOf(result);
}

const png = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

describe("media routes", () => {
  it("uploads an image for a signed-in account and serves it back", async () => {
    const base = await listen(loadNectarineConfig(configPath));
    const cookie = await register(base);

    const upload = await request(`${base}/api/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ data: png.toString("base64") }),
    });

    expect(upload.status).toBe(201);
    expect(upload.json).toMatchObject({ contentType: "image/png", bytes: png.length });
    const url = upload.json?.url;
    expect(typeof url).toBe("string");

    const image = await fetch(`${base}${url as string}`);
    expect(image.status).toBe(200);
    expect(image.headers.get("content-type")).toBe("image/png");
    expect(Buffer.from(await image.arrayBuffer()).equals(png)).toBe(true);
    expect(image.headers.get("cache-control")).toContain("immutable");
  });

  it("requires a session to upload", async () => {
    const base = await listen(loadNectarineConfig(configPath));

    const upload = await request(`${base}/api/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: png.toString("base64") }),
    });

    expect(upload.status).toBe(401);
  });

  it("rejects malformed base64 and non-images", async () => {
    const base = await listen(loadNectarineConfig(configPath));
    const cookie = await register(base);

    const malformed = await request(`${base}/api/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ data: "not base64!" }),
    });
    expect(malformed.status).toBe(400);

    const text = await request(`${base}/api/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ data: Buffer.from("hello").toString("base64") }),
    });
    expect(text.status).toBe(400);
    expect(text.json).toMatchObject({ error: expect.stringContaining("JPEG") });
  });

  it("returns 404 for an unknown media name", async () => {
    const base = await listen(loadNectarineConfig(configPath));
    const missing = await fetch(`${base}/media/00000000-0000-0000-0000-000000000000.jpg`);
    expect(missing.status).toBe(404);
  });
});
