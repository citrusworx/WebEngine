# Seltzer Gateway

`registerKiwiPressGateway(app, kiwi, options?)` is an **Emerging** API. It attaches inbound CMS routes under `/__kiwipress` for the optional dashboard and other hosts.

Source: `packages/kiwipress/src/gateway/register.ts`, `auth.ts`. Used by `apps/kiwipress/back/src/server.ts`.

The gateway invokes KiwiPress methods. WordPress-mode operations use the library's outbound REST client.

## Register

```ts
import { Seltzer } from "@citrusworx/seltzer";
import {
  KiwiPress,
  createFilePersistence,
  registerKiwiPressGateway
} from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({
  url: process.env.WP_URL,
  persistence: createFilePersistence("./data/kiwipress-cms.json")
});
await kiwi.ready();

const app = Seltzer.init();
registerKiwiPressGateway(app, kiwi, {
  token: process.env.KIWIPRESS_GATEWAY_TOKEN,
  allowLoopbackWithoutToken: false
});
app.listen(Number(process.env.KIWIPRESS_API_PORT ?? 8787));
```

`listen` defaults to `127.0.0.1`. Set `KIWIPRESS_GATEWAY_TOKEN` to enable guarded routes in this configuration. For a private local development server, omit `allowLoopbackWithoutToken: false` to restore the loopback default.

## Routes

| Method | Path | Auth | Role |
|---|---|---|---|
| GET | `/__kiwipress/health` | public | `{ ok: true }` |
| GET | `/__kiwipress/cms` | guarded | mode, persistence kind, native counts, registered types, WordPress `auth` strategy |
| POST | `/__kiwipress/cms` | guarded | body `{ mode: "wordpress" \| "nectarine" }` |
| POST | `/__kiwipress/transfer` | guarded | `sync.transfer(collections?)`, then `promote()`, then `persist()` |
| GET/POST | `/__kiwipress/types` | guarded | list / create native CPT definitions |
| GET/PATCH/DELETE | `/__kiwipress/types/:slug` | guarded | read / update / delete a definition (delete drops its items) |
| GET/POST | `/__kiwipress/content/:kind` | guarded | list or create in posts, pages, or a registered native type |
| PATCH/DELETE | `/__kiwipress/content/:kind?id=<id>` | guarded | update or delete one item by ID |

See the [error handling contract](./kiwipress-api.md#error-handling) for status codes and the JSON error response.

### Content route limits

- Use `?id=` for PATCH and DELETE. Encode the item ID with `URLSearchParams`. Both methods use the same collection path, and requests to `/content/:kind/:id` return `404`. For a single-record read, use the library's `getById()` methods. The gateway's content GET lists the collection.
- PATCH or DELETE without `id` returns `400` with `{ error: "id query parameter is required." }`. The unreleased gateway also rejects whitespace-only IDs. A native PATCH for a missing item returns `404`. A native DELETE for a missing item returns `200` with `{ deleted: false }` when saving succeeds.
- Posts and pages follow `kiwi.mode`. Registered custom collections always use native storage. For item operations in other built-in collections, use the relevant package client.
- The transfer endpoint accepts built-in collection slugs, including `media` when requested explicitly. For custom WordPress REST bases or [migration preview](./kiwipress-transfer.md#preview-a-migration), call the library API directly.

```ts
const query = new URLSearchParams({ id: item.id });
await fetch(`/__kiwipress/content/posts?${query}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Updated title" })
});
```

Use your host's gateway authentication for this request.

### Request validation

In the unreleased gateway, content and type POST/PATCH requests and CMS mode changes require a JSON object. Arrays, scalars, `null`, and missing bodies return `400`. An explicit `{}` passes the body-shape check and the route applies its usual field rules. For example, native create still uses `Untitled` when the title is missing. Seltzer rejects malformed JSON before the route handler runs.

Transfer accepts an omitted body or an object with the optional `collections` array. Other fields return `400` in the unreleased gateway. To pass `cpts`, `taxonomies`, or `includeMedia`, call the library transfer API. Switching the gateway to WordPress mode requires a configured WordPress URL.

`GET /__kiwipress/cms` body (success):

```ts
{
  mode: kiwi.mode,
  entry: "wordpress",
  destination: "nectarine",
  standalone: true,
  persistence: kiwi.store.persistenceKind,
  auth: kiwi.auth.strategy(),
  native: { posts, pages, users, categories, tags, comments, [cptSlug]: number },
  types: CollectionTypeDefinition[]
}
```

`POST /__kiwipress/transfer` without `kiwi.sync` is 400 `{ error: "Transfer requires a WordPress URL." }`. Body may include `{ collections?: CmsCollection[] }`. Unknown / CPT slugs are 400.

WordPress vs native on posts/pages follows `kiwi.mode`. Custom type items always use the native store. `promote()` is what transfer’s handler calls after a successful sync.

## Gateway auth

```ts
type KiwiPressGatewayOptions = {
  token?: string;
  allowLoopbackWithoutToken?: boolean;
};
```

`authorizeKiwiPressGateway(req, options)`:

1. A nonblank `options.token` is required on every guarded request. `Authorization: Bearer …` takes precedence over `X-KiwiPress-Token`. The guard compares the fixed-length SHA-256 digests with Node's [`timingSafeEqual`](https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b).
2. With no token configured, the default permits only socket peers at `127.0.0.1`, `::1`, and `::ffff:127.0.0.1`. A reverse proxy is the socket peer from the gateway's perspective.
3. Setting `allowLoopbackWithoutToken: false` denies guarded requests when no token is configured. Denied requests receive `401` with `{ error: "Unauthorized" }`.

`/__kiwipress/health` skips this guard.

For a deployed dashboard, configure a gateway token and keep it on the server. An authenticated backend or proxy can attach the token when forwarding authorized requests. Use `VITE_KIWIPRESS_GATEWAY_TOKEN` only for a local development token. Vite embeds that value in the browser bundle. [Vite environment variables](https://vite.dev/guide/env-and-mode#env-variables)

This token is not `WPAuth`. It does not become a WordPress application password.

## Seltzer handlers

Gateway handlers return Seltzer `ResponseData` (`{ status, body }`) and read `ctx.body`, `ctx.query.id`, and `ctx.params`. The gateway's query ID convention is part of its registered route shape. Seltzer supports path parameters for routes a host registers itself.

Seltzer `.adapter({ adapter: "node:http", options })` on `WPClient` only stashes outbound options. It does not make `listen` speak WordPress. Adapter string in source is `"node:http"`; Seltzer does not interpret it.

## What the backend app adds

`apps/kiwipress/back` is not extra library API. It:

- reads `WP_URL` / `WP_API` / credentials / `KIWIPRESS_GATEWAY_TOKEN` / `KIWIPRESS_API_PORT`
- uses `persistenceFromEnv() ?? createFilePersistence(cwd/data/kiwipress-cms.json)`
- starts nectarine-only when `WP_URL` is missing
- calls `registerKiwiPressGateway` and `listen`
- registers `registerKiwiPressProvision` for `/provision/plan`, `/provision/apply`, and `GET /provision/:id` (Seltzer `ResponseData`, same gateway token)

See [Dashboard](./kiwipress-dashboard.md).
