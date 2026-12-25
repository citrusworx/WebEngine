# @citrusworx/seltzer

Small Node HTTP runtime: object routes, `ResponseData` handlers, and a named request pipeline. Built on Node’s `http` module. No Express. WebEngine and Nectarine are optional, not required. What this package will not grow is [Non-goals](#non-goals).

Requires Node 24+ in this source tree. No runtime dependencies. The outbound client uses global `fetch` only. npm `latest` is `0.12.1`, a docs-only patch over the published 0.12.x line that still declares `engines.node >=18` and keeps the deprecated `handler(config)` alias.

## Install

```bash
npm install @citrusworx/seltzer@0.13.0
```

Documented version: `0.13.0`.

This README describes the source tree (`0.12.0` manifest plus pending `0.13.0` minor changesets). npm `latest` is **0.12.1** (published 2026-12-04), a docs-only patch that still carries the deprecated `handler(config)` alias and `engines.node >=18`; the source-tree alias removal and Node 24+ floor ship in the next cut.

## Names this README checks

<!-- seltzer-docs-drift -->

| Name | Kind |
| --- | --- |
| `Seltzer` | export |
| `client` | export |
| `createClient` | export |
| `generateRoutes` | export |
| `validationError` | export |
| `response` | export |
| `HttpError` | export |
| `TimeoutError` | export |
| `AbortError` | export |
| `NetworkError` | export |
| `UrlError` | export |
| `UnboundOperationsError` | export |
| `host` | listen option |
| `bodyLimit` | listen option |
| `headersTimeout` | listen option |
| `requestTimeout` | listen option |
| `keepAliveTimeout` | listen option |
| `cors` | listen option |
| `logger` | listen option |
| `debug` | listen option |
| `locals` | listen option |
| `onListening` | listen option |
| `origin` | cors option |
| `methods` | cors option |
| `headers` | cors option |
| `credentials` | cors option |
| `maxAge` | cors option |
| `allowAbsoluteUrl` | client option |
| `timeout` | client option |
| `signal` | client option |
| `query` | client option |
| `handler` | app method |
| `adapter` | app method |
| `DEFAULT_BODY_LIMIT_BYTES` | export |
| `DEFAULT_LISTEN_HOST` | export |
| `DEFAULT_HEADERS_TIMEOUT_MS` | export |
| `DEFAULT_REQUEST_TIMEOUT_MS` | export |
| `DEFAULT_KEEP_ALIVE_TIMEOUT_MS` | export |
| `DEFAULT_IDEMPOTENCY_TTL_MS` | export |
| `idempotency` | init and listen option |
| `ttlMs` | idempotency option |
| `store` | idempotency option |
| `scope` | idempotency option |
| `IdempotencyStore` | export |
| `MemoryIdempotencyStore` | export |
| `maxRecords` | memory store option |
| `maxPendingRecords` | memory store option |
| `maxCachedResponseBytes` | memory store option |

<!-- /seltzer-docs-drift -->

## Usage

```ts
import { Seltzer } from "@citrusworx/seltzer";
import type { ResponseData } from "@citrusworx/seltzer";

const app = Seltzer.init();

app.route({
    method: "GET",
    path: "/",
    handler: (): ResponseData => ({
        body: [{ message: "Hello World!" }],
    }),
});

app.route({
    method: "POST",
    path: "/items",
    handler: (ctx): ResponseData => ({
        status: 201,
        headers: { "X-Created": "1" },
        body: { ok: true, path: ctx.path },
    }),
});

app.listen(3000);
```

Handlers return `ResponseData` (`{ status?, headers?, body? }`). The runtime writes the HTTP response. There is no `ctx.json` or `ctx.send` helper; calling either throws. Writing `ctx.res` (`writeHead`, `end`, `setHeader`, assignment) throws. Bare objects, arrays, and strings are not wrapped — return `{ body: ... }`. A wrong return is **500** and is logged with the route and the returned value.

`status` defaults to `200`. It must be an integer HTTP status in Node's supported range. Header names and values are validated before bytes are sent. Objects, arrays, numbers, booleans, and `null` are JSON with `Content-Type: application/json`. Strings are `text/plain; charset=utf-8`. `Buffer` and `Uint8Array` are raw bytes with `Content-Type: application/octet-stream`. Set `headers["Content-Type"]` (any casing) to override. Status **204** and **304**, and **HEAD** requests, send no body. A thrown error, invalid status/header, or response serialization failure is **500** `{ error: "Internal Server Error" }` with no message and no stack. The error is logged. Pass `listen(port, { debug: true })` to include the stack in that log only. `logger` defaults to `console.error`.

`listen` returns the Node `http.Server`. The default bind is `127.0.0.1`. Pass `host: "0.0.0.0"` (or `"::"`) to accept connections from other machines. Header, request, and keep-alive timeouts default to 20s, 30s, and 5s (`0` disables that timer). `headersTimeout` bounds receiving complete headers; `requestTimeout` bounds receiving the whole request including the body; neither caps how long a handler runs after the body is read. Node checks these timers on `server.connectionsCheckingInterval` (default 30s), so a stalled client receives Node's `408 Request Timeout` on the next check. See [Host lifecycle, deadlines, and TLS](#host-lifecycle-deadlines-and-tls).

`init` and `listen` accept `locals` (available on `ctx.locals`), `bodyLimit`, `cors`, `logger`, `debug`, and `idempotency`. A field passed to `listen` replaces the `init` value for that server. An omitted field keeps the `init` value. `cors` is replaced as a whole object, not merged field by field. `idempotency` is off unless you pass an idempotency object. That object enables the builtin stage and overrides `scope`, `ttlMs`, and `store` one field at a time. CORS is off unless `cors` is set. When it is set, CORS headers and an `OPTIONS` 204 preflight run before the pipeline. Request bodies default to 1 MB (`bodyLimit: 0` is unlimited). `credentials: true` requires a specific `origin`; combining it with `"*"` or omitting `origin` throws at `init` when you pass it there, and at `listen` when that call passes it. `host`, the port, and the three timeouts stay on `listen`. They are not `init` options.

## Bring your own server

`app.handler()` with no arguments returns a Node request listener, `(req, res) => void`. `listen` is that listener on an `http.Server` Seltzer creates, plus the loopback bind and the timeout defaults. Call `handler()` when the host already has a server, including TLS:

```ts
import https from "node:https";
import {
    Seltzer,
    DEFAULT_HEADERS_TIMEOUT_MS,
    DEFAULT_KEEP_ALIVE_TIMEOUT_MS,
    DEFAULT_REQUEST_TIMEOUT_MS,
} from "@citrusworx/seltzer";

const app = Seltzer.init({
    cors: { origin: "https://app.example" },
    bodyLimit: 1_048_576,
});

app.route({
    method: "GET",
    path: "/",
    handler: () => ({ body: { ok: true } }),
});

const server = https.createServer(tlsOptions, app.handler());
server.headersTimeout = DEFAULT_HEADERS_TIMEOUT_MS;
server.requestTimeout = DEFAULT_REQUEST_TIMEOUT_MS;
server.keepAliveTimeout = DEFAULT_KEEP_ALIVE_TIMEOUT_MS;
server.listen(443, "127.0.0.1");
```

The same listener works on `http.createServer(app.handler())`. It runs the same pipeline as `listen` (`parse` → `context` → `route` → `validate` → `idempotency` → `handle` → `response` → `send`), including the body limit, CORS / `OPTIONS` 204, `logger`, `debug`, idempotency, and strict `ResponseData` checks. Routes registered after `handler()` still run. The listener reads `bodyLimit`, `cors`, `logger`, `debug`, `locals`, and `idempotency` from `init`. It does not read a later `listen` override, and it does not set timeouts.

`handleRequest` stays private. There is no method that accepts an already-built `http.Server`. Pass the listener into `http.createServer` or `https.createServer` instead.

A host-owned server owns its timeouts. Seltzer does not change them. Copy the defaults above when you want the same 20s / 30s / 5s timers `listen` applies. `0` disables that timer on `listen`; on your server, assign `0` yourself. `server.close()` is also yours.

## Host lifecycle, deadlines, and TLS

- **Receiving deadlines vs handler deadlines.** `headersTimeout`, `requestTimeout`, and `keepAliveTimeout` are Node HTTP server timers. `headersTimeout` limits receiving complete request headers; `requestTimeout` limits receiving the entire request including the body; `keepAliveTimeout` limits an idle keep-alive socket between requests. Node evaluates them on `server.connectionsCheckingInterval` (default 30,000 ms), so an incomplete request receives Node's `408 Request Timeout` on the next check. Once the request body has been read, Seltzer has no handler execution timeout: a handler may run longer than `requestTimeout` and still return its response. Put any handler deadline in the handler or host.
- **Graceful drain.** On Node 24, `server.close(callback)` stops accepting new connections, closes connections that are idle at that moment, and waits for in-flight requests. A connection that becomes idle after `close()` (for example, the response to the last in-flight request) can keep the callback waiting until it closes; call `server.closeIdleConnections()` once active work finishes to release it. `server.closeAllConnections()` forces every connection closed. The host owns signal handling and shutdown ordering.
- **Cancellation.** If a client disconnects while `parse` is reading the body, the pipeline stops quietly: no server error log and no 500. If a handler is already running when the client disconnects, Seltzer does not cancel the handler; it runs to completion. With idempotency enabled, the completed response is stored before the wire write so a retry can replay it. Writing is skipped when the socket is already destroyed. Cooperative cancellation inside a handler is up to the application.
- **TLS.** `listen` serves plain HTTP only. TLS is host-owned: pass `app.handler()` to `https.createServer(tlsOptions, app.handler())` and assign the three server timeouts yourself (see the recipe above). Seltzer does not read certificates or TLS options.

`app.adapter(config)` stores `{ adapter, options }` and returns the app. `options` is copied onto `ctx.options`. `adapter` is unused inbound. Last call wins. That call is not a request listener. KiwiPress uses it to stash a base URL. It does not mount HTTP.

`app.handler(config)` was **removed from this source tree** for the next minor cut (`0.13.0`). It was a deprecated alias of `adapter(config)`, documented for removal in the next minor after 0.10.0; 0.11.0, 0.12.0, and published 0.12.1 still shipped it, so removal lands in the next minor. Use `app.adapter(config)` to store `{ adapter, options }`; that works on both published 0.12.1 and this source tree. `app.handler()` takes no arguments and returns the request listener.

`handleRequest` stays private. There is no method that accepts an already-built `http.Server`. Pass the listener into `http.createServer` or `https.createServer` instead.

No-arg `app.handler()` and `app.adapter(config)` shipped in 0.10.0. The 0.9.0 tarball named the options stash `handler(config)` and had no no-arg listener.

## Pipeline

Each request runs through a named pipeline:

`parse` → `context` → `route` → `validate` → `idempotency` → `handle` → `response` → `send`

| Stage | Responsibility |
| --- | --- |
| `parse` | Read the body (JSON or raw UTF-8 string). Invalid JSON → 400. Empty body → `undefined`. Over `bodyLimit` → 413. GET/HEAD skip the body. Non-JSON content types are not 415. Keeps the raw bytes for the idempotency fingerprint. |
| `context` | Set `method`, `path`, `query`, and `headers` on ctx. |
| `route` | Match a registered route and fill `params` (`decodeURIComponent`). No path match → 404. Known path, wrong method → 405 + `Allow`. Malformed `%` encoding in a param → 400. |
| `validate` | If `ctx.route.contract.body` has `.required` keys, they must be present and non-empty on `ctx.body`. That is presence only (a number counts). Failure → 400 `{ error: "Missing required field: …" }` or `{ error: "Request body must be an object" }`. No specs → no-op. Does not set `ctx.valid` and does not change `ctx.body`. |
| `idempotency` | POST and PATCH with `Idempotency-Key`. Replay a stored response, or reserve the key before `handle`. Other methods and requests without the header skip this stage. |
| `handle` | Call the matched handler. Handlers must return `ResponseData`. |
| `response` | Reject non-`ResponseData` handler results with 500 and a log line. |
| `send` | Prepare and validate the wire response, store or release the idempotency reservation, then write via `send()`. Cannot be replaced. |

`before(name, stage)` inserts immediately before a named builtin. `replace(name, stage)` swaps that builtin. `replace("send")` throws: the runtime is the only writer. Returning `ResponseData` from a stage skips the rest of the pipeline and jumps to the builtin `send`; intervening hooks, including `before("send")`, do not run on that short-circuit. Any other returned value is 500. Stages mutate the shared context in place; return `void`/`undefined` to continue.

```ts
import { Seltzer } from "@citrusworx/seltzer";
import type { ResponseData, Stage } from "@citrusworx/seltzer";

const requireAuth: Stage = (ctx) => {
    if (!ctx.headers.authorization) {
        return { status: 401, body: { error: "Unauthorized" } };
    }
};

const app = Seltzer.init({ idempotency: false }).before("idempotency", requireAuth);
// Optional: app.replace("validate", customValidate);

app.route({
    method: "GET",
    path: "/secret",
    handler: (): ResponseData => ({ body: { ok: true } }),
});
```

Hand-written routes can declare the same field specs the default validator understands (`email: string.required` means “present and non-empty”):

```ts
app.route({
    method: "POST",
    path: "/api/waitlist",
    contract: {
        resource: "waitlist",
        name: "joinWaitlist",
        body: { name: "string", email: "string.required" },
    },
    handler: (): ResponseData => ({ status: 201, body: { ok: true } }),
});
```

`init().route().listen()` is the supported shape. A route with `contract.body` `.required` keys turns on presence checks. `listen` binds `127.0.0.1`, applies the default timeouts and the 1 MB body limit, and leaves CORS off until you pass `cors`.

## Idempotency

The `idempotency` stage is explicit opt-in. It runs after `validate` and before `handle` only when `init` or `listen` receives an idempotency object. `before("idempotency", …)` and `replace("idempotency", …)` target it like any other named stage. Put authentication / authorization in `before("idempotency", …)`, then resolve the replay scope from that authenticated context.

It applies only to **POST** and **PATCH** requests that send an `Idempotency-Key` header. GET, PUT, DELETE, and requests without the header run as they always have. A key must be 1–255 characters; anything else is **400** `{ error: "Idempotency-Key must be 1-255 characters" }` and does not reserve the key. If enabled idempotency reaches the stage without a resolved scope, the response is **500** `{ error: "Idempotency scope was not resolved" }`.

The storage key includes a schema marker, tenant ID when present, principal ID, method, route pattern when available (otherwise path), and the client `Idempotency-Key`. It does not store credential strings or raw tokens. The request fingerprint includes its own version, method, route pattern, path, a canonical query string including duplicate parameters, normalized media type, and SHA-256 of the raw body bytes (`node:crypto`). Bodies are not JSON-normalized: `{"a":1}` and `{"a": 1}` are different requests. Query parameter order does not matter.

| Situation | Result |
| --- | --- |
| Same key, same body, first request finished | Stored response, plus `Idempotent-Replayed: true`. The handler does not run again. |
| Same key, same body, first request still in flight | **409** `{ error: "Idempotency key is already in progress" }` |
| Same key, different body (in flight or finished) | **422** `{ error: "Idempotency key was used with a different request body" }` |

Finished responses with status **200–499** are stored, including a handler **4xx**, except **401**, **403**, and **429**, which release the key so a corrected credential or a later retry is not answered from a cached denial. **5xx** responses, thrown errors, invalid status/header values, and serialization failures are not stored: the key is released so the client can retry. A validation **400** happens in `validate`, before this stage, so it does not consume the key. The reservation is completed in `send` only after the response has been serialized and validated. On the normal fall-through path, `before("send")` hooks are part of the cached response; on a stage short-circuit, the pipeline jumps directly to builtin `send` and skips those hooks. Replay adds `Idempotent-Replayed` on the way out. That header is not part of the stored response. `Buffer` and `Uint8Array` bodies are copied and replayed as bytes.

Records live for 24 hours (`DEFAULT_IDEMPOTENCY_TTL_MS`). Completing a response starts a fresh window. The in-flight lock uses the same TTL, so a request that never finishes does not hold the key forever. The default store is `MemoryIdempotencyStore`, one per app: a `Map` with lazy expiry and bounded admission controls (`maxRecords: 10000`, `maxPendingRecords: 1000`, `maxCachedResponseBytes: 1048576`). It sweeps expired records before capacity rejection, never evicts live pending reservations, and never silently evicts live completed records. Capacity is **503** `{ error: "Idempotency store capacity exceeded" }`. Responses larger than the cached-response limit are not stored or replayed. The store does not schedule a timer, so cached responses do not keep the process alive. Postgres or Redis can replace it. `begin` must be atomic for a key.

```ts
import { Seltzer, MemoryIdempotencyStore, type IdempotencyStore } from "@citrusworx/seltzer";

const store: IdempotencyStore = new MemoryIdempotencyStore();

const app = Seltzer.init({
    idempotency: {
        scope: (ctx) => ({ principalId: ctx.headers.authorization ?? "public" }),
        ttlMs: 60_000,
        store,
    },
});

// This server turns the stage off. app.handler() still uses init.
app.listen(3000, { idempotency: false });
```

`listen({ idempotency: { ttlMs } })` keeps the init `store` when `store` is omitted, and the other way around. `false` disables it for that server. Omit the option to keep the init setting. `init({ idempotency: false })` then `listen({ idempotency: { ttlMs } })` turns it back on for that server.

```ts
interface IdempotencyStore {
    begin(key: string, fingerprint: string, ttlMs: number): Promise<
        | { outcome: "started"; leaseToken: string }
        | { outcome: "pending" }
        | { outcome: "mismatch" }
        | { outcome: "capacity" }
        | { outcome: "replay"; response: { status: number; headers?: Record<string, string>; body?: unknown } }
    >;
    complete(key: string, fingerprint: string, leaseToken: string, response: { status: number; headers?: Record<string, string>; body?: unknown }): Promise<void>;
    release(key: string, fingerprint: string, leaseToken: string): Promise<void>;
}
```

`begin` either inserts the in-flight reservation or returns the record already stored. Do not await between the read and the insert. `complete` stores a finished response. `release` drops an in-flight reservation. Both must verify the fingerprint and lease token, and stale completion / release after expiry must not affect a newer reservation. If `complete` throws, the error is logged and the reservation is released; the HTTP response is still sent.

The outbound client does not retry and does not replay. Put `Idempotency-Key` on the request yourself when you call again.

## Richer validation (`replace("validate")`)

Seltzer does not depend on Zod, or on any schema library. Install one in the app if you want it, then swap the builtin. `replace("validate", stage)` **removes** the `.required` checks. The replacement receives `ctx` after `parse`, `context`, and `route`.

- Return `undefined` to continue.
- Return `validationError(issues)` for the standard 400: `{ error: "Validation failed", issues: [{ path, message }] }`. `path` is `(string | number)[]` (`[]`, `["email"]`, `["items", 0, "qty"]`), the same shape as Zod's `issue.path`. A string is not a path.
- Put parsed values on `ctx.valid` (`{ body?, params?, query? }`). Leave `ctx.body`, `ctx.params`, and `ctx.query` as the raw pipeline input.
- Any other return is 500 and is logged. A throw is 500 `{ error: "Internal Server Error" }` with no message, and is logged (`debug: true` adds the stack to the log only).

`Route.contract` and `generateRoutes` carry YAML strings (`email: "string.required"`), not schemas. Dispatch inside the replacement on `` `${ctx.route.method} ${ctx.route.path}` `` (the pattern, not `ctx.path`) or on `ctx.route.contract.name`. A route with no schema should return `undefined`.

```ts
import { z } from "zod"; // application dependency — not a dependency of @citrusworx/seltzer
import { Seltzer, validationError, type ResponseData } from "@citrusworx/seltzer";

const JoinWaitlist = z.object({
    email: z.string().email(),
    name: z.string().optional(),
});

const app = Seltzer.init().replace("validate", (ctx) => {
    const parsed = JoinWaitlist.safeParse(ctx.body);
    if (!parsed.success) {
        return validationError(
            parsed.error.issues.map((issue) => ({
                path: issue.path.filter(
                    (part): part is string | number =>
                        typeof part === "string" || typeof part === "number",
                ),
                message: issue.message,
            })),
        );
    }

    ctx.valid = { body: parsed.data };
});

app.route({
    method: "POST",
    path: "/api/waitlist",
    handler: (ctx): ResponseData => ({
        status: 201,
        body: ctx.valid?.body,
    }),
});
```

`ctx.body` is still the raw parsed JSON. `ctx.valid.body` is the schema output. The default stage never fills `ctx.valid`.

## Outbound HTTP `client`

`client` is a small global-`fetch` wrapper. It does not retry, and it does not load `undici`. `createClient({ timeout, baseUrl, headers, decode })` builds another client; `client` is `createClient()` with a 30s timeout (`DEFAULT_CLIENT_TIMEOUT_MS`, the same number as the server `requestTimeout`). `options.timeout` overrides that per call. `0` disables the timer. Without `decode`, client methods return `unknown`; with `decode`, Seltzer parses by content type first, then calls your application decoder for successful responses only.

```ts
import { client, createClient, HttpError, TimeoutError, AbortError, NetworkError } from "@citrusworx/seltzer";

const posts = await client.get({
    path: "/posts",
    endpoint: "/posts",
    options: {
        baseUrl: "https://example.com/wp-json/wp/v2",
        headers: { Authorization: "Bearer …" },
    },
});

await client.post(
    { path: "/posts", endpoint: "/posts", options: { baseUrl } },
    { title: "Hello" },
);

const api = createClient({ baseUrl: "http://127.0.0.1:3000/api/v1", timeout: 5_000 });
await api.get({ path: "users", endpoint: "users" });
```

```ts
type User = { id: string };

const users = createClient({
    baseUrl: "http://127.0.0.1:3000/api/v1",
    decode: (body): User[] => {
        if (!Array.isArray(body)) throw new TypeError("Expected users array");
        return body.map((item) => {
            const candidate = item as { id?: unknown } | null;
            if (typeof candidate !== "object" || candidate === null || typeof candidate.id !== "string") {
                throw new TypeError("Expected user id");
            }
            return { id: candidate.id };
        });
    },
});
```

- URL join keeps one slash at the boundary and keeps a base path (`/api/v1` + `users` → `/api/v1/users`).
- An absolute `path` throws `UrlError` unless `options.allowAbsoluteUrl` is set.
- `options.query` is encoded (`null` / `undefined` omitted, arrays repeat the key).
- Non-2xx throws `HttpError` (`status`, `headers`, parsed `body`).
- `decode` runs only for successful responses and should validate before returning typed data. Decoder errors propagate to the caller.
- A deadline throws `TimeoutError`. The caller's `signal` throws `AbortError` (it wins if both fire). A dropped connection throws `NetworkError`.
- JSON (`application/json` and `+json`) is parsed. `text/*` is a string. Anything else is a `Uint8Array`. No Content-Type sniffs JSON, then a string. `204`, `205`, and `HEAD` are `undefined`.
- Objects are sent as JSON, strings as text, `Uint8Array` / `Buffer` as bytes.
- Put `Idempotency-Key` in `headers` when the server should replay a POST or PATCH. The client still makes one attempt. It does not store or retry.

## Generate routes from `ApiOperation[]`

`generateRoutes(operations, { execute })` maps a flat operation list onto object-based `Route`s. You can build that list by hand — no YAML compiler required.

```ts
import { Seltzer, generateRoutes, type ApiOperation, type ResponseData } from "@citrusworx/seltzer";

const operations: ApiOperation[] = [
    {
        resource: "product",
        crud: "read",
        name: "allProducts",
        method: "GET",
        path: "/api/products",
        query: "allProducts",
    },
    {
        resource: "product",
        crud: "read",
        name: "productById",
        method: "GET",
        path: "/api/products/:id",
        query: "productById",
    },
    {
        resource: "waitlist",
        crud: "create",
        name: "joinWaitlist",
        method: "POST",
        path: "/api/waitlist",
        query: "joinWaitlist",
        body: { name: "string", email: "string.required" },
    },
];

const app = Seltzer.init();
const products = [
    { id: "stinkrat", name: "StinkRat" },
    { id: "daw", name: "DAW" },
];

for (const route of generateRoutes(operations, {
    execute: ({ query, params, body }) => {
        if (query === "productById") {
            return products.find((item) => item.id === params.id) ?? null;
        }
        if (query === "joinWaitlist") {
            return { ok: true, email: (body as { email?: string }).email };
        }
        return products;
    },
    notFound: (): ResponseData => ({ status: 404, body: { error: "Not found" } }),
})) {
    app.route(route);
}
```

- `query` is a named-query key passed to `execute`, not the HTTP search string (`ctx.query`).
- `generateRoutes` copies `resource`, `name`, and `body` field specs onto `Route.contract`. The default `validate` stage enforces `.required` keys and still leaves `ctx.valid` unset; reads with no body specs stay a no-op. A replacement that dispatches on `contract.name` does not also run those presence checks.
- Handlers read `ctx.params` / `ctx.query` / `ctx.body`, call host `execute`, and return `ResponseData`.
- `execute` may return a payload (`{ body }`), `response({ status?, headers?, body? })` to send as-is, or `null`/`undefined` (default 404). Unbranded `{ body }` / `{}` objects are treated as payloads.
- Static-prefix paths (`/catalog/:catalog`, `/slug/:slug`) register before `:id`. `matchRoute` also prefers the most specific match, so `/items/new` wins over `/items/:id` regardless of registration order.
- Route registration is append-only. Exact duplicate method + path registrations are allowed; the first wins and later duplicates are shadowed. Method matching is case-sensitive, trailing slashes are distinct, and repeated parameter names keep the last captured value in `ctx.params`.

- `handlers[name]` binds that operation. `execute` binds every selected name the map does not set. A name with neither throws `UnboundOperationsError` at `generateRoutes` time (`name method path`, one per line). `unbound: "notImplemented"` registers those routes as 501 `{ error: "Not Implemented" }` instead. `filter` drops operations before that check. A named handler wins over `execute`.

### YAML → `listApiOperations` → `generateRoutes` → `listen`

Seltzer does not import Nectarine. Flatten elsewhere and pass the array. `listApiOperations` output is the same shape as `ApiOperation`.

```ts
import { listApiOperations, loadYaml } from "@citrusworx/nectarine/config";
import { Seltzer, generateRoutes, response, validationError } from "@citrusworx/seltzer";

const operations = listApiOperations("product", loadYaml("./productAPI.yml"));
const documents: Array<{ id: string; name: string; catalog?: string }> = [];

const app = Seltzer.init().replace("validate", (ctx) => {
    if (ctx.route?.contract?.name !== "newProduct") {
        return;
    }
    const body = ctx.body;
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return validationError([{ path: [], message: "Expected an object" }]);
    }
    const name = (body as { name?: unknown }).name;
    if (typeof name !== "string" || name.trim() === "") {
        return validationError([{ path: ["name"], message: "Required" }]);
    }
    ctx.valid = { body: { ...(body as object), name: name.trim() } };
});

for (const route of generateRoutes(operations, {
    filter: (operation) =>
        operation.name === "allProducts" ||
        operation.name === "productById" ||
        operation.name === "newProduct",
    handlers: {
        allProducts: () => documents,
        productById: ({ params }) => documents.find((item) => item.id === params.id) ?? null,
        newProduct: ({ ctx }) => {
            const created = ctx.valid?.body as { id: string; name: string };
            documents.push(created);
            return response({ status: 201, body: { id: created.id, payload: created } });
        },
    },
})) {
    app.route(route);
}

app.listen(3000); // 127.0.0.1
```

A handler payload is **200**. `response({ status: 201, body })` is the create status. `response({ status: 204 })` is a delete with no body. Replacing `validate` turns off `.required`; without `replace`, a missing `string.required` field is 400 `{ error: "Missing required field: …" }` and the handler does not run. Leave a name out of `handlers` and omit `execute` to throw, or pass `unbound: "notImplemented"` for 501.

YAML layout is `resource → crud → operationName → api: { method, endpoint, query?, body? }`. Nectarine maps `endpoint` to `ApiOperation.path`. `listApiOperations` lives in `@citrusworx/nectarine/config` (also `@citrusworx/nectarine/api`). Nectarine does not generate `Route`s. The worked fixture and HTTP test live in WebEngine, which already depends on both. Full notes: [Generate routes](../../docs/seltzer/seltzer-generate.md).

## Non-goals

Seltzer stays a small HTTP runtime. The list below is a decision, not a backlog. The maturity matrix links here from [Status](../../docs/seltzer/seltzer-status.md).

### No middleware chain

Order should stay visible. The extension model is the named pipeline (`parse` → `context` → `route` → `validate` → `idempotency` → `handle` → `response` → `send`) with `before` and `replace`. An `app.use` chain would hide that order in registration and `next()`. Put auth, logging, and extra checks on a named stage. See [Pipeline](../../docs/seltzer/seltzer-pipeline.md) and [Design](../../docs/seltzer/seltzer-design.md#why-pipelines-were-chosen-over-middleware-and-hooks).

### No built-in HTTPS listen

`listen` always builds a Node `http.Server` with `http.createServer` and returns that server. It does not accept TLS options and it does not call `https.createServer`. Terminate TLS at a reverse proxy, or mount the no-arg listener yourself: `https.createServer(tlsOptions, app.handler())`. Timeouts on that server are yours. See [Bring your own server](#bring-your-own-server). `handleRequest` stays private.

### No form or multipart parsing

Non-JSON bodies arrive as a raw UTF-8 string ([release gate 2](../../docs/webengine/library-release-gates.md)). Read `application/x-www-form-urlencoded` in the handler with `URLSearchParams` (no dependency). The recipe is [Form urlencoded](../../docs/seltzer/seltzer-request-response.md#form-urlencoded), and `libraries/seltzer/src/core/form-urlencoded.recipe.test.ts` runs it against `listen` on `127.0.0.1`. Multipart and other binary inbound bytes are out of scope: this parser is text, and that string is not a file upload API.

### No templating, sessions, cookies, or static files

Those belong to the host app or to another CitrusWorx library. Juice and Sig own the browser. The host owns files, cookies, and any session store. A Seltzer handler returns `ResponseData` for an API response.

### No client retries

The caller owns retry policy. `client` makes one attempt: a 5xx, a timeout, and a dropped connection are not repeated ([release gate 6](../../docs/webengine/library-release-gates.md)). Call again yourself only when that is safe. POST and PATCH can send `Idempotency-Key`; the server stage replays a stored success or 4xx. The client does not add that header and does not retry. See [Idempotency](#idempotency) and [Client](../../docs/seltzer/seltzer-client.md#what-is-not-here).

### No ORM or database layer

Queries and migrations belong to [Nectarine](../../docs/nectarine/README.md) and to the host that calls them from a handler or from `generateRoutes` `execute`. Seltzer does not open a database. See [Integration](../../docs/seltzer/seltzer-integration.md#nectarine).

### Not yet: streaming responses and WebSockets

Streaming responses and WebSockets are absent today. That absence is **Not yet**: a later design can add them. It is not a decision that they will never exist. A handler body is still a string, a JSON value, or a `Buffer` / `Uint8Array`. Returning a `Readable` does not stream, and there is no socket upgrade API. See [Roadmap](../../docs/seltzer/seltzer-roadmap.md) and the course note on [streaming](../../docs/seltzer/http-course/11-future-design.md#f-proposed-streaming-responses-and-better-protocol-edges).

### Zero external dependencies

Zero runtime dependencies is a design stance in the WebEngine split: a library owns one capability and does not pull another framework in with it ([why WebEngine exists](../../docs/webengine/README.md#why-it-exists)). `@citrusworx/seltzer` has no `dependencies`. Node `http` and global `fetch` are the platform. A schema library or a TLS helper stays in the app when that app wants one. `typescript` and `vitest` in this repo are dev dependencies, not part of the published runtime.

## Development

```bash
yarn workspace @citrusworx/seltzer build
yarn workspace @citrusworx/seltzer typecheck
yarn workspace @citrusworx/seltzer test
```
