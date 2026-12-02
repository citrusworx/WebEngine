import path from "node:path";
import { fileURLToPath } from "node:url";
import { CCompiler, compileSchemas } from "@citrusworx/nectarine/compiler";
import {
  applyMigrations,
  loadMigrationDocuments,
  type MigrationExecutor
} from "@citrusworx/nectarine/migrate";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const schemaDir = path.join(packageRoot, "src/schemas");
const migrationsDir = path.join(packageRoot, "src/db/migrations");

const compiler = new CCompiler();

export const SCHEMA_FILES = ["example/exampleSchema.yml"] as const;

function schemaDocs(files: readonly string[]) {
  return files.map((file) => compiler.parse_config(path.join(schemaDir, file)));
}

export const namedDdlSql = {
  bootstrap: compileSchemas(schemaDocs(SCHEMA_FILES), "postgres")
} as const;

export function namedDdl(name: keyof typeof namedDdlSql): string {
  return namedDdlSql[name];
}

/**
 * DDL comes from the schema files via Nectarine `applyMigrations`. Renames,
 * drops, and type changes belong in src/db/migrations/*.yml.
 */
export async function applyNamedMigrations(execute: MigrationExecutor) {
  return applyMigrations({
    execute,
    vendor: "postgres",
    schemas: schemaDocs(SCHEMA_FILES),
    migrations: loadMigrationDocuments(migrationsDir)
  });
}
