import { ActionButton, ActionLink } from "../components/ActionButton";
import { CodeBlock } from "../components/CodeBlock";
import { HttpInspector } from "../components/HttpInspector";
import { Section } from "../components/Section";
import { routeDefinition, orderRows, smallestServer } from "../content";
import { version } from "virtual:site-version";

const capabilities = [
  { kicker: "Routes", title: "Object routes, not a chain", body: "Register method + path + handler. The handler returns ResponseData and the runtime writes the HTTP response.", href: "/docs", link: "Route config" },
  { kicker: "Pipeline", title: "Named stages, visible order", body: "parse → context → route → validate → idempotency → handle → response → send. Use before() / replace() instead of hidden middleware.", href: "/docs", link: "Pipeline & middleware" },
  { kicker: "Contracts", title: "ResponseData is the contract", body: "status/headers/body only. Wrong handler returns become 500. The runtime owns writing; ctx.res writes throw.", href: "/docs", link: "Response contract" },
  { kicker: "Client", title: "A small fetch client", body: "createClient() makes one attempt, parses by content type, and throws typed errors (HttpError/Timeout/Abort/Network/Url).", href: "/docs", link: "Client helpers" }
];

export function Home() {
  return (
    <>
      <section hero>
        <div container narrow stack gap="1.5rem" centered>
          <p hero-eyebrow><span badge>Node HTTP runtime · v{version}</span></p>
          <h1 hero-title>Return data.<br />Seltzer writes the response.</h1>
          <p hero-subtitle>
            Seltzer is a small Node HTTP runtime: object routes, <code>ResponseData</code> handlers,
            and a named request pipeline. No Express. No hidden middleware chain.
          </p>
          <div hero-actions>
            <ActionButton href="/examples" label="Run the example" />
            <ActionLink href="/docs" label="Read the docs" />
          </div>
          <div hero-meta>
            <CodeBlock code={smallestServer} label="smallest server" language="ts" copy={false} />
          </div>
        </div>
      </section>

      <Section
        eyebrow="Real route"
        title="A route definition, and the response it produced."
        lead="This GET route was registered in a local Seltzer app, then called with fetch. The response below was captured from the real runtime (apps/seltzer/demo/capture.mjs)."
      >
        <div grid="2x1" gap="2rem">
          <div stack gap="1rem">
            <CodeBlock code={routeDefinition} label="route definition" language="ts" />
            <p fontSize="sm" muted>
              The contract's <code>name: "string.required"</code> is a presence check handled by the default <code>validate</code> stage.
            </p>
          </div>
          <HttpInspector
            capture={{
              label: "GET /api/greetings/world",
              method: "GET",
              path: "/api/greetings/world",
              status: 200,
              statusText: "OK",
              headers: "content-type: application/json\nx-seltzer-trace: before:context > before:route > before:validate > before:handle > before:response > before:send",
              body: `{
  "ok": true,
  "greeting": "Hello, world!",
  "name": "world",
  "trace": [
    "before:context",
    "before:route",
    "before:validate",
    "before:handle",
    "before:response",
    "before:send"
  ]
}`,
              note: "Captured by running node apps/seltzer/demo/capture.mjs (real Seltzer runtime, local loopback, no external network)."
            }}
          />
        </div>
      </Section>

      <Section
        surface="surface"
        eyebrow="Execution order"
        title="Middleware and handler order, verified."
        lead="Seltzer runs named stages. app.before(name, stage) inserts a hook before that builtin stage. The trace shown in the response was recorded by those hooks."
      >
        <div table-scroll tabindex="0" role="region" aria-label="Pipeline execution order">
          <table table striped>
            <thead>
              <tr><th>Step</th><th>What happens</th></tr>
            </thead>
            <tbody>
              {orderRows.map((row) => (
                <tr>
                  <td><code font="source-code-pro" fontSize="sm">{row.step}</code></td>
                  <td>{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p fontSize="sm" muted>
          Short-circuit: a stage/hook that returns <code>ResponseData</code> skips remaining stages and jumps to the <code>send</code> builtin (user hooks before send are skipped too).
        </p>
      </Section>

      <Section eyebrow="The library" title="Small surface, explicit behavior.">
        <div grid="2x2" gap="1.25rem">
          {capabilities.map((item) => (
            <article panel stack gap="0.75rem">
              <p><span badge>{item.kicker}</span></p>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <a href={item.href} fontWeight="600">{item.link} →</a>
            </article>
          ))}
        </div>
      </Section>

      <section cta>
        <div container narrow centered stack gap="1.25rem">
          <p><span badge>Start here</span></p>
          <h2>Run the local endpoint.</h2>
          <p fontSize="md">Start the demo server, hit the JSON endpoint, and compare a success response with a validation error.</p>
          <div row centered gap="1rem" wrap>
            <ActionButton href="/examples" label="Open examples" />
            <ActionLink href="/docs" label="Read the docs" />
          </div>
        </div>
      </section>
    </>
  );
}
