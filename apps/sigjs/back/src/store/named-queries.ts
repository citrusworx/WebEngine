import path from "node:path";
import { fileURLToPath } from "node:url";
import { CCompiler } from "@citrusworx/nectarine/compiler";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const schemaDir = path.join(packageRoot, "src/schemas");
const compiler = new CCompiler();

function compileNamed(file: string, resource: string, method: string, name: string): string {
  const parsed = compiler.parse_config(path.join(schemaDir, file));
  return compiler.buildQuery(compiler.clean_parse(parsed, resource, method), name);
}

/**
 * Compiler-assembled statements. App code passes a name from this map.
 * There are no raw SQL strings in the host.
 */
export const namedSql = {
  listExamples: compileNamed("example/exampleQueries.yml", "example", "read", "listExamples"),
  bySlug: compileNamed("example/exampleQueries.yml", "example", "read", "bySlug"),
  countExamples: compileNamed("example/exampleQueries.yml", "example", "read", "countExamples"),
  seedExample: compileNamed("example/exampleQueries.yml", "example", "create", "seedExample")
} as const;

export type NamedQuery = keyof typeof namedSql;

export function namedQuery(name: NamedQuery): string {
  return namedSql[name];
}
