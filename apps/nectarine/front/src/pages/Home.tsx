import { ActionButton, ActionLink } from "../components/ActionButton";
import { CodeBlock } from "../components/CodeBlock";
import { Section } from "../components/Section";
import { allProductsSql, ddlMysql, ddlPostgres, productQueriesYaml, productSchemaYaml } from "../content";
import { version } from "virtual:site-version";

export function Home() {
  return (
    <>
      <section hero>
        <div container narrow stack gap="1.5rem" centered>
          <p hero-eyebrow><span badge>YAML-driven query compiler · v{version}</span></p>
          <h1 hero-title>Write YAML.<br />Ship SQL you can read.</h1>
          <p hero-subtitle>
            Nectarine compiles YAML schemas and named queries into SQL/DDL and adapter-ready operations.
            No hard-coded SQL in app code.
          </p>
          <div hero-actions>
            <ActionButton href="/examples" label="See the walkthrough" />
            <ActionLink href="/docs" label="Read the docs" />
          </div>
        </div>
      </section>

      <Section
        eyebrow="Schema to output"
        title="One real YAML schema. Real generated SQL."
        lead="This checked-in product fixture (libraries/nectarine/src/config/__fixtures__/schemas/product/productSchema.yml) is compiled by CCompiler.buildDdl(). The output below is verified by running the real compiler."
      >
        <div grid="2x1" gap="2rem">
          <CodeBlock code={productSchemaYaml} label="productSchema.yml (source)" language="yaml" />
          <div stack gap="1rem">
            <CodeBlock code={ddlPostgres} label="Generated DDL (PostgreSQL)" language="sql" />
            <CodeBlock code={ddlMysql} label="Generated DDL (MySQL)" language="sql" />
          </div>
        </div>
        <p fontSize="sm" muted>
          Same schema, dialect-aware output: PostgreSQL uses <code>TEXT</code>; MySQL uses <code>VARCHAR(255)</code> for the string fields.
        </p>
      </Section>

      <Section surface="surface" eyebrow="Named queries" title="Query YAML compiles to SQL too.">
        <div grid="2x1" gap="2rem">
          <CodeBlock code={productQueriesYaml} label="productQueries.yml (source)" language="yaml" />
          <CodeBlock code={allProductsSql} label="Compiled SQL (Postgres-style $ binds)" language="sql" />
        </div>
        <p fontSize="sm" muted>Compiled via <code>CCompiler.clean_parse()</code> + <code>buildQuery()</code>. The MySQL adapter rewrites <code>$N</code> binds at the adapter boundary.</p>
      </Section>

      <section cta>
        <div container narrow centered stack gap="1.25rem">
          <p><span badge>Next step</span></p>
          <h2>Run the compiler yourself.</h2>
          <p fontSize="md">Use the public API to compile the same fixture, then pass the SQL to an adapter.</p>
          <div row centered gap="1rem" wrap>
            <ActionButton href="/docs" label="Quickstart" />
            <ActionLink href="/examples" label="Walkthrough" />
          </div>
        </div>
      </section>
    </>
  );
}
