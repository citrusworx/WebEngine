import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConflictError } from "./errors.js";
import { namedSql } from "./named-queries.js";
import { createPostgresStore } from "./postgres.js";

const state = vi.hoisted(() => ({
  queries: [] as { sql: string; params?: readonly unknown[] }[],
  responses: [] as { rows: Record<string, unknown>[]; rowCount?: number }[],
  error: null as unknown,
  connected: true,
}));

vi.mock("@citrusworx/nectarine/adapters/pg", () => ({
  createPgAdapter: () => ({
    get connected() {
      return state.connected;
    },
    connect: async () => undefined,
    disconnect: async () => undefined,
    query: async (sql: string, params?: readonly unknown[]) => {
      state.queries.push({ sql, params });
      if (state.error) {
        const error = state.error;
        state.error = null;
        throw error;
      }
      const next = state.responses.shift() ?? { rows: [], rowCount: 0 };
      return { rows: next.rows, rowCount: next.rowCount ?? next.rows.length };
    },
  }),
}));

const creds = {
  user: "mia",
  password: "secret",
  host: "localhost",
  port: 5432,
  database: "miamakes",
};

function store() {
  return createPostgresStore(creds);
}

const recipeRow = {
  id: "rec_peach",
  slug: "peach-cobbler",
  name: "Peach Cobbler",
  author: "Mia",
  description: "",
  nutrition: "",
  prep_minutes: 20,
  cook_minutes: 45,
  ingredients: ["peaches"],
  steps: ["Bake"],
  photo_url: null,
  owner_id: "usr_mia",
  category: "entrees",
  before_you_begin: "",
  visibility: "shared",
  created_at: "2026-10-14T00:00:00.000Z",
  updated_at: "2026-10-14T00:00:00.000Z",
};

const write = {
  slug: "peach-cobbler",
  name: "Peach Cobbler",
  author: "Mia",
  description: "",
  nutrition: "",
  prep_minutes: 20,
  cook_minutes: 45,
  ingredients: ["peaches"],
  steps: ["Bake"],
  photo_url: null,
  category: "entrees",
  before_you_begin: "",
  visibility: "shared" as const,
};

beforeEach(() => {
  state.queries = [];
  state.responses = [];
  state.error = null;
  state.connected = true;
});

describe("postgres recipe binds", () => {
  it("inserts with the compiled statement and passes JSONB lists as arrays", async () => {
    state.responses = [{ rows: [recipeRow], rowCount: 1 }];

    const recipe = await store().recipes.create({ id: "rec_peach", owner_id: "usr_mia", ...write });

    expect(recipe).toMatchObject({
      id: "rec_peach",
      owner_id: "usr_mia",
      visibility: "shared",
      ingredients: ["peaches"],
    });
    expect(state.queries).toEqual([
      {
        sql: namedSql.createRecipe,
        params: [
          "rec_peach",
          "peach-cobbler",
          "Peach Cobbler",
          "Mia",
          "",
          "",
          20,
          45,
          ["peaches"],
          ["Bake"],
          null,
          "usr_mia",
          "entrees",
          "",
          "shared",
        ],
      },
    ]);
    expect(namedSql.createRecipe).toContain("$9::jsonb");
    expect(namedSql.createRecipe).toContain("$10::jsonb");
  });

  it("updates in one RETURNING statement with the owner guard", async () => {
    state.responses = [{ rows: [recipeRow], rowCount: 1 }];

    const recipe = await store().recipes.update("rec_peach", "usr_mia", write);

    expect(recipe?.name).toBe("Peach Cobbler");
    expect(state.queries).toEqual([
      {
        sql: namedSql.updateRecipe,
        params: [
          "peach-cobbler",
          "Peach Cobbler",
          "Mia",
          "",
          "",
          20,
          45,
          ["peaches"],
          ["Bake"],
          null,
          "entrees",
          "",
          "shared",
          "rec_peach",
          "usr_mia",
        ],
      },
    ]);
    expect(namedSql.updateRecipe).toContain("RETURNING *");
  });

  it("returns null when the caller does not own the recipe", async () => {
    state.responses = [{ rows: [], rowCount: 0 }];
    const updated = await store().recipes.update("rec_peach", "usr_someone", write);
    expect(updated).toBeNull();
  });

  it("maps a unique violation to a ConflictError", async () => {
    state.error = Object.assign(new Error("duplicate key"), { code: "23505" });

    await expect(
      store().recipes.create({ id: "rec_peach", owner_id: "usr_mia", ...write }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("looks up a global slug without visibility scoping", async () => {
    state.responses = [{ rows: [{ id: "rec_peach", slug: "peach-cobbler" }] }];
    const slug = await store().recipes.bySlugAny("peach-cobbler");
    expect(slug).toEqual({ id: "rec_peach", slug: "peach-cobbler" });
    expect(state.queries).toEqual([
      { sql: namedSql.recipeBySlugAny, params: ["peach-cobbler"] },
    ]);
  });
});

describe("postgres account and memory binds", () => {
  it("creates an account with the compiled statement", async () => {
    state.responses = [
      {
        rows: [
          {
            id: "usr_mia",
            email: "mia@example.com",
            display_name: "Mia",
            password_hash: "scrypt$...",
            created_at: "2026-10-01T00:00:00.000Z",
            updated_at: "2026-10-01T00:00:00.000Z",
          },
        ],
      },
    ];

    const user = await store().users.create({
      id: "usr_mia",
      email: "mia@example.com",
      display_name: "Mia",
      password_hash: "scrypt$...",
    });

    expect(user.email).toBe("mia@example.com");
    expect(state.queries).toEqual([
      {
        sql: namedSql.createUser,
        params: ["usr_mia", "mia@example.com", "Mia", "scrypt$..."],
      },
    ]);
  });

  it("creates a session with a token hash and expiry", async () => {
    state.responses = [
      {
        rows: [
          {
            id: "ses_1",
            token_hash: "abc",
            user_id: "usr_mia",
            expires_at: "2026-11-01T00:00:00.000Z",
            created_at: "2026-10-01T00:00:00.000Z",
          },
        ],
      },
    ];

    const session = await store().sessions.create({
      id: "ses_1",
      token_hash: "abc",
      user_id: "usr_mia",
      expires_at: "2026-11-01T00:00:00.000Z",
    });

    expect(session.token_hash).toBe("abc");
    expect(state.queries).toEqual([
      {
        sql: namedSql.createSession,
        params: ["ses_1", "abc", "usr_mia", "2026-11-01T00:00:00.000Z"],
      },
    ]);
  });

  it("creates a memory with the author's display name", async () => {
    state.responses = [
      {
        rows: [
          {
            id: "mem_1",
            recipe_id: "rec_peach",
            author_id: "usr_mia",
            author_name: "Mia",
            body: "We made this every summer.",
            created_at: "2026-10-01T00:00:00.000Z",
            updated_at: "2026-10-01T00:00:00.000Z",
          },
        ],
      },
    ];

    const memory = await store().memories.create({
      id: "mem_1",
      recipe_id: "rec_peach",
      author_id: "usr_mia",
      author_name: "Mia",
      body: "We made this every summer.",
    });

    expect(memory.body).toBe("We made this every summer.");
    expect(state.queries).toEqual([
      {
        sql: namedSql.createMemory,
        params: ["mem_1", "rec_peach", "usr_mia", "Mia", "We made this every summer."],
      },
    ]);
  });
});
