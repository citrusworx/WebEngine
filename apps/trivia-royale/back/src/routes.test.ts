import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadNectarineConfig } from "@citrusworx/nectarine/config";
import { Seltzer } from "@citrusworx/seltzer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createPlaytestRoutes, type WaitlistExecutor } from "./routes.js";

const configPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../nectarine.config.yaml"
);

const SUCCESS_MESSAGE =
  "You're on the list. We'll email you when the Alpha opens.";
const servers: http.Server[] = [];

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise<void>((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        })
    )
  );
});

type QueryCall = {
  sql: string;
  params: readonly unknown[];
};

type FakeOptions = {
  rowCounts?: number[];
  rows?: unknown[];
  error?: Error;
};

function fakeExecutor(options: FakeOptions = {}): {
  executor: WaitlistExecutor;
  calls: QueryCall[];
} {
  const calls: QueryCall[] = [];
  const rowCounts = [...(options.rowCounts ?? [])];

  return {
    calls,
    executor: {
      async query(sql, params = []) {
        calls.push({ sql, params });

        if (options.error) {
          throw options.error;
        }

        if (sql.startsWith("SELECT")) {
          return { rowCount: options.rows?.length ?? 0, rows: options.rows ?? [] };
        }

        return { rowCount: rowCounts.shift() ?? 1, rows: [] };
      }
    }
  };
}

async function listen(
  executor: WaitlistExecutor,
  adminToken?: string,
  allowQueryToken = false,
  allowLocalReads = false
): Promise<string> {
  const nectarine = loadNectarineConfig(configPath);
  const app = Seltzer.init();

  for (const route of createPlaytestRoutes(nectarine, executor, {
    adminToken,
    allowQueryToken,
    allowLocalReads
  })) {
    app.route(route);
  }

  const server = app.listen(0, { onListening: () => undefined });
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

async function readJson(response: Response): Promise<{ status: number; json: unknown }> {
  const text = await response.text();
  return { status: response.status, json: text ? JSON.parse(text) : undefined };
}

async function get(
  base: string,
  token?: string
): Promise<{ status: number; json: unknown }> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return readJson(await fetch(`${base}/api/playtest-signups`, { headers }));
}

async function getBasic(
  base: string,
  username: string,
  password: string
): Promise<{ status: number; json: unknown }> {
  const credentials = Buffer.from(`${username}:${password}`, "utf8").toString("base64");
  return readJson(
    await fetch(`${base}/playtest-signups`, {
      headers: { Authorization: `Basic ${credentials}` }
    })
  );
}

