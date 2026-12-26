# @citrusworx/seltzer

## 1.0.0

### Major Changes

- Seltzer 1.0.0 is a stability declaration, not a new API break. The Stable HTTP core, routing, parsing, response, generate-routes, CORS, and no-arg handler contracts documented at 0.13.0 are frozen for 1.x. Existing 0.13.0 consumers on Node 24+ can upgrade without code changes. The Emerging client, server idempotency, replacement `validate`, and `adapter()` surfaces remain outside the 1.x compatibility promise. Node `>=24`, the MIT license, zero runtime dependencies, and the existing non-goals (including host-owned TLS) are unchanged. The 0.13.0 migration notes still apply.

## 0.13.0

### Minor Changes

- dac29ad: Breaking pre-v1 idempotency hardening: builtin replay is now explicit opt-in and requires a resolved replay scope, request fingerprints include canonical method/route/path/query/content-type/raw-body identity, and scoped storage keys separate policy identity from request fingerprints. The Emerging `IdempotencyStore` contract now returns an opaque lease token from `begin({ outcome: "started" })`, requires that token for `complete` and `release`, and may return a `capacity` outcome. `MemoryIdempotencyStore` adds bounded admission controls for total records, pending records, and cached response bytes.

  Cached replay excludes `401`, `403`, and `429` responses, and duplicate `Idempotency-Key` header lines are rejected before any reservation.

  Response settlement now validates status and headers and serializes the body before idempotency completion. Invalid wire responses become a controlled 500 and are not replayed. Credentialed CORS now requires a specific configured origin, and CORS `Vary: Origin` is preserved with response `Vary` headers.

  The outbound client now accepts application response decoders through `createClient({ decode })` and per-call `options.decode`. Methods still return `unknown` unless a decoder validates and returns a typed value.

  Route and adapter behavior is now documented as a v1 contract: route registration is append-only, exact duplicate method/path routes are shadowed by the first match, method matching is case-sensitive, trailing slashes are distinct, duplicate parameter names keep the last capture, and `adapter()` remains the stable options stash.

  The runtime floor is raised to Node 24+. Seltzer has no runtime dependencies, and local verification is on Node 24.

  Migration: enable replay with `idempotency: { scope: (ctx) => ({ principalId, tenantId }), ttlMs?, store? }`; `Seltzer.init()` alone no longer replays POST/PATCH requests. Update custom stores so stale completion or release cannot affect newer reservations and so capacity can be reported without evicting live pending or completed records. Configure credentialed CORS with a specific origin: `cors: { origin: "https://app.example", credentials: true }`. Run Seltzer v1 candidates on Node 24 or newer.

- dac29ad: Harden required-field presence checks, query and route parameter records, and JSON media type recognition. Fix mutable typed-array replay snapshots and ensure bounded idempotency cleanup reaches expired entries behind live entries. The parser now recognizes case-insensitive `application/json` and `+json` media types and no longer treats merely prefixed types as JSON. Review applications that previously expected `+json` bodies as raw text.

## 0.12.0

### Minor Changes

- 8bba824: **Breaking:** remove the deprecated `app.handler(config)` alias. `app.handler()` now takes no arguments and returns the Node request listener; passing a config is a type error and no longer stores options on `ctx.options`. Migrate `app.handler({ adapter, options })` to `app.adapter({ adapter, options })`. No-arg `app.handler()` and `app.adapter(config)` are unchanged, and `handleRequest` stays private.

  This is a breaking public-API removal, so it ships as a minor under the 0.x rule. The alias was documented for removal in the next minor after 0.10.0 (0.11.0), but 0.11.0 shipped with it intact; the removal lands in the following minor.

### Migrating

- **Breaking:** `app.handler(config)` was removed. Replace `app.handler({ adapter, options })` with `app.adapter({ adapter, options })`. No-arg `app.handler()` is the Node request listener and is unchanged; `handleRequest` stays private. On the published 0.11.0 tarball the alias still exists as a deprecated overload.

## 0.11.0

### Minor Changes

- 3d9489f: Add a builtin `idempotency` pipeline stage for POST and PATCH requests that send `Idempotency-Key`. A matching replay returns the stored response with `Idempotent-Replayed: true`. The same key in flight is 409. A different body is 422. Status 200–499 is cached. 5xx and thrown errors release the key. Disable with `init({ idempotency: false })`, or pass `{ ttlMs, store }` to customize. `IdempotencyStore` is the swap point. The client still does not retry.

## 0.10.0

