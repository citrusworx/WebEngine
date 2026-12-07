// Verified against @citrusworx/seltzer source in this workspace; the published version comes from docs/status.json.
// Captured outputs come from running apps/seltzer/demo/capture.mjs against the
// real Seltzer runtime (node apps/seltzer/demo/capture.mjs).

export const smallestServer = `import { Seltzer } from "@citrusworx/seltzer";
import type { ResponseData } from "@citrusworx/seltzer";

const app = Seltzer.init();

app.route({
  method: "GET",
  path: "/",
  handler: (): ResponseData => ({
    body: [{ message: "Hello World!" }],
  }),
});

app.listen(3000);`;

export const routeDefinition = `app.route({
  method: "GET",
  path: "/api/greetings/:name",
  contract: { resource: "greetings", name: "getGreeting" },
  handler: (ctx) => ({
    body: {
      ok: true,
      greeting: \`Hello, \${ctx.params.name}!\`,
      name: ctx.params.name,
    },
  }),
});

app.route({
  method: "POST",
  path: "/api/greetings",
  contract: {
    resource: "greetings",
    name: "createGreeting",
    body: { name: "string.required" },
  },
  handler: (ctx) => ({
    status: 201,
    body: { ok: true, greeting: \`Hello, \${ctx.body.name}!\` },
  }),
});`;

export const middlewareCode = `function trace(name) {
  return (ctx) => {
    (ctx.locals.trace ??= []).push(name);
  };
}

const app = Seltzer.init({ logger: () => {} });

// before(name, stage) inserts immediately before the named builtin stage.
app.before("context", trace("before:context"));
app.before("route", trace("before:route"));
app.before("validate", trace("before:validate"));
app.before("handle", trace("before:handle"));
app.before("response", trace("before:response"));
app.before("send", (ctx) => {
  trace("before:send")(ctx);
  // mutate ctx.response here (before builtin send writes it)
  const headers = { ...(ctx.response.headers ?? {}) };
  headers["x-seltzer-trace"] = ctx.locals.trace.join(" > ");
  ctx.response = { ...ctx.response, headers };
});`;

export const successRequest = {
  method: "GET",
  path: "/api/greetings/world",
  headers: "(none)",
  body: "(no body)"
};

export const errorRequest = {
  method: "POST",
  path: "/api/greetings",
  headers: "content-type: application/json",
  body: `{}`
};

export const reproduceCode = `# from the workspace root (G:\\CitrusWorx), using the built library dist
node apps/seltzer/demo/server.mjs
# -> Seltzer demo listening on http://127.0.0.1:3131

# in another shell (or use the capture script below):
curl http://127.0.0.1:3131/api/greetings/world

curl -i -X POST http://127.0.0.1:3131/api/greetings \\
  -H "content-type: application/json" \\
  -d "{}"

curl -i -X POST http://127.0.0.1:3131/api/greetings \\
  -H "content-type: application/json" \\
  -d "{\\"name\\":\\"Citrus\\"}"

# capture the same three responses as JSON (starts its own ephemeral server)
node apps/seltzer/demo/capture.mjs`;

export const orderRows = [
  { step: "parse (builtin)", note: "Reads body (JSON or UTF-8 text). Invalid JSON -> 400. Over bodyLimit -> 413. GET/HEAD skip body. Stores raw bytes." },
  { step: "before:context (hook)", note: "Inserted by app.before(\"context\", ...). Runs before the context builtin." },
  { step: "context (builtin)", note: "Normalizes method, path, query, headers onto ctx." },
  { step: "before:route (hook)", note: "Runs before route matching." },
  { step: "route (builtin)", note: "Matches a compiled route + fills params. No match -> 404. Wrong method -> 405 + Allow. Bad % encoding -> 400." },
  { step: "before:validate (hook)", note: "Runs before validation." },
  { step: "validate (builtin)", note: "Enforces .required keys from contract.body (presence only). Missing -> 400. No specs -> no-op. Does not set ctx.valid." },
  { step: "idempotency (builtin)", note: "POST/PATCH + Idempotency-Key only (on by default). May replay or reserve; mismatch/pending -> 422/409." },
  { step: "before:handle (hook)", note: "Runs before the route handler." },
  { step: "handle (builtin)", note: "Calls route.handler(ctx). Handler must return ResponseData." },
  { step: "before:response (hook)", note: "Runs before response normalization." },
  { step: "response (builtin)", note: "Rejects non-ResponseData results with 500 + log line." },
  { step: "before:send (hook)", note: "Runs before send. Can mutate ctx.response (e.g. add headers). Skipped only by the short-circuit rule below." },
  { step: "send (builtin)", note: "Settles idempotency, then writes the HTTP response. Cannot be replaced." }
];
