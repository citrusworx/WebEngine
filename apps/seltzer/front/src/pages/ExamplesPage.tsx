import { Signal } from "@citrusworx/sigjs";
import { CodeBlock } from "../components/CodeBlock";
import { DocPage } from "../components/DocPage";
import { HttpInspector, type CapturedResponse } from "../components/HttpInspector";
import { PageIntro } from "../components/PageIntro";
import { Render } from "../render";
import { errorRequest, middlewareCode, reproduceCode, routeDefinition, successRequest } from "../content";

const captures: CapturedResponse[] = [
  {
    label: "GET success",
    method: successRequest.method,
    path: successRequest.path,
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
    note: "Handler ran (before:handle present). The trace header was added by a before(\"send\") hook before the builtin send wrote the response."
  },
  {
    label: "POST validation error",
    method: errorRequest.method,
    path: errorRequest.path,
    status: 400,
    statusText: "Bad Request",
    headers: "content-type: application/json",
    body: `{
  "error": "Missing required field: name"
}`,
    note: "The default validate stage enforced contract.body name:string.required. It returned 400 before handle/response/send hooks ran, so there is no trace header."
  },
  {
    label: "POST success (201)",
    method: "POST",
    path: "/api/greetings",
    status: 201,
    statusText: "Created",
    headers: "content-type: application/json\nx-seltzer-trace: before:context > before:route > before:validate > before:handle > before:response > before:send",
    body: `{
  "ok": true,
  "greeting": "Hello, Citrus!",
  "name": "Citrus",
  "trace": [
    "before:context",
    "before:route",
    "before:validate",
    "before:handle",
    "before:response",
    "before:send"
  ]
}`,
    note: "Same pipeline order; the handler returned status 201 with a JSON body."
  }
];

function CapturePicker() {
  const index = Signal(0);
  return (
    <div stack gap="1rem">
      <div row gap="0.5rem" wrap role="group" aria-label="Captured responses">
        {captures.map((c, i) => (
          <button
            type="button"
            scale="sm"
            aria-pressed={() => (index.get() === i ? "true" : "false")}
            onClick={() => index.set(i)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <Render>{() => <HttpInspector capture={captures[index.get()]} />}</Render>
      </div>
    </div>
  );
}

export function ExamplesPage() {
  return (
    <DocPage>
      <PageIntro
        eyebrow="Examples"
        title="A real local JSON endpoint."
        lead="The demo server below is implemented in Seltzer. The captured responses were produced by running it locally (real HTTP over loopback). No cloud resources."
      />

      <section panel stack gap="1rem">
        <h2>1. The Seltzer server</h2>
        <p>The demo registers trace hooks, a GET route, and a POST route with a required <code>name</code> field.</p>
        <CodeBlock code={middlewareCode} label="middleware (before hooks)" language="ts" />
        <CodeBlock code={routeDefinition} label="routes" language="ts" />
      </section>

      <section panel stack gap="1rem">
        <h2>2. Captured HTTP responses</h2>
        <p>Switch between a success, a validation error, and a created response. Method, path, status, headers, and body are shown for each.</p>
        <CapturePicker />
      </section>

      <section panel stack gap="1rem">
        <h2>3. Run it locally</h2>
        <p>Start the live Seltzer endpoint, then make requests. The capture script starts its own ephemeral server and prints the same three responses as JSON.</p>
        <CodeBlock code={reproduceCode} label="local run" language="bash" />
        <p fontSize="sm" muted>
          The site itself is a static Vite SPA. The live endpoint is the local Seltzer demo server (<code>apps/seltzer/demo/server.mjs</code>), not a hosted backend.
        </p>
      </section>
    </DocPage>
  );
}