Published 2026-10-21.

### Minor Changes

- `app.handler()` returns a Node `(req, res) => void` request listener. Mount it with `http.createServer(app.handler())` or `https.createServer(tlsOptions, app.handler())`. It runs the same pipeline as `listen` (body limit, CORS / OPTIONS, logger, debug, strict `ResponseData`). `handleRequest` stays private. This call takes no arguments.
- `app.adapter(config)` stores `{ adapter, options }` and returns the app. `options` is copied onto `ctx.options`. `adapter` is unused inbound. Last call wins. This is the options stash.
- `app.handler(config)` still stores that config and returns the app, but it is deprecated. It forwards to `adapter(config)`. The first call in a process emits one `process.emitWarning` (`DeprecationWarning`, code `SELTZER_DEP_HANDLER_CONFIG`). The `init` / `listen` `logger` does not receive it. Node prints the warning to stderr unless a `warning` listener is attached or deprecation warnings are disabled. The alias will be removed in the next minor after 0.10.0.
- `Seltzer.init({ bodyLimit, cors, logger, debug, locals })` accepts those request options. `credentials: true` with `origin: "*"` throws at `init`. `listen` still accepts the same fields. A field passed to `listen` replaces the init value for that server only. `cors` is replaced as a whole object, not merged. An omitted field keeps the init value. `host`, port, and the three server timeouts stay on `listen`. A host-owned server does not receive those timeouts. Set `DEFAULT_HEADERS_TIMEOUT_MS`, `DEFAULT_REQUEST_TIMEOUT_MS`, and `DEFAULT_KEEP_ALIVE_TIMEOUT_MS` on it when you want Seltzer's defaults.
- Built-in HTTPS `listen` stays a non-goal. The bring-your-own-server recipe is how a host terminates TLS.

### Migrating

- Replace `app.handler({ adapter, options })` with `app.adapter({ adapter, options })`. `app.handler()` with no arguments is the request listener and stays.

## 0.9.0

### Minor Changes

Published 2026-10-21. Gates 1–7: loopback `listen`, the HTTP surface, strict `ResponseData`, `validate` / `ctx.valid`, `generateRoutes` unbound operations, the hardened client, and explicit non-goals. No runtime dependencies. `handleRequest` stays private.

### Migrating from 0.8.1

- `listen` defaults to `127.0.0.1`. Pass `host: "0.0.0.0"` when the process must accept connections from other machines.
- Server timeouts are on by default (headers 20s, request 30s, keep-alive 5s). `0` disables that timer.
- A known path with the wrong method is **405** with an `Allow` header, not 404. Unknown paths stay 404.
- Request bodies default to a 1 MB `bodyLimit`. A larger body is **413** and is not read to completion. `bodyLimit: 0` is unlimited.
- Malformed percent-encoding in a matched path parameter is **400**, not 500.
- `OPTIONS` is a 204 preflight only when `listen` is passed `cors`. Without `cors`, `OPTIONS` is an ordinary method.
- `Vary: Origin` is set when the allow-origin value is a specific origin, and omitted when it is `*`.
- `credentials: true` with `origin: "*"` throws at `listen`, before bind.
- Return `ResponseData`. `ctx.json`, `ctx.send`, `ctx.res` writes (`writeHead`, `end`, `write`, `setHeader`, assignment), and `replace("send")` throw.
- A thrown error no longer leaks `error.message`. The body is **500** `{ error: "Internal Server Error" }`. The error is logged. `listen({ debug: true })` adds the stack to that log only.
- String bodies use `Content-Type: text/plain; charset=utf-8`. `Buffer` and `Uint8Array` bodies use `application/octet-stream`, unless `Content-Type` is already set. Objects, arrays, numbers, booleans, and `null` stay JSON.
- Status **204** and **304**, and **HEAD** requests, send no body.
- `ctx.valid` is where a replacement `validate` stage puts parsed `{ body?, params?, query? }`. `validationError(issues)` returns 400 `{ error: "Validation failed", issues }`. The default `.required` stage does not set `ctx.valid`.
- `generateRoutes` takes `ApiOperation[]`. A name with neither `handlers[name]` nor `execute` throws `UnboundOperationsError` (`name method path`). Pass `unbound: "notImplemented"` to register those routes as 501 `{ error: "Not Implemented" }`.
- The client no longer depends on `undici`. `allowSelfSigned` is removed from `Endpoint`, `RequestContext`, and `HandlerConfig`. Certificate checks stay with Node.
- The client waits at most 30 seconds (`DEFAULT_CLIENT_TIMEOUT_MS`) unless `createClient({ timeout })` or `options.timeout` sets another value. `0` disables the timer. The client does not retry.
- URL join keeps one slash between `baseUrl` and `path` and preserves a base path (`/api/v1` + `users` → `/api/v1/users`).
- New client errors: `TimeoutError` (`TIMEOUT`), `AbortError` (`ABORTED`), `NetworkError` (`NETWORK`), and `UrlError` (`INVALID_URL`), alongside `HttpError` (`HTTP_ERROR`) with a parsed body.
- A string request body is sent as text (`text/plain; charset=utf-8`), not JSON. `Uint8Array` / `Buffer` are bytes. Objects, arrays, numbers, booleans, and `null` are still JSON.

