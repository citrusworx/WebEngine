import { createPgAdapter } from "@citrusworx/nectarine/adapters/pg";
import type { DatabaseCredentials } from "@citrusworx/nectarine/config";
import {
  memoryFromRow,
  recipeFromRow,
  type Recipe,
  type RecipeWrite,
} from "@citrusworx/miamakes-shared";
import type { QueryResultRow } from "pg";
import { ConflictError } from "./errors.js";
import { applyNamedMigrations } from "./named-ddl.js";
import { namedQuery, type NamedQuery } from "./named-queries.js";
import type {
  MigrationSummary,
  NewMemory,
  NewRecipe,
  NewSession,
  NewUser,
  RecipeSlug,
  SessionRow,
  StoreHandle,
  UserRow,
} from "./types.js";

const UNIQUE_VIOLATION = "23505";

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: unknown }).code === UNIQUE_VIOLATION
  );
}

function userRow(row: Record<string, unknown>): UserRow {
  return {
    id: String(row.id ?? ""),
    email: String(row.email ?? ""),
    display_name: String(row.display_name ?? ""),
    password_hash: String(row.password_hash ?? ""),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function sessionRow(row: Record<string, unknown>): SessionRow {
  return {
    id: String(row.id ?? ""),
    token_hash: String(row.token_hash ?? ""),
    user_id: String(row.user_id ?? ""),
    expires_at: row.expires_at,
    created_at: row.created_at,
  };
}

function readCount(result: { rows: Record<string, unknown>[] } | null): number {
  const raw = result?.rows[0]?.count;
  const count = typeof raw === "number" ? raw : Number(raw);
  return Number.isFinite(count) ? count : 0;
}

export function createPostgresStore(credentials: DatabaseCredentials): StoreHandle {
  const db = createPgAdapter(credentials);

  async function run<T extends QueryResultRow>(
    name: NamedQuery,
    params: readonly unknown[] = [],
  ) {
    return db.query<T>(namedQuery(name), params);
  }

  return {
    kind: "postgres",

    async connect() {
      await db.connect();
    },

    async migrate(): Promise<MigrationSummary> {
      return applyNamedMigrations(db);
    },

    async close() {
      await db.disconnect().catch(() => undefined);
    },

    users: {
      async create(input: NewUser) {
        try {
          const result = await run("createUser", [
            input.id,
            input.email,
            input.display_name,
            input.password_hash,
          ]);
          const row = result.rows[0];
          if (!row) {
            throw new Error("Create did not return a user");
          }
          return userRow(row);
        } catch (error) {
          if (isUniqueViolation(error)) {
            throw new ConflictError("email");
          }
          throw error;
        }
      },

      async byEmail(email: string) {
        const result = await run("userByEmail", [email]);
        const row = result.rows[0];
        return row ? userRow(row) : null;
      },

      async byId(id: string) {
        const result = await run("userById", [id]);
        const row = result.rows[0];
        return row ? userRow(row) : null;
      },

      async count() {
        return readCount(await run("countUsers"));
      },
    },

    sessions: {
      async create(input: NewSession) {
        const result = await run("createSession", [
          input.id,
          input.token_hash,
          input.user_id,
          input.expires_at,
        ]);
        const row = result.rows[0];
        if (!row) {
          throw new Error("Create did not return a session");
        }
        return sessionRow(row);
      },

      async liveByTokenHash(tokenHash: string) {
        const result = await run("sessionLiveByToken", [tokenHash]);
        const row = result.rows[0];
        return row ? sessionRow(row) : null;
      },

      async remove(tokenHash: string) {
        await run("deleteSession", [tokenHash]);
      },

      async removeExpired() {
        const result = await run("deleteExpiredSessions");
        return result.rowCount ?? 0;
      },
    },

    recipes: {
      async listForUser(userId: string) {
        const result = await run<Record<string, unknown>>("recipeList", [userId]);
        return result.rows.map((row) => recipeFromRow(row));
      },

      async listByCategoryForUser(userId: string, category: string) {
        const result = await run<Record<string, unknown>>("recipeByCategory", [category, userId]);
        return result.rows.map((row) => recipeFromRow(row));
      },

      async byIdForUser(userId: string, id: string) {
        const result = await run<Record<string, unknown>>("recipeById", [id, userId]);
        const row = result.rows[0];
        return row ? recipeFromRow(row) : null;
      },

      async bySlugForUser(userId: string, slug: string) {
        const result = await run<Record<string, unknown>>("recipeBySlug", [slug, userId]);
        const row = result.rows[0];
        return row ? recipeFromRow(row) : null;
      },

      async bySlugAny(slug: string): Promise<RecipeSlug | null> {
        const result = await run<Record<string, unknown>>("recipeBySlugAny", [slug]);
        const row = result.rows[0];
        if (!row) {
          return null;
        }
        return { id: String(row.id ?? ""), slug: String(row.slug ?? "") };
      },

      async create(input: NewRecipe): Promise<Recipe> {
        try {
          const result = await run<Record<string, unknown>>("createRecipe", [
            input.id,
            input.slug,
            input.name,
            input.author,
            input.description,
            input.nutrition,
            input.prep_minutes,
            input.cook_minutes,
            input.ingredients,
            input.steps,
            input.photo_url,
            input.owner_id,
            input.category,
            input.before_you_begin,
            input.visibility,
          ]);
          const row = result.rows[0];
          if (!row) {
            throw new Error("Create did not return a recipe");
          }
          return recipeFromRow(row);
        } catch (error) {
          if (isUniqueViolation(error)) {
            throw new ConflictError("slug");
          }
          throw error;
        }
      },

      async update(id: string, ownerId: string, input: RecipeWrite) {
        const result = await run<Record<string, unknown>>("updateRecipe", [
          input.slug,
          input.name,
          input.author,
          input.description,
          input.nutrition,
          input.prep_minutes,
          input.cook_minutes,
          input.ingredients,
          input.steps,
          input.photo_url,
          input.category,
          input.before_you_begin,
          input.visibility,
          id,
          ownerId,
        ]);
        const row = result.rows[0];
        return row ? recipeFromRow(row) : null;
      },

      async remove(id: string, ownerId: string) {
        const result = await run("deleteRecipe", [id, ownerId]);
        return (result.rowCount ?? 0) > 0;
      },

      async count() {
        return readCount(await run("countRecipes"));
      },
    },

    memories: {
      async listByRecipe(recipeId: string) {
        const result = await run<Record<string, unknown>>("memoryList", [recipeId]);
        return result.rows.map((row) => memoryFromRow(row));
      },

      async create(input: NewMemory) {
        const result = await run<Record<string, unknown>>("createMemory", [
          input.id,
          input.recipe_id,
          input.author_id,
          input.author_name,
          input.body,
        ]);
        const row = result.rows[0];
        if (!row) {
          throw new Error("Create did not return a memory");
        }
        return memoryFromRow(row);
      },

      async update(id: string, authorId: string, body: string) {
        const result = await run<Record<string, unknown>>("updateMemory", [body, id, authorId]);
        const row = result.rows[0];
        return row ? memoryFromRow(row) : null;
      },

      async remove(id: string, authorId: string) {
        const result = await run("deleteMemory", [id, authorId]);
        return (result.rowCount ?? 0) > 0;
      },
    },
  };
}
