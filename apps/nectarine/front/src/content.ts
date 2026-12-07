// Verified against @citrusworx/nectarine workspace source; the published version comes from docs/status.json.
// Fixture source: libraries/nectarine/src/config/__fixtures__/schemas/product/
// Outputs verified by running: node apps/nectarine/demo/capture.mjs

export const productSchemaYaml = `Product:
  table: products
  fields:
    id: string PRIMARY KEY
    name: string NOT NULL`;

export const productQueriesYaml = `product:
  read:
    allProducts:
      type: SELECT
      table: products
      fields: '*'`;

export const productApiYaml = `Product:
  description: Product read operations
  operations:
    getAllProducts:
      type: read
      description: Get all products
      endpoint: /product/all
      method: GET
      returns: [Product]`;

export const ddlPostgres = `CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);`;

export const ddlMysql = `CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);`;

export const allProductsSql = `SELECT * FROM products`;

export const quickstartApi = `import { CCompiler } from "@citrusworx/nectarine/compiler";

const compiler = new CCompiler();

// 1) Schema YAML -> DDL SQL (dialect-aware)
const schema = compiler.parse_config("./schemas/product/productSchema.yml");
const ddl = compiler.buildDdl(schema, "postgres");
console.log(ddl);

// 2) Query YAML -> compiled SQL
const queries = compiler.parse_config("./schemas/product/productQueries.yml");
const read = compiler.clean_parse(queries, "product", "read");
const sql = compiler.buildQuery(read, "allProducts");
console.log(sql); // SELECT * FROM products`;

export const captureCommand = `# From workspace root (uses built dist; no DB connection needed)
node apps/nectarine/demo/capture.mjs`;

export const migrationCode = `import { applyMigrations, loadMigrationDocuments } from "@citrusworx/nectarine/migrate";
import { createPgAdapterFromConfig } from "@citrusworx/nectarine/adapters/pg";

const pg = createPgAdapterFromConfig(config); // resolved creds from config
await applyMigrations({
  execute: pg,                 // MigrationExecutor (e.g. pg adapter)
  vendor: "postgres",
  schemas: [compiler.parse_config("./schemas/product/productSchema.yml")],
  migrations: loadMigrationDocuments("./db/migrations"),
  protectedColumns: [{ table: "products", column: "payload" }],
});`;
