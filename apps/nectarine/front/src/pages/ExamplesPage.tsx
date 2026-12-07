import { Signal } from "@citrusworx/sigjs";
import { CodeBlock } from "../components/CodeBlock";
import { DocPage } from "../components/DocPage";
import { PageIntro } from "../components/PageIntro";
import { Render } from "../render";
import { allProductsSql, captureCommand, ddlMysql, ddlPostgres, migrationCode, productApiYaml, productQueriesYaml, productSchemaYaml, quickstartApi } from "../content";

function DdlDialectPicker() {
  const dialect = Signal<"postgres" | "mysql">("postgres");
  return (
    <div stack gap="1rem">
      <div row gap="0.5rem" wrap role="group" aria-label="DDL dialect">
        <button type="button" scale="sm" aria-pressed={() => (dialect.get() === "postgres" ? "true" : "false")} onClick={() => dialect.set("postgres")}>PostgreSQL</button>
        <button type="button" scale="sm" aria-pressed={() => (dialect.get() === "mysql" ? "true" : "false")} onClick={() => dialect.set("mysql")}>MySQL</button>
      </div>
      <div aria-live="polite">
        <Render>{() => (
          <CodeBlock
            code={dialect.get() === "postgres" ? ddlPostgres : ddlMysql}
            label={`Generated DDL (${dialect.get() === "postgres" ? "PostgreSQL" : "MySQL"})`}
            language="sql"
          />
        )}</Render>
      </div>
      <p fontSize="sm" muted>
        {() => dialect.get() === "postgres"
          ? "PostgreSQL dialect: string fields compile to TEXT in this schema."
          : "MySQL dialect: string fields compile to VARCHAR(255) in this schema."}
      </p>
    </div>
  );
}

export function ExamplesPage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Examples"
        title="One fixture, source to generated output."
        lead="This walkthrough reuses the same checked-in product fixture shown on the overview. Outputs are generated/verified with the real CCompiler entry point (no database connection)."
      />

      <section panel stack gap="1rem">
        <h2>1. The real fixture (source)</h2>
        <p>Checked-in source: <code>libraries/nectarine/src/config/__fixtures__/schemas/product/</code>.</p>
        <CodeBlock code={productSchemaYaml} label="productSchema.yml" language="yaml" />
        <CodeBlock code={productQueriesYaml} label="productQueries.yml" language="yaml" />
        <CodeBlock code={productApiYaml} label="productAPI.yml" language="yaml" />
      </section>

      <section panel stack gap="1rem">
        <h2>2. Generate with the documented API</h2>
        <p>Run the compiler (public API). This is the same entry point used by the capture script.</p>
        <CodeBlock code={quickstartApi} label="compile with CCompiler" language="js" />
        <CodeBlock code={captureCommand} label="reproduce (workspace)" language="bash" />
        <p fontSize="sm" muted>Provenance: <code>apps/nectarine/demo/capture.mjs</code> imports <code>libraries/nectarine/dist/compiler/compiler.js</code>, compiles the fixture, and prints the JSON used for this page.</p>
      </section>

      <section panel stack gap="1rem">
        <h2>3. Generated output (verified)</h2>
        <p>Pick a SQL dialect for the DDL output. Both outputs were verified from the same fixture.</p>
        <DdlDialectPicker />
        <CodeBlock code={allProductsSql} label="Compiled query SQL (Postgres-style $ binds)" language="sql" />
        <p fontSize="sm" muted>Query compilation emits <code>$N</code> placeholders. The MySQL adapter rewrites them to <code>?</code> at the adapter boundary.</p>
      </section>

      <section panel stack gap="1rem" surface="nectarine-warn" rounded="lg" padding="1.25rem">
        <h2>Migrations (disposable DB only)</h2>
        <p>Schema evolution uses versioned YAML migrations. Running migrations mutates a database; use a disposable/dev database, never production.</p>
        <CodeBlock code={migrationCode} label="applyMigrations" language="js" />
        <p fontSize="sm">Checkout-only note: migration execution requires a running DB and a driver (e.g. <code>pg</code>). The compile/DDL walkthrough above requires no DB.</p>
      </section>
    </DocPage>
  );
}
