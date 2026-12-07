import { CCompiler } from "../../../libraries/nectarine/dist/compiler/compiler.js";

const c = new CCompiler();
const schema = c.parse_config("./libraries/nectarine/src/config/__fixtures__/schemas/product/productSchema.yml");
const queries = c.parse_config("./libraries/nectarine/src/config/__fixtures__/schemas/product/productQueries.yml");
const read = c.clean_parse(queries, "product", "read");

const out = {
  schemaDdlPostgres: c.buildDdl(schema, "postgres"),
  schemaDdlMysql: c.buildDdl(schema, "mysql"),
  allProductsSql: c.buildQuery(read, "allProducts")
};

console.log(JSON.stringify(out, null, 2));
