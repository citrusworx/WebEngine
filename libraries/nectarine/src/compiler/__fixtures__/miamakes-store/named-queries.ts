import path from "node:path";
import { fileURLToPath } from "node:url";
import { CCompiler, schemaJsonColumns } from "@citrusworx/nectarine/compiler";
import { SCHEMA_FILES } from "./named-ddl.js";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const schemaDir = path.join(packageRoot, "src/schemas");
const compiler = new CCompiler();

const jsonColumns = new Map<string, "json" | "jsonb">();
for (const file of SCHEMA_FILES) {
  for (const [column, kind] of schemaJsonColumns(path.join(schemaDir, file))) {
    jsonColumns.set(column, kind);
  }
}

function compileNamed(file: string, resource: string, method: string, name: string): string {
  const parsed = compiler.parse_config(path.join(schemaDir, file));
  return compiler.buildQuery(compiler.clean_parse(parsed, resource, method), name, undefined, {
    jsonColumns,
  });
}

/**
 * Compiler-assembled statements. App code passes a name from this map.
 * Schema jsonb columns stamp ::jsonb onto bare binds. The host passes arrays.
 */
export const namedSql = {
  userByEmail: compileNamed("user/userQueries.yml", "user", "read", "byEmail"),
  userById: compileNamed("user/userQueries.yml", "user", "read", "byId"),
  countUsers: compileNamed("user/userQueries.yml", "user", "read", "countUsers"),
  createUser: compileNamed("user/userQueries.yml", "user", "create", "createUser"),

  sessionLiveByToken: compileNamed("user/userQueries.yml", "session", "read", "liveByTokenHash"),
  createSession: compileNamed("user/userQueries.yml", "session", "create", "createSession"),
  deleteSession: compileNamed("user/userQueries.yml", "session", "delete", "deleteSession"),
  deleteExpiredSessions: compileNamed(
    "user/userQueries.yml",
    "session",
    "delete",
    "deleteExpiredSessions",
  ),

  recipeList: compileNamed("recipe/recipeQueries.yml", "recipe", "read", "listRecipes"),
  recipeById: compileNamed("recipe/recipeQueries.yml", "recipe", "read", "byId"),
  recipeBySlug: compileNamed("recipe/recipeQueries.yml", "recipe", "read", "bySlug"),
  recipeByCategory: compileNamed("recipe/recipeQueries.yml", "recipe", "read", "listByCategory"),
  recipeBySlugAny: compileNamed("recipe/recipeQueries.yml", "recipe", "read", "bySlugAny"),
  countRecipes: compileNamed("recipe/recipeQueries.yml", "recipe", "read", "countRecipes"),
  createRecipe: compileNamed("recipe/recipeQueries.yml", "recipe", "create", "createRecipe"),
  updateRecipe: compileNamed("recipe/recipeQueries.yml", "recipe", "update", "updateRecipe"),
  deleteRecipe: compileNamed("recipe/recipeQueries.yml", "recipe", "delete", "deleteRecipe"),

  memoryList: compileNamed("memory/memoryQueries.yml", "memory", "read", "listByRecipe"),
  createMemory: compileNamed("memory/memoryQueries.yml", "memory", "create", "createMemory"),
  updateMemory: compileNamed("memory/memoryQueries.yml", "memory", "update", "updateMemory"),
  deleteMemory: compileNamed("memory/memoryQueries.yml", "memory", "delete", "deleteMemory"),
} as const;

export type NamedQuery = keyof typeof namedSql;

export function namedQuery(name: NamedQuery): string {
  return namedSql[name];
}
