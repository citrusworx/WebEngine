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

function loadConfig(): NectarineConfig {
  return loadNectarineConfig(configPath);
}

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

type Result = {
  status: number;
  json: unknown;
  headers: Headers;
};

async function request(url: string, init?: RequestInit): Promise<Result> {
  const response = await fetch(url, init);
  const text = await response.text();
  return {
    status: response.status,
    json: text ? (JSON.parse(text) as unknown) : undefined,
    headers: response.headers,
  };
}

function cookieOf(result: Result): string {
  const raw = result.headers.get("set-cookie") ?? "";
  return raw.split(";")[0] ?? "";
}

function json(method: string, url: string, body?: unknown, cookie?: string): Promise<Result> {
  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (cookie) {
    headers.Cookie = cookie;
  }
  return request(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const PASSWORD = "a-long-enough-password";

async function register(
  base: string,
  email: string,
  displayName: string,
  password = PASSWORD,
): Promise<Result & { cookie: string }> {
  const result = await json("POST", `${base}/api/auth/register`, {
    email,
    display_name: displayName,
    password,
  });
  return { ...result, cookie: cookieOf(result) };
}

describe("accounts", () => {
  it("requires a session for recipe reads and issues one on register and login", async () => {
    const base = await listen(loadConfig());

    const anonymous = await request(`${base}/api/recipes`);
    expect(anonymous.status).toBe(401);

    const mia = await register(base, "Mia@Example.com", "Mia");
    expect(mia.status).toBe(201);
    expect(mia.json).toMatchObject({
      user: { email: "mia@example.com", display_name: "Mia" },
    });
    expect((mia.json as { user: { password_hash?: string } }).user.password_hash).toBeUndefined();
    expect(mia.cookie.startsWith("mm_session=")).toBe(true);

    const me = await request(`${base}/api/auth/me`, { headers: { Cookie: mia.cookie } });
    expect(me.status).toBe(200);
    expect(me.json).toMatchObject({ user: { email: "mia@example.com" } });

    const duplicate = await register(base, "mia@example.com", "Mia Again");
    expect(duplicate.status).toBe(409);

    const wrong = await json("POST", `${base}/api/auth/login`, {
      email: "mia@example.com",
      password: "not-the-password",
    });
    expect(wrong.status).toBe(401);

    const login = await json("POST", `${base}/api/auth/login`, {
      email: "mia@example.com",
      password: PASSWORD,
    });
    expect(login.status).toBe(200);
    expect(cookieOf(login).startsWith("mm_session=")).toBe(true);
  });

  it("returns the bearer token only when a mobile client asks for it", async () => {
    const base = await listen(loadConfig());

    const web = await register(base, "web@example.com", "Web");
    expect((web.json as { token?: string }).token).toBeUndefined();

    const mobile = await request(`${base}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Client": "mobile" },
      body: JSON.stringify({
        email: "mobile@example.com",
        display_name: "Mobile",
        password: PASSWORD,
      }),
    });
    const token = (mobile.json as { token?: string }).token;
    expect(typeof token).toBe("string");

    const me = await request(`${base}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token ?? ""}` },
    });
    expect(me.status).toBe(200);
  });

  it("logs out by clearing the cookie and deleting the session", async () => {
    const base = await listen(loadConfig());
    const mia = await register(base, "mia@example.com", "Mia");

    const logout = await json("POST", `${base}/api/auth/logout`, undefined, mia.cookie);
    expect(logout.status).toBe(200);
    expect(logout.headers.get("set-cookie")).toContain("Max-Age=0");

    const me = await request(`${base}/api/auth/me`, { headers: { Cookie: mia.cookie } });
    expect(me.status).toBe(401);
  });

  it("rejects malformed registration input", async () => {
    const base = await listen(loadConfig());

    const short = await json("POST", `${base}/api/auth/register`, {
      email: "a@b.co",
      display_name: "Short",
      password: "short",
    });
    expect(short.status).toBe(400);

    const badEmail = await json("POST", `${base}/api/auth/register`, {
      email: "not-an-email",
      display_name: "Bad",
      password: PASSWORD,
    });
    expect(badEmail.status).toBe(400);
  });
});

describe("shared recipes", () => {
  it("shows shared recipes to everyone and keeps private recipes to the owner", async () => {
    const base = await listen(loadConfig());
    const mia = await register(base, "mia@example.com", "Mia");
    const drew = await register(base, "drew@example.com", "Drew");

    const shared = await json(
      "POST",
      `${base}/api/recipes`,
      {
        name: "Garden Tomato Soup",
        category: "appetizers",
        ingredients: ["2 pounds ripe tomatoes"],
        steps: ["Simmer until the tomatoes slump."],
      },
      mia.cookie,
    );
    expect(shared.status).toBe(200);
    expect(shared.json).toMatchObject({
      slug: "garden-tomato-soup",
      owner_id: (mia.json as { user: { id: string } }).user.id,
      visibility: "shared",
      ingredients: ["2 pounds ripe tomatoes"],
    });

    const drewList = await request(`${base}/api/recipes`, { headers: { Cookie: drew.cookie } });
    expect(drewList.status).toBe(200);
    expect(
      (drewList.json as { slug: string }[]).map((recipe) => recipe.slug),
    ).toContain("garden-tomato-soup");

    const recipeId = (shared.json as { id: string }).id;
    const drewEdit = await json(
      "PUT",
      `${base}/api/recipes/${recipeId}`,
      { name: "Hijacked Soup" },
      drew.cookie,
    );
    expect(drewEdit.status).toBe(403);

    const drewDelete = await request(`${base}/api/recipes/${recipeId}`, {
      method: "DELETE",
      headers: { Cookie: drew.cookie },
    });
    expect(drewDelete.status).toBe(403);

    const secret = await json(
      "POST",
      `${base}/api/recipes`,
      { name: "Secret Pie", visibility: "private" },
      mia.cookie,
    );
    expect(secret.status).toBe(200);
    const secretId = (secret.json as { id: string }).id;

    const drewAfter = await request(`${base}/api/recipes`, { headers: { Cookie: drew.cookie } });
    expect(
      (drewAfter.json as { slug: string }[]).map((recipe) => recipe.slug),
    ).not.toContain("secret-pie");

    const drewPeek = await request(`${base}/api/recipes/${secretId}`, {
      headers: { Cookie: drew.cookie },
    });
    expect(drewPeek.status).toBe(404);

    const miaPeek = await request(`${base}/api/recipes/${secretId}`, {
      headers: { Cookie: mia.cookie },
    });
    expect(miaPeek.status).toBe(200);

    const publish = await json(
      "PUT",
      `${base}/api/recipes/${secretId}`,
      { name: "Secret Pie", visibility: "shared" },
      mia.cookie,
    );
    expect(publish.status).toBe(200);

    const drewAgain = await request(`${base}/api/recipes`, { headers: { Cookie: drew.cookie } });
    expect(
      (drewAgain.json as { slug: string }[]).map((recipe) => recipe.slug),
    ).toContain("secret-pie");
  });

  it("keeps slugs unique across owners without revealing private recipes", async () => {
    const base = await listen(loadConfig());
    const mia = await register(base, "mia@example.com", "Mia");
    const drew = await register(base, "drew@example.com", "Drew");

    const first = await json("POST", `${base}/api/recipes`, { name: "Peach Cobbler", visibility: "private" }, mia.cookie);
    expect(first.json).toMatchObject({ slug: "peach-cobbler" });

    const second = await json("POST", `${base}/api/recipes`, { name: "Peach Cobbler" }, drew.cookie);
    expect(second.json).toMatchObject({ slug: "peach-cobbler-2" });

    const detail = await request(`${base}/api/recipes/slug/peach-cobbler`, {
      headers: { Cookie: drew.cookie },
    });
    expect(detail.status).toBe(404);
  });

  it("rejects malformed recipes", async () => {
    const base = await listen(loadConfig());
    const mia = await register(base, "mia@example.com", "Mia");

    const noName = await json("POST", `${base}/api/recipes`, { author: "Mia" }, mia.cookie);
    expect(noName.status).toBe(400);

    const badList = await json(
      "POST",
      `${base}/api/recipes`,
      { name: "Bare soup", ingredients: "tomatoes" },
      mia.cookie,
    );
    expect(badList.status).toBe(400);

    const badVisibility = await json(
      "POST",
      `${base}/api/recipes`,
      { name: "Bare soup", visibility: "world" },
      mia.cookie,
    );
    expect(badVisibility.status).toBe(400);
  });
});

describe("memories", () => {
  it("attaches a memory to a visible recipe and lets only its author change it", async () => {
    const base = await listen(loadConfig());
    const mia = await register(base, "mia@example.com", "Mia");
    const drew = await register(base, "drew@example.com", "Drew");

    const recipe = await json("POST", `${base}/api/recipes`, { name: "Sunday Rolls" }, mia.cookie);
    const recipeId = (recipe.json as { id: string }).id;

    const miaMemory = await json(
      "POST",
      `${base}/api/recipes/${recipeId}/memories`,
      { body: "  Grandma cut them too thick on purpose.  " },
      mia.cookie,
    );
    expect(miaMemory.status).toBe(200);
    expect(miaMemory.json).toMatchObject({
      recipe_id: recipeId,
      author_name: "Mia",
      body: "Grandma cut them too thick on purpose.",
    });
    const miaMemoryId = (miaMemory.json as { id: string }).id;

    const drewSees = await request(`${base}/api/recipes/${recipeId}/memories`, {
      headers: { Cookie: drew.cookie },
    });
    expect(drewSees.status).toBe(200);
    expect((drewSees.json as { id: string }[]).map((memory) => memory.id)).toContain(miaMemoryId);

    const drewMemory = await json(
      "POST",
      `${base}/api/recipes/${recipeId}/memories`,
      { body: "I ate four." },
      drew.cookie,
    );
    expect(drewMemory.status).toBe(200);
    expect(drewMemory.json).toMatchObject({ author_name: "Drew" });
    const drewMemoryId = (drewMemory.json as { id: string }).id;

    const drewEditsMia = await json(
      "PUT",
      `${base}/api/memories/${miaMemoryId}`,
      { body: "Not mine." },
      drew.cookie,
    );
    expect(drewEditsMia.status).toBe(404);

    const drewEditsOwn = await json(
      "PUT",
      `${base}/api/memories/${drewMemoryId}`,
      { body: "I ate five." },
      drew.cookie,
    );
    expect(drewEditsOwn.status).toBe(200);
    expect(drewEditsOwn.json).toMatchObject({ body: "I ate five." });

    const drewDeletesMia = await request(`${base}/api/memories/${miaMemoryId}`, {
      method: "DELETE",
      headers: { Cookie: drew.cookie },
    });
    expect(drewDeletesMia.status).toBe(404);

    const drewDeletesOwn = await request(`${base}/api/memories/${drewMemoryId}`, {
      method: "DELETE",
      headers: { Cookie: drew.cookie },
    });
    expect(drewDeletesOwn.status).toBe(200);
  });

  it("does not attach a memory to a recipe the caller cannot see", async () => {
    const base = await listen(loadConfig());
    const mia = await register(base, "mia@example.com", "Mia");
    const drew = await register(base, "drew@example.com", "Drew");

    const secret = await json(
      "POST",
      `${base}/api/recipes`,
      { name: "Secret Pie", visibility: "private" },
      mia.cookie,
    );
    const secretId = (secret.json as { id: string }).id;

    const denied = await json(
      "POST",
      `${base}/api/recipes/${secretId}/memories`,
      { body: "I should not see this." },
      drew.cookie,
    );
    expect(denied.status).toBe(404);

    const anonymous = await request(`${base}/api/recipes/${secretId}/memories`);
    expect(anonymous.status).toBe(401);
  });
});