async function post(
  base: string,
  body: unknown
): Promise<{ status: number; json: unknown }> {
  return readJson(
    await fetch(`${base}/api/playtest-signups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    })
  );
}

describe("playtest signup routes", () => {
  it("registers health, admin read, and public signup", () => {
    const { executor } = fakeExecutor();
    const routes = createPlaytestRoutes(loadNectarineConfig(configPath), executor, {
      adminToken: "secret"
    });

    expect(routes.map((route) => `${route.method} ${route.path}`)).toEqual([
      "GET /api/health",
      "GET /playtest-signups",
      "GET /api/playtest-signups",
      "POST /api/playtest-signups"
    ]);
  });

  it("returns waitlist rows only with the admin token", async () => {
    const rows = [
      {
        id: 2,
        email: "second@example.com",
        created_at: new Date("2026-01-02T00:00:00Z")
      },
      {
        id: 1,
        email: "first@example.com",
        created_at: new Date("2026-01-01T00:00:00Z")
      }
    ];
    const { executor, calls } = fakeExecutor({ rows });
    const base = await listen(executor, "secret");

    const missingToken = await get(base);
    expect(missingToken.status).toBe(401);
    expect(calls).toHaveLength(0);

    const wrongToken = await get(base, "wrong");
    expect(wrongToken.status).toBe(401);
    expect(calls).toHaveLength(0);

    const response = await get(base, "secret");
    expect(response.status).toBe(200);
    expect(response.json).toEqual({
      ok: true,
      count: 2,
      signups: [
        {
          id: 2,
          email: "second@example.com",
          created_at: "2026-01-02T00:00:00.000Z"
        },
        {
          id: 1,
          email: "first@example.com",
          created_at: "2026-01-01T00:00:00.000Z"
        }
      ]
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.sql).toBe(
      "SELECT id, email, created_at FROM playtest_signups ORDER BY created_at DESC"
    );
  });

  it("allows loopback reads without a token in development mode", async () => {
    const rows = [
      {
        id: 1,
        email: "first@example.com",
        created_at: new Date("2026-01-01T00:00:00Z")
      }
    ];
    const { executor } = fakeExecutor({ rows });
    const base = await listen(executor, "secret", false, true);

    const response = await get(base);
    expect(response.status).toBe(200);
    expect(response.json).toMatchObject({ ok: true, count: 1 });
  });

  it("accepts Basic auth for browser login prompts", async () => {
    const rows = [
      {
        id: 1,
        email: "first@example.com",
        created_at: new Date("2026-01-01T00:00:00Z")
      }
    ];
    const { executor } = fakeExecutor({ rows });
    const base = await listen(executor, "secret");

    const challenge = await fetch(`${base}/playtest-signups`);
    expect(challenge.status).toBe(401);
    expect(challenge.headers.get("www-authenticate")).toContain("Basic");

    const response = await getBasic(base, "admin", "secret");
    expect(response.status).toBe(200);
    expect(response.json).toMatchObject({ ok: true, count: 1 });

    const wrongPassword = await getBasic(base, "admin", "wrong");
    expect(wrongPassword.status).toBe(401);
  });

  it("supports the browser alias with a query token only when enabled", async () => {
    const rows = [
      {
        id: 1,
        email: "first@example.com",
        created_at: new Date("2026-01-01T00:00:00Z")
      }
    ];
    const enabled = fakeExecutor({ rows });
    const enabledBase = await listen(enabled.executor, "secret", true);

    const response = await fetch(`${enabledBase}/playtest-signups?token=secret`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      count: 1,
      signups: [
        {
          id: 1,
          email: "first@example.com",
          created_at: "2026-01-01T00:00:00.000Z"
        }
      ]
    });

    const disabled = fakeExecutor({ rows });
    const disabledBase = await listen(disabled.executor, "secret", false);
    const blocked = await fetch(`${disabledBase}/playtest-signups?token=secret`);
    expect(blocked.status).toBe(401);
    expect(disabled.calls).toHaveLength(0);
  });

  it("disables reads when no admin token is configured", async () => {
    const { executor, calls } = fakeExecutor({ rows: [] });
    const base = await listen(executor);

    const response = await get(base, "anything");
    expect(response.status).toBe(503);
    expect(response.json).toEqual({ error: "Admin access is not configured." });
    expect(calls).toHaveLength(0);
  });

  it("normalizes a valid email and returns the same success for a duplicate", async () => {
    const { executor, calls } = fakeExecutor({ rowCounts: [1, 0] });
    const base = await listen(executor, "secret");

    const first = await post(base, { email: "  Mixed.Case+Tag@Example.COM  " });
    expect(first.status).toBe(200);
    expect(first.json).toEqual({ ok: true, message: SUCCESS_MESSAGE });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.sql).toBe(
      "INSERT INTO playtest_signups (email) VALUES ($1) ON CONFLICT (email) DO NOTHING"
    );
    expect(calls[0]?.params).toEqual(["mixed.case+tag@example.com"]);

    const duplicate = await post(base, { email: "mixed.case+tag@example.com" });
    expect(duplicate.status).toBe(200);
    expect(duplicate.json).toEqual({ ok: true, message: SUCCESS_MESSAGE });
    expect(calls).toHaveLength(2);
    expect(calls[1]?.params).toEqual(["mixed.case+tag@example.com"]);
  });

  it("rejects malformed input without querying the database", async () => {
    const { executor, calls } = fakeExecutor();
    const base = await listen(executor, "secret");

    const response = await post(base, { email: "not-an-email" });
    expect(response.status).toBe(400);
    expect(response.json).toMatchObject({
      error: "Validation failed",
      issues: [{ path: ["email"], message: "Enter a valid email address." }]
    });
    expect(calls).toHaveLength(0);
  });

  it("returns a generic error without logging the email", async () => {
    const executor: WaitlistExecutor = {
      async query() {
        throw Object.assign(
          new Error("duplicate key value violates unique constraint; email=person@example.com"),
          { code: "23505" }
        );
      }
    };
    const base = await listen(executor, "secret");
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const response = await post(base, { email: "person@example.com" });
    expect(response.status).toBe(500);
    expect(response.json).toEqual({
      ok: false,
      error: "Could not submit your application. Please try again."
    });
    expect(JSON.stringify(response.json)).not.toContain("person@example.com");
    expect(log).toHaveBeenCalledWith("Playtest signup insert failed", { code: "23505" });
    expect(JSON.stringify(log.mock.calls)).not.toContain("person@example.com");

    log.mockRestore();
  });
});
