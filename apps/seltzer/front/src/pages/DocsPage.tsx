import { CodeBlock } from "../components/CodeBlock";
import { DocPage } from "../components/DocPage";
import { PageIntro } from "../components/PageIntro";
import { adapterRows, clientHelpers, contractRows, installCode, orderRows, reproduceCode, routeRows, smallestServer, shortCircuitNote } from "../content";

export function DocsPage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Docs"
        title="Seltzer, verified against the source."
        lead="Checked against @citrusworx/seltzer v0.11.0 source in this workspace (libraries/seltzer/src). Node 18+, no runtime dependencies. The outbound client uses global fetch."
      />

      <section panel stack gap="1rem">
        <h2>Install and smallest runnable server</h2>
        <CodeBlock code={installCode} label="install" language="bash" />
        <CodeBlock code={smallestServer} label="server.ts" language="ts" />
        <p>
          <code>Seltzer.init()</code> creates an app. <code>app.route()</code> registers an object route.
          <code> app.listen(port)</code> binds a Node <code>http.Server</code> (default host <code>127.0.0.1</code>) and returns it.
        </p>
        <div table-scroll tabindex="0" role="region" aria-label="Install notes">
          <table table striped>
            <thead><tr><th>Aspect</th><th>Published package</th><th>Workspace checkout</th></tr></thead>
            <tbody>
              <tr><td>Package</td><td><code>@citrusworx/seltzer</code> (npm). Source README currently states 0.10.0 in its install snippet.</td><td>Package manifest is <code>0.11.0</code>; source exports include idempotency APIs. Use the workspace build (<code>yarn workspace @citrusworx/seltzer build</code>).</td></tr>
              <tr><td>Runtime</td><td>Prebuilt <code>dist</code>.</td><td>Run from <code>dist</code> (present in this checkout) or rebuild with TypeScript.</td></tr>
              <tr><td>Demo</td><td>Not published as a site.</td><td>Runnable demo: <code>node apps/seltzer/demo/server.mjs</code> (imports <code>libraries/seltzer/dist/index.js</code>).</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section panel stack gap="1rem">
        <h2>Route configuration</h2>
        <div table-scroll tabindex="0" role="region" aria-label="Route fields">
          <table table striped>
            <thead><tr><th>Field</th><th>Meaning</th></tr></thead>
            <tbody>
              {routeRows.map((r) => (<tr><td><code>{r.name}</code></td><td>{r.note}</td></tr>))}
            </tbody>
          </table>
        </div>
        <p fontSize="sm" muted>
          Routes are compiled (path params become a regex). Matching prefers more static segments, then fewer params, then longer paths; ties keep registration order.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Response contract</h2>
        <p>Handlers return <code>ResponseData</code>. The runtime writes the HTTP response. There is no <code>ctx.json</code>/<code>ctx.send</code>; calling them throws. Writing <code>ctx.res</code> (writeHead/end/setHeader/assignment) throws.</p>
        <div table-scroll tabindex="0" role="region" aria-label="ResponseData fields">
          <table table striped>
            <thead><tr><th>Field</th><th>Type</th><th>Behavior</th></tr></thead>
            <tbody>
              {contractRows.map((r) => (<tr><td><code>{r.name}</code></td><td>{r.type}</td><td>{r.note}</td></tr>))}
            </tbody>
          </table>
        </div>
        <p fontSize="sm" muted>
          A bare/wrong handler return (not ResponseData) becomes 500 and is logged with route and value. Thrown errors become 500 <code>{`{ error: "Internal Server Error" }`}</code> (no stack in body); <code>debug: true</code> adds stack to the log only.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Pipeline and middleware</h2>
        <p>
          Named pipeline: <code>parse → context → route → validate → idempotency → handle → response → send</code>.
          No <code>app.use</code> chain. Use <code>before(name, stage)</code> to insert before a builtin, or <code>replace(name, stage)</code> to swap a builtin (<code>send</code> cannot be replaced).
        </p>
        <div table-scroll tabindex="0" role="region" aria-label="Pipeline stages">
          <table table striped>
            <thead><tr><th>Step</th><th>Responsibility</th></tr></thead>
            <tbody>{orderRows.map((r) => (<tr><td><code font="source-code-pro" fontSize="sm">{r.step}</code></td><td>{r.note}</td></tr>))}</tbody>
          </table>
        </div>
        <p fontSize="sm" muted>{shortCircuitNote}</p>
      </section>

      <section panel stack gap="1rem">
        <h2>Adapters / server</h2>
        <div table-scroll tabindex="0" role="region" aria-label="App methods">
          <table table striped>
            <thead><tr><th>API</th><th>Behavior</th></tr></thead>
            <tbody>{adapterRows.map((r) => (<tr><td><code font="source-code-pro" fontSize="sm">{r.name}</code></td><td>{r.note}</td></tr>))}</tbody>
          </table>
        </div>
        <p fontSize="sm" muted>
          Bring-your-own server: <code>https.createServer(tlsOptions, app.handler())</code>. The no-arg listener runs the same pipeline; the host owns timeouts. <code>handleRequest</code> is private.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Client helpers</h2>
        <div table-scroll tabindex="0" role="region" aria-label="Client helpers">
          <table table striped>
            <thead><tr><th>API</th><th>Behavior</th></tr></thead>
            <tbody>{clientHelpers.map((r) => (<tr><td><code font="source-code-pro" fontSize="sm">{r.name}</code></td><td>{r.note}</td></tr>))}</tbody>
          </table>
        </div>
        <p fontSize="sm" muted>
          No retries. No stored idempotency keys on the client. Object bodies encode as JSON; strings as text; Uint8Array/Buffer as bytes; <code>undefined</code> sends no body. Query values are encoded with URLSearchParams; <code>null</code>/<code>undefined</code> omitted.
        </p>
      </section>

      <section panel stack gap="1rem">
        <h2>Reproduce the local example</h2>
        <CodeBlock code={reproduceCode} label="reproduce" language="bash" />
        <p fontSize="sm" muted>
          The demo server binds <code>127.0.0.1:3131</code> by default and exposes <code>GET /api/greetings/:name</code> and <code>POST /api/greetings</code>. <code>capture.mjs</code> starts an ephemeral server, makes real requests, and prints the captured responses.
        </p>
      </section>
    </DocPage>
  );
}
