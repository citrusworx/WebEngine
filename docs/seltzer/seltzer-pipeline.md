# Seltzer Pipeline

The named request pipeline is **shipped core** in `@citrusworx/seltzer` **0.9.0**, not a design elective.

Source: `libraries/seltzer/src/pipeline/**` and `Seltzer#before` / `Seltzer#replace` in `core/seltzer.ts`.

0.2.0 docs (and PR #34) described `parse` / `validate` / `send` as exercises. That story is closed. App authors should read this page the way they read [Routing](./seltzer-routing.md). [Design](./seltzer-design.md) explains *why* stages exist; this page explains *what they do*.

## Stage order

```text
parse → context → route → validate → idempotency → handle → response → send
```

`STAGE_NAMES` is exported as that tuple. Each builtin occupies a named slot. User stages inserted with `before` share the target’s name but are not `builtin`.

| Stage | Responsibility |
|---|---|
| `parse` | Read the body (JSON or raw UTF-8 string). Invalid JSON → 400. Empty → `undefined`. Over `bodyLimit` → 413. GET/HEAD skip the body. Keeps the raw bytes on `ctx.rawBody` for the idempotency fingerprint. |
| `context` | Set `method`, `path`, `query`, and lowercased `headers` on ctx. |
| `route` | Match a registered route and fill `params`. Unknown path → 404. Known path, wrong method → 405 + `Allow`. Malformed param encoding → 400. |
| `validate` | If `ctx.route.contract.body` has `.required` keys, they must be present and non-empty on `ctx.body`. Presence only. Failure → 400 with the messages below. No specs → no-op. Does not set `ctx.valid`. |
| `idempotency` | POST and PATCH that send `Idempotency-Key`. Replay a stored response or reserve the key. Other methods, and requests without the header, continue. |
| `handle` | Call the matched handler. Handlers must return `ResponseData`. |
| `response` | Reject non-`ResponseData` handler results with 500 and a log line (route + returned value). Defaults live in `send`. |
| `send` | Finish the idempotency reservation, then write the HTTP response via `send()`. `replace("send")` throws. |

CORS headers and `OPTIONS` 204 run in `listen` **before** `pipeline.run`, and only when `cors` was passed. They are not stages. Without `cors`, `OPTIONS` enters the pipeline like any other method.

## Stage contract

```ts
type Stage = (
  ctx: PipelineContext,
) => void | ResponseData | Promise<void | ResponseData | undefined>;
```

Stages **mutate** `ctx` in place. Return `void` / `undefined` to continue. Return `ResponseData` to set `ctx.response` and skip remaining stages except builtin `send`. Any other return is 500 and is logged.

Thrown errors become `{ status: 500, body: { error: "Internal Server Error" } }` and also jump to `send`. The body has no `message` and no stack. `listen({ logger })` gets one line (default `console.error`) with the error message. `debug: true` adds the stack to that line only.

While a hook or handler runs, `ctx.res` writes throw. `ctx.json` and `ctx.send` throw.

Unknown names throw: `Unknown pipeline stage "parse"` if that builtin is missing (it is not, on the default pipeline).

## `before`

```ts
app.before(name: StageName, stage: Stage): this
```

Inserts immediately **before the builtin** named `name`. Each call splices in front of that builtin, so earlier `before` calls run first and the latest insert runs immediately before the builtin:

`before("handle", a)` then `before("handle", b)` → `a`, `b`, builtin `handle`.

Auth example from tests:

```ts
import { Seltzer } from "@citrusworx/seltzer";
import type { ResponseData, Stage } from "@citrusworx/seltzer";

const requireAuth: Stage = (ctx) => {
  if (!ctx.headers.authorization) {
    return { status: 401, body: { error: "Unauthorized" } };
  }
};

const app = Seltzer.init({ idempotency: false }).before("idempotency", requireAuth);

app.route({
  method: "GET",
  path: "/secret",
  handler: (): ResponseData => ({ body: { ok: true } }),
});
```

Missing `Authorization` → 401; `handle` does not run. Present → 200.

Logging after parse:

```ts
app.before("context", (ctx) => {
  // body already on ctx for POST; path not yet — that is set in `context`
});

app.before("route", (ctx) => {
  console.log(ctx.method, ctx.path);
});
```

Put logging `before("route")` if you need `ctx.path`. Put auth `before("idempotency")` so replay cannot bypass it and 404s still happen first. Disable builtin replay for authenticated or tenant-specific apps until the application supplies a correctly scoped replacement stage.

## `replace`

```ts
app.replace(name: StageName, stage: Stage): this
```

Swaps the builtin. Inserted `before` stages stay in place. The replacement remains `builtin: true`, so later `before(name, …)` still finds it. `replace("send")` throws. The builtin `send` is the only writer.

`before("validate", …)` then `replace("validate", …)` runs: inserted stage, then the new builtin.

## Default `validate` rules

From `validateStage`:

- No `ctx.route.contract.body` → no-op (typical GET reads).
- Specs with no `.required` token (`name: "string"`) → no-op.
- `.required` is split on `.` (`string.required`, `int.required`). The words `string` and `int` are not type checks. A number, boolean, object, or array counts as present.
- Body must be a plain object when any key is `.required`. Arrays, strings, and a missing body → 400 `{ error: "Request body must be an object" }`.
- A value is present if it is not `undefined` / `null`, and strings must be non-whitespace.
- Missing keys are listed in spec key order: `Missing required field: email` or `Missing required fields: email, name`.
- The stage does not read or write `ctx.valid`. After a normal request it is still `undefined` unless an earlier hook assigned it. `ctx.body` stays the raw parsed input.
- These failure bodies are not `validationError()`. That helper is for replacements.

`generateRoutes` copies `ApiOperation.body` onto `Route.contract` so generated writes get this check without extra code. It does not attach a schema.

## Replacement `validate`

```ts
app.replace("validate", stage)
```

The replacement **is** the validate stage. The `.required` checks do not also run.

The stage receives `ctx` after `parse`, `context`, and `route` (`ctx.route`, `ctx.body`, `ctx.params`, `ctx.query` are set). It returns:

| Return | Effect |
|---|---|
| `undefined` / `void` | continue to `handle` |
| `ResponseData`, including `validationError(issues)` | skip to builtin `send`. The handler does not run |
| any other value | 500 `{ error: "Internal Server Error", message: "Handler must return ResponseData …" }`, logged, handler does not run |
| throw | 500 `{ error: "Internal Server Error" }` with no message and no stack. The error is logged. `debug: true` adds the stack to that log line only |

Parsed values go on `ctx.valid`:

```ts
type ValidatedInput<TBody = unknown, TParams = unknown, TQuery = unknown> = {
  body?: TBody;
  params?: TParams;
  query?: TQuery;
};
```

`ctx.body`, `ctx.params`, and `ctx.query` stay the raw pipeline input. Handlers that did not replace `validate` keep reading those fields; `ctx.valid` is `undefined`.

`validationError(issues)` returns:

```ts
{
  status: 400,
  body: {
    error: "Validation failed",
    issues: [{ path: ["email"], message: "Invalid email" }],
  },
}
```

`path` is `(string | number)[]`. `[]` is the whole value, `["email"]` is a field, `["items", 0, "qty"]` is a nested index. A bare string is not a path. The helper copies `path` and `message` and rejects any other path element.

Seltzer does not depend on Zod. The app may. This recipe is the same shape as `schema.safeParse`: `{ success: true, data }` or `{ success: false, error: { issues: [{ path, message }] } }`.

```ts
import { z } from "zod"; // application dependency — not a dependency of @citrusworx/seltzer
import { Seltzer, validationError, type ResponseData } from "@citrusworx/seltzer";

const JoinWaitlist = z.object({
  email: z.string().email(),
  name: z.string().optional(),
});

const CreateNote = z.object({
  text: z.string().min(1),
});

const schemas = {
  "POST /api/waitlist": JoinWaitlist,
  "POST /api/notes": CreateNote,
};

const app = Seltzer.init().replace("validate", (ctx) => {
  const key = ctx.route ? `${ctx.route.method} ${ctx.route.path}` : "";
  const schema = schemas[key as keyof typeof schemas];
  if (!schema) {
    return;
  }

  const parsed = schema.safeParse(ctx.body);
  if (!parsed.success) {
    return validationError(
      parsed.error.issues.map((issue) => ({
        path: issue.path.filter(
          (part): part is string | number => typeof part === "string" || typeof part === "number",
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

`ctx.route.path` is the pattern (`/api/products/:id`), not the request path (`ctx.path`). Generated routes can use `ctx.route.contract.name` (`joinWaitlist`) the same way. `contract.body` is still the YAML spec map, so a replacement can read it, but nothing in Seltzer turns those strings into a schema. A route missing from the map continues with `ctx.valid` unset, including when that route's `contract.body` contains `.required`.

Do not reimplement JSON parse in the replacement. `parse` already did that.

## Idempotency

**Security boundary (v1 review):** The builtin cache is not principal- or tenant-scoped and does not include query parameters in its identity. Replay skips later stages, including `before("handle")`. Register authentication and authorization before `idempotency`, not before `handle`. Disable builtin replay (`idempotency: false`) for authenticated, tenant-specific, or query-dependent writes unless you provide a replacement with an appropriately isolated identity. The process-local memory store is not a durable exactly-once guarantee.

`idempotency` is a builtin between `validate` and `handle`. It is on unless `init({ idempotency: false })` or `listen({ idempotency: false })`. `before("idempotency", …)` and `replace("idempotency", …)` work like the other names. Replacing the stage removes replay and the in-flight lock.

Only **POST** and **PATCH** with an `Idempotency-Key` header enter it. A missing header, and every other method, continues. The header is read from the lowercased map `context` already built. The key must be 1–255 characters. An empty or longer key is 400 `{ error: "Idempotency-Key must be 1-255 characters" }` and does not reserve anything.

The storage key is `JSON.stringify([method, path, idempotencyKey])`. `method` is uppercased. `path` is the pathname, not the query string. The same header on two routes does not collide.

The fingerprint is SHA-256 (`node:crypto`) of `ctx.rawBody`, the exact bytes `parse` read before JSON parsing. A replacement `parse` should assign `ctx.rawBody` when the fingerprint must match those bytes. If it does not, the stage hashes `ctx.body`: buffers as bytes, strings as UTF-8, and anything else as `JSON.stringify`.

| `begin` outcome | HTTP |
|---|---|
| `started` | This request owns the in-flight lock. `handle` runs. `send` stores or releases. |
| `pending` | Same key and fingerprint, still in flight. **409** `{ error: "Idempotency key is already in progress" }`. |
| `mismatch` | Same key, different fingerprint, whether or not the first request has finished. **422** `{ error: "Idempotency key was used with a different request body" }`. |
| `replay` | Stored response plus `Idempotent-Replayed: true`. `handle` does not run. |

`send` is where the reservation ends, so a `before("send")` hook is part of the cached response. Status **200–499** is stored (`complete`), including a handler 4xx. **5xx**, a thrown error, and a non-`ResponseData` result release the key so the client can retry. Those are not replayed. A 400 from `validate` or `parse` never reaches this stage, so it does not consume the key. `Idempotent-Replayed` is added only on the replayed response. It is not written into the stored headers.

TTL defaults to 24 hours (`DEFAULT_IDEMPOTENCY_TTL_MS`). The in-flight record and the stored response both use it. `complete` starts a new window of the same length. `init({ idempotency: { ttlMs, store } })` customizes it. `listen` overrides `ttlMs` and `store` field by field; an omitted inner field keeps the init value. `false` on either call disables the stage for that listener.

`IdempotencyStore` is the swap point for Postgres or Redis:

```ts
interface IdempotencyStore {
  begin(key: string, fingerprint: string, ttlMs: number): Promise<IdempotencyBeginResult>;
  complete(key: string, fingerprint: string, response: IdempotencyResponse): Promise<void>;
  release(key: string, fingerprint: string): Promise<void>;
}
```

`begin` must be atomic: insert a reservation or return the existing record, with no await between the read and the insert. `complete` and `release` no-op when the fingerprint does not match. `MemoryIdempotencyStore` is the default, one `Map` per app. Expiry is checked on access. Once the map grows past 1024 records, each `begin` also scans at most 32 older entries and drops the expired ones. Live records stay. There is no interval, so the store cannot keep the process alive. Pass `now: () => number` to test TTL without fake timers.

If `complete` throws, the failure is logged, the reservation is released, and the HTTP response is still sent. A stuck key otherwise expires with its TTL.

The fetch client does not retry and does not send `Idempotency-Key` for you.

## Short-circuit vs fall-through

| Stage result | Effect |
|---|---|
| `undefined` / `void` | next stage |
| `ResponseData` | skip to builtin `send` |
| any other value | 500 JSON, logged, skip to builtin `send` |
| throw | generic 500 JSON, logged, skip to builtin `send` |

`handle` does not return `ResponseData` itself; it assigns `ctx.response = await handler(ctx)`. `response` then validates that shape. A handler that returns `{ ok: true }` is a 500 **after** handle, not a hang.

## What is not in the pipeline API

- `after(name, stage)` — only `before`
- `remove(name)` — not exported
- Free-form stage names — only `STAGE_NAMES`
- Immutable ctx copies — mutation is the model
- `app.use` / `next()` — [non-goal](../../libraries/seltzer/README.md#no-middleware-chain)

[Exercises 6–7](./exercises/README.md) rebuild this runner from `node:http` so you can read `pipeline/index.ts` without cargo-culting it. They are not “implement the missing stage.”

## Related

- [Request and response](./seltzer-request-response.md)
- [Generate routes](./seltzer-generate.md)
- [Best practices](./seltzer-best-practices.md)
- [Design](./seltzer-design.md) — why not middleware
