import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileSchemasPlan, schemaPlanStatements } from "@citrusworx/nectarine/compiler";
import { loadNectarineConfig } from "@citrusworx/nectarine/config";
import { describe, expect, it } from "vitest";
import { namedDdl, SCHEMA_FILES } from "./store/named-ddl.js";
import { namedSql } from "./store/named-queries.js";

const configPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../nectarine.config.yaml",
);

describe("named queries", () => {
  it("loads user, session, recipe, and memory resources", () => {
    const nectarine = loadNectarineConfig(configPath);
    expect([...nectarine.resources.keys()]).toEqual(["user", "recipe", "memory"]);
  });

  it("compiles account and session statements", () => {
    expect(namedSql.userByEmail).toBe("SELECT * FROM users WHERE email = $1");
    expect(namedSql.userById).toBe("SELECT * FROM users WHERE id = $1");
    expect(namedSql.countUsers).toBe("SELECT COUNT(*) FROM users");
    expect(namedSql.createUser).toBe(
      "INSERT INTO users (id, email, display_name, password_hash) VALUES ($1, $2, $3, $4) RETURNING *",
    );
    expect(namedSql.sessionLiveByToken).toBe(
      "SELECT * FROM sessions WHERE token_hash = $1 AND expires_at > NOW()",
    );
    expect(namedSql.createSession).toBe(
      "INSERT INTO sessions (id, token_hash, user_id, expires_at) VALUES ($1, $2, $3, $4) RETURNING *",
    );
    expect(namedSql.deleteSession).toBe("DELETE FROM sessions WHERE token_hash = $1");
    expect(namedSql.deleteExpiredSessions).toBe("DELETE FROM sessions WHERE expires_at < NOW()");
  });

  it("compiles visibility-scoped recipe reads", () => {
    expect(namedSql.recipeList).toBe(
      "SELECT * FROM recipes WHERE owner_id = $1 OR visibility = 'shared' ORDER BY created_at DESC, name ASC",
    );
    expect(namedSql.recipeById).toBe(
      "SELECT * FROM recipes WHERE id = $1 AND (owner_id = $2 OR visibility = 'shared')",
    );
    expect(namedSql.recipeBySlug).toBe(
      "SELECT * FROM recipes WHERE slug = $1 AND (owner_id = $2 OR visibility = 'shared')",
    );
    expect(namedSql.recipeByCategory).toBe(
      "SELECT * FROM recipes WHERE category = $1 AND (owner_id = $2 OR visibility = 'shared') ORDER BY created_at DESC, name ASC",
    );
    expect(namedSql.recipeBySlugAny).toBe("SELECT id, slug FROM recipes WHERE slug = $1");
    expect(namedSql.countRecipes).toBe("SELECT COUNT(*) FROM recipes");
  });

  it("compiles recipe writes with JSONB casts and owner guards", () => {
    expect(namedSql.createRecipe).toBe(
      "INSERT INTO recipes (id, slug, name, author, description, nutrition, prep_minutes, cook_minutes, ingredients, steps, photo_url, owner_id, category, before_you_begin, visibility) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11, $12, $13, $14, $15) RETURNING *",
    );
    expect(namedSql.updateRecipe).toBe(
      "UPDATE recipes SET slug = $1, name = $2, author = $3, description = $4, nutrition = $5, prep_minutes = $6, cook_minutes = $7, ingredients = $8::jsonb, steps = $9::jsonb, photo_url = $10, category = $11, before_you_begin = $12, visibility = $13, updated_at = NOW() WHERE id = $14 AND owner_id = $15 RETURNING *",
    );
    expect(namedSql.deleteRecipe).toBe("DELETE FROM recipes WHERE id = $1 AND owner_id = $2");
  });

  it("compiles memory statements with author guards", () => {
    expect(namedSql.memoryList).toBe(
      "SELECT * FROM recipe_memories WHERE recipe_id = $1 ORDER BY created_at DESC",
    );
    expect(namedSql.createMemory).toBe(
      "INSERT INTO recipe_memories (id, recipe_id, author_id, author_name, body) VALUES ($1, $2, $3, $4, $5) RETURNING *",
    );
    expect(namedSql.updateMemory).toBe(
      "UPDATE recipe_memories SET body = $1, updated_at = NOW() WHERE id = $2 AND author_id = $3 RETURNING *",
    );
    expect(namedSql.deleteMemory).toBe(
      "DELETE FROM recipe_memories WHERE id = $1 AND author_id = $2",
    );
  });
});

describe("named DDL", () => {
  it("creates users, recipes, sessions, and memories with foreign keys", () => {
    const ddl = namedDdl("bootstrap");
    expect(ddl).toContain("CREATE TABLE IF NOT EXISTS users");
    expect(ddl).toContain("email TEXT NOT NULL UNIQUE");
    expect(ddl).toContain("CREATE TABLE IF NOT EXISTS recipes");
    expect(ddl).toContain("owner_id TEXT NOT NULL REFERENCES users(id)");
    expect(ddl).toContain("visibility TEXT NOT NULL DEFAULT 'shared' CHECK (visibility IN ('shared', 'private'))");
    expect(ddl).toContain("ingredients JSONB NOT NULL");
    expect(ddl).toContain("CREATE TABLE IF NOT EXISTS sessions");
    expect(ddl).toContain("token_hash TEXT NOT NULL UNIQUE");
    expect(ddl).toContain("CREATE TABLE IF NOT EXISTS recipe_memories");
    expect(ddl).toContain("recipe_id TEXT NOT NULL REFERENCES recipes(id)");
    expect(ddl).toContain("CREATE INDEX IF NOT EXISTS recipe_memories_recipe_idx");

    // Foreign keys decide order: users before recipes before memories.
    expect(ddl.indexOf("CREATE TABLE IF NOT EXISTS users")).toBeLessThan(
      ddl.indexOf("CREATE TABLE IF NOT EXISTS recipes"),
    );
    expect(ddl.indexOf("CREATE TABLE IF NOT EXISTS recipes")).toBeLessThan(
      ddl.indexOf("CREATE TABLE IF NOT EXISTS recipe_memories"),
    );
  });

  it("emits additive columns for a live database", () => {
    const schemaRoot = path.resolve(path.dirname(configPath), "src/schemas");
    const schemas = SCHEMA_FILES.map((file) => path.join(schemaRoot, file));
    const additive = schemaPlanStatements(compileSchemasPlan(schemas, "postgres"), "additive").join(
      "\n",
    );

    // Additive DDL omits NOT NULL on the FK so an existing populated table can
    // take the column; a fresh database gets the full constraint from bootstrap.
    expect(additive).toContain(
      "ALTER TABLE recipes ADD COLUMN IF NOT EXISTS owner_id TEXT REFERENCES users(id);",
    );
    expect(additive).toContain(
      "ALTER TABLE recipes ADD COLUMN IF NOT EXISTS visibility TEXT NOT NULL DEFAULT 'shared' CHECK (visibility IN ('shared', 'private'));",
    );
  });
});
