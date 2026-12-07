import { CodeBlock } from "../components/CodeBlock";
import { DocPage } from "../components/DocPage";
import { PageIntro } from "../components/PageIntro";
import { adapterRows, allProductsSql, captureCommand, configLoadCode, ddlMysql, ddlPostgres, installCode, migrationCode, productApiYaml, quickstartApi, showcaseCommand } from "../content";
import { version } from "virtual:site-version";

export function DocsPage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Docs"
        title="Nectarine, from YAML to adapter-ready SQL."
        lead={`Verified against the @citrusworx/nectarine workspace source; published as v${version}. Library-first: no HTTP server, no hard-coded SQL. Adapters are imported from subpaths (peer drivers).`}
      />

      <section panel stack gap="1rem">
        <h2>Install</h2>
        <CodeBlock code={installCode} label="install" language="bash" />
        <p fontSize="sm" muted>Requires Node 18+. MongoDB adapter consumers should use Node 20.19+ (mongodb@7). Drivers are optional peer dependencies.</p>
      </section>

      <section panel stack gap="1rem">
        <h2>Quickstart (public API)</h2>
        <p>Compile a real schema YAML to DDL and a query YAML to SQL. No database connection required.</p>
        <CodeBlock code={quickstartApi} label="compile.mjs" language="js" />
        <p><strong>Expected output (verified):</strong></p>
        <CodeBlock code={ddlPostgres} label="DDL (PostgreSQL)" language="sql" />
        <CodeBlock code={allProductsSql} label="Query SQL" language="sql" />
        <p><strong>Next step:</strong> pass the compiled SQL to an adapter (<code>pg.query(sql, params)</code>) or use <code>createPgAdapterFromConfig(config)</code> with YAML-declared env keys. For MySQL, the adapter rewrites <code>$N</code> binds at the boundary.</p>
      </section>

      <section panel stack gap="1rem">
        <h2>Verified commands</h2>
        <CodeBlock code={captureCommand} label="workspace capture (verified)" language="bash" />
        <CodeBlock code={showcaseCommand} label="workspace showcase (checkout-only)" language="bash" />
        <p fontSize="sm" muted>
          <code>node apps/nectarine/demo/capture.mjs</code> compiles the checked-in product fixture and prints JSON (used to verify the outputs on this site).
          <code> yarn workspace @citrusworx/nectarine example</code> is a checkout workspace script (runs the package showcase; dry-run unless DB env + <code>NECTARINE_EXAMPLE_LIVE=1</code>).
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Config, resources, and API</h2>
        <CodeBlock code={configLoadCode} label="load config" language="js" />
        <p>Resource <code>*API.yml</code> operations can be flattened for Seltzer route wiring (Nectarine stays transport-agnostic):</p>
        <CodeBlock code={productApiYaml} label="productAPI.yml (fixture)" language="yaml" />
        <p fontSize="sm" muted><code>transport.server: seltzer</code> is supported in config. Nectarine does not import Seltzer and does not generate routes.</p>
      </section>

      <section panel stack gap="1rem">
        <h2>Schema options / dialects</h2>
        <div table-scroll tabindex="0" role="region" aria-label="Schema and dialect notes">
          <table table striped>
            <thead><tr><th>Topic</th><th>Support</th></tr></thead>
            <tbody>
              <tr><td>DDL dialects</td><td><code>buildDdl(parsed, "postgres")</code> and <code>buildDdl(parsed, "mysql")</code> (verified). Postgres emits <code>TEXT</code>; MySQL emits <code>VARCHAR(255)</code> for string fields in this fixture.</td></tr>
              <tr><td>Query binds</td><td>Compiler emits Postgres-style <code>$1</code> / <code>$N</code> placeholders. MySQL adapter rewrites to <code>?</code> (and JSON casts) at the boundary.</td></tr>
              <tr><td>Query YAML</td><td>Named get/create/update/delete (and Blackwater <code>type: SELECT</code>) with <code>where</code> fragment grammar (operators like <code>eq/gt/lt/...</code>), <code>fn: now</code>, JSONB binds/casts (allowlisted).</td></tr>
              <tr><td>Identifiers</td><td>Mixed-case identifiers are quoted in emitted SQL to avoid Postgres lowercasing.</td></tr>
              <tr><td>MongoDB</td><td>Config/adapter support exists; SQL DDL/query compilation is the relational compiler path (Postgres/MySQL adapters).</td></tr>
            </tbody>
          </table>
        </div>
        <CodeBlock code={ddlMysql} label="Same schema compiled for MySQL" language="sql" />
      </section>

      <section panel stack gap="1rem">
        <h2>Adapters</h2>
        <div table-scroll tabindex="0" role="region" aria-label="Adapters">
          <table table striped>
            <thead><tr><th>Import</th><th>Peer</th><th>Notes</th></tr></thead>
            <tbody>
              {adapterRows.map((r) => (<tr><td><code font="source-code-pro" fontSize="sm">{r.name}</code></td><td><code>{r.peer}</code></td><td>{r.note}</td></tr>))}
            </tbody>
          </table>
        </div>
        <p fontSize="sm" muted>Adapters are not re-exported from the package root; import subpaths so compiler-only installs do not load drivers.</p>
      </section>

      <section panel stack gap="1rem">
        <h2>Migrations</h2>
        <p>Nectarine supports versioned YAML migrations with a ledger. Run against a disposable/dev database only (migrations mutate schema/data).</p>
        <CodeBlock code={migrationCode} label="applyMigrations (Postgres)" language="js" />
        <p fontSize="sm" muted>
          Uses <code>applyMigrations</code> + <code>loadMigrationDocuments</code> from <code>@citrusworx/nectarine/migrate</code>. Supports gated ALTER operations from versioned migration YAML; additive <code>ADD COLUMN IF NOT EXISTS</code> can run for new fields. Always use a disposable database when testing migrations.
        </p>
      </section>
    </DocPage>
  );
}