## 0.8.1

### Patch Changes

- 815b941: Standalone packaging hygiene for à-la-carte consumers: npm description (small Node HTTP runtime), `engines.node` `>=18`, optional `undici` peer, and a README that leads with `init().route().listen()`. npm **0.8.0** shipped the HTTP core without that polish; **0.8.1** is the packaging/DX fix. No runtime behavior changes.

## 0.8.0

### Minor Changes

- npm **0.8.0** is the solidified core that git labeled **0.7.0**: default `validate` for `.required` body fields, `Seltzer#replace()`, and hardened outbound `client` (`HttpError`, JSON parsing, optional `allowSelfSigned`). Packaging/DX hygiene (description, engines, optional `undici` peer, standalone README) did not make this tarball. Versions 0.3–0.7 were never published.

## 0.7.0

### Minor Changes

- 5accf92: Harden outbound HTTP `client`: throw `HttpError` (status + body snippet) on non-2xx, parse JSON only for JSON successes, and support optional `allowSelfSigned` via undici Agent (KiwiPress pattern).
- 7634d3a: Default `validate` stage enforces `.required` body fields from `Route.contract` (copied by `generateRoutes` from `ApiOperation.body`). `Seltzer#replace(name, stage)` swaps a builtin so Nectarine can hang full contract checks. `before` is unchanged.

## 0.6.0

### Minor Changes

- 632d20f: `generateRoutes` maps Nectarine `ApiOperation[]` (from `listApiOperations`) onto object-based `Route`s. Handlers call host `execute` and return `ResponseData` (404 when a read finds nothing). Explicit transport results use `response(...)`. Static-prefix paths win over `:id`. Compatible with the Seltzer 0.5 pipeline.
- 2150bb9: Named HTTP request pipeline (`parse` → `context` → `route` → `validate` → `handle` → `response` → `send`) with `Seltzer#before(name, stage)` for inserting stages. `validate` is a no-op stub. Default listen/handle behavior is unchanged for `init().route().listen()`.
- 12ec2bc: Handlers return ResponseData; the runtime sends the HTTP response. Removed the writing ctx.json helper from RequestContext (breaking).

## 0.5.0

### Minor Changes

- Named HTTP request pipeline: `parse` → `context` → `route` → `validate` → `handle` → `response` → `send`.
- New public API: `Seltzer#before(name, stage)` inserts a stage immediately before a named builtin stage. Returning `ResponseData` short-circuits to `send`.
- `validate` is a named no-op stub (reserved for Nectarine).
- Default `init().route().listen()` behavior matches 0.4.0 (params, body, ResponseData, CORS, OPTIONS 204, errors).

## 0.4.0

### Minor Changes

- **Breaking:** Handlers must return `ResponseData` (`{ status?, headers?, body? }` or a Promise of it). The runtime `send`s the HTTP response. Bare objects/strings/arrays are not wrapped — invalid returns are a 500.
- **Breaking:** Removed the writing `ctx.json` helper from `RequestContext`. `req` / `res` remain on ctx for now, but normal responses should not touch `res`.
- Internal 404/400/500 paths use the same `send` path. Object/array bodies default to JSON with status `200` when omitted.

## 0.3.0

### Minor Changes

- Server listen supports parametric routes, JSON body parsing, async handlers, CORS options, and `locals` for app context
- Routes remain object-based via `.route({ method, path, handler })`

## 0.2.0

### Minor Changes

- Updates

## 0.1.0

### Minor Changes

- Added READMEs to each

## 0.0.2

### Patch Changes

- e7a1584: Release preparation
- e7a1584: Standardize library package manifests for independent publishing, align build outputs with published entrypoints, and add Changesets-based release automation for the monorepo.
