// Verified against @citrusworx/seltzer source in this workspace; the published version comes from docs/status.json.
// Captured outputs come from running apps/seltzer/demo/capture.mjs against the
// real Seltzer runtime (node apps/seltzer/demo/capture.mjs).

export const installCode = `npm install @citrusworx/seltzer
# or
yarn add @citrusworx/seltzer`;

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

export const successResponse = `HTTP/1.1 200 OK
content-type: application/json
x-seltzer-trace: before:context > before:route > before:validate > before:handle > before:response > before:send

{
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
}`;

export const errorRequest = {
  method: "POST",
  path: "/api/greetings",
  headers: "content-type: application/json",
  body: `{}`
};

export const errorResponse = `HTTP/1.1 400 Bad Request
content-type: application/json

{
  "error": "Missing required field: name"
}`;

export const createdResponse = `HTTP/1.1 201 Created
content-type: application/json
x-seltzer-trace: before:context > before:route > before:validate > before:handle > before:response > before:send

{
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
}`;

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

export const shortCircuitNote = "Any stage/hook may return ResponseData to short-circuit: remaining stages are skipped and the pipeline jumps to the send builtin. User hooks before send are skipped too (the skip rule keeps only the send builtin). The validation 400 below is an example: it returns before handle/response/send hooks run.";

export const contractRows = [
  { name: "status", type: "number (optional)", note: "HTTP status. Defaults to 200." },
  { name: "headers", type: "Record<string,string> (optional)", note: "Response headers. Set Content-Type (any casing) to override the default." },
  { name: "body", type: "unknown (optional)", note: "Objects/arrays/numbers/booleans/null -> JSON. String -> text/plain; charset=utf-8. Buffer/Uint8Array -> application/octet-stream. 204/304/HEAD send no body." }
];

export const routeRows = [
  { name: "method", note: "HTTP method string (e.g. GET, POST)." },
  { name: "path", note: "Path pattern. :param segments are captured and decodeURIComponent-decoded into ctx.params." },
  { name: "handler", note: "(ctx) => ResponseData | Promise<ResponseData>. Must return ResponseData; bare values become 500." },
  { name: "contract", note: "Optional { resource?, name?, body? }. body is YAML-style field specs (e.g. { name: \"string.required\" }) used by the default validate stage." }
];

export const clientHelpers = [
  { name: "client", note: "Default client (30s timeout, no baseUrl, no extra headers, no retries)." },
  { name: "createClient(config)", note: "Build a client with timeout/baseUrl/headers. Per-call options override (timeout, signal, query, allowAbsoluteUrl, baseUrl, headers)." },
  { name: "client.get/head/post/put/patch/delete(endpoint, data?)", note: "One attempt. Non-2xx throws HttpError (status/statusText/headers/body). Timeout -> TimeoutError. Abort -> AbortError. Network -> NetworkError. Bad URL -> UrlError." },
  { name: "HttpError / TimeoutError / AbortError / NetworkError / UrlError", note: "Typed client errors. HttpError carries status/statusText/headers/body." }
];

export const adapterRows = [
  { name: "Seltzer.init(options?)", note: "Create app. Options: bodyLimit, cors, logger, debug, locals, idempotency. Bad cors/bodyLimit/idempotency throws here." },
  { name: "app.route(route)", note: "Register one object route. Returns app." },
  { name: "app.before(name, stage)", note: "Insert a stage before a named builtin. Return ResponseData to short-circuit to send." },
  { name: "app.replace(name, stage)", note: "Replace a builtin stage (not send). before() still inserts ahead of the replacement." },
  { name: "app.listen(port, options?)", note: "Binds Node http.Server (default 127.0.0.1). Returns http.Server. Per-server overrides: locals/cors/bodyLimit/logger/debug/idempotency/host/timeouts/onListening." },
  { name: "app.handler()", note: "No-arg: returns a Node request listener (req,res) for bring-your-own-server. Uses init options; does not set timeouts." },
  { name: "app.adapter(config) / app.handler(config)", note: "Stores { adapter, options } on the app and copies options onto ctx.options (adapter unused inbound). handler(config) is a deprecated alias (one process warning, SELTZER_DEP_HANDLER_CONFIG); see the changelog for removal." }
];
