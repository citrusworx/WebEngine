# Getting Started With KiwiPress

This guide covers `@citrusworx/kiwipress` **0.5.0**, a standalone WordPress client and native CMS library.

There are two honest first paths:

1. **WordPress client** — talk to a live `/wp-json/wp/v2` install
2. **Nectarine-only CMS** — skip WordPress, persist `ContentRecord`s yourself

The destination CMS path (transfer + persist + native read) is the [tutorial](./kiwipress-tutorial.md) and [Transfer](./kiwipress-transfer.md). Start here if you want the smallest working import.

## Install

```bash
yarn add @citrusworx/kiwipress
```

The package installs `@citrusworx/seltzer@^0.11.0` and `@citrusworx/nectarine@^0.6.0` as runtime dependencies.

In this monorepo:

```bash
yarn workspace @citrusworx/kiwipress build
yarn workspace @citrusworx/kiwipress test
```

The `test` script runs the source-level Vitest suite. In the current checkout, KiwiPress declares Vitest as a development dependency. The published 0.5.0 script resolves Vitest from the monorepo root. Run these tests from a repository checkout with its dependencies installed. The [KiwiPress Package workflow](../../.github/workflows/kiwipress-package.yml) builds and tests the workspace on pull requests and pushes to `master` that touch the package, dependencies, or shared tooling.

The published package does not load `.env` files. The app or test harness must.

## Path A — WordPress client

You need a WordPress site with the REST API reachable (typically `/wp-json/wp/v2`) and, for writes, credentials.

### Configure

Constructor values win over `process.env`. `url` is required (or `WP_URL` on Node).

```ts
import { Posts } from "@citrusworx/kiwipress";

const posts = new Posts({
  url: "https://your-wordpress-site.com",
  apiBase: "wp-json/wp/v2",
  username: "admin",
  appPassword: "xxxx xxxx xxxx xxxx xxxx xxxx"
});
```

On Node, `WPCore` also reads:

| Env | Config field |
|---|---|
| `WP_URL` | `url` |
| `WP_API` | `apiBase` |
| `WP_USER` | `username` |
| `WP_APP_PASSWORD` | `appPassword` |
| `WP_TOKEN` | `token` |
| `WP_API_KEY` | `apiKey` |
| `WP_ALLOW_SELF_SIGNED` | `allowSelfSigned` (`1` / `true` / `yes`) |

### `WPCoreConfig`

| Field | Type | Default | Notes |
|---|---|---|---|
| `url` | `string` | — | Required. Trailing slashes stripped. |
| `apiBase` | `string` | `"wp-json/wp/v2"` | Leading/trailing slashes stripped. |
| `username` / `appPassword` | `string` | — | Basic auth when both set |
| `token` | `string` | — | `Authorization: Bearer …` if Basic is not set |
| `apiKey` | `string` | — | `X-API-Key` (can combine with Basic or Bearer) |
| `headers` | `Record<string, string>` | `{}` | Merged into every request |
| `allowSelfSigned` | `boolean` | `true` when host is `localhost` or ends with `.local.citrusworx.test` | HTTPS + this flag uses undici with `rejectUnauthorized: false` |

Older docs said the default `apiBase` was `"wp-json/v2"`. The current constructor default is `"wp-json/wp/v2"`. Set it explicitly if your site differs.

### Authenticate

KiwiPress picks the first complete strategy in `WPAuth.headers()`:

1. **Basic** — `username` and `appPassword` → `Authorization: Basic <base64>`
2. **Bearer** — `token` → `Authorization: Bearer <token>`
3. **API key** — always added as `X-API-Key` when present

Application passwords are the usual self-hosted path (Users → Profile → Application Passwords). The constructor throws only when `url` is missing — not when auth is missing. Public reads may work without credentials; writes usually will not.

Details: [Auth](./kiwipress-auth.md).

### First reads

```ts
import { Posts, Pages, Users } from "@citrusworx/kiwipress";

const config = { url: "https://example.com", apiBase: "wp-json/wp/v2" };
const posts = new Posts(config);

const all = await posts.getAll();
const byId = await posts.getById(12);
const bySlug = await posts.getBySlug("hello-world");
const byAuthor = await posts.getByAuthor(1);
const byTag = await posts.getByTag(4);
const byCategory = await posts.getByCategory(3);
const recent = await posts.getByDate("2026-01-01T00:00:00");
```

Aliased reads (slug, author, tag, category, date) become collection query strings. `getByDate` maps to WordPress `after=`.

`Pages` also has `getByCategory` and `getByTag` (`string | number` arguments, same as posts) plus the write methods. `Users` has `getByEmail`, `getByCity`, and `getByCityState(state, city)`.

`getAll()` returns WordPress’s default first page (usually 10 items). To follow pagination the way transfer does, use `posts.listAll("posts", { status: "any", context: "edit" })`. See [paging and query flags](./kiwipress-transfer.md#paging-and-query-flags) for the page cap and header behavior.

### First writes

```ts
const draft = await posts.create({
  title: "KiwiPress Smoke Test Post",
  content: "<p>This post was created through KiwiPress.</p>",
  status: "draft",
  slug: `kiwipress-smoke-${Date.now()}`
});

await posts.update(draft.id, { status: "publish" });
await posts.delete(draft.id);
```

Bodies are `WordPressPayload` (`Record<string, unknown>`). There is no generated post schema. WordPress decides which fields it accepts.

`packages/kiwipress/src/example.ts` is this create-then-`getBySlug` flow against `http://localhost:8080`, then a `KiwiPress.connect().sync.transfer(["posts"])` into a file-backed native store.

### Read taxonomies and comments

```ts
import { Categories, Tags, Comments } from "@citrusworx/kiwipress";

const categories = new Categories(config);
await categories.getAll();
await categories.getBySlug("news");

const tags = new Tags(config);
await tags.getById(9);

const comments = new Comments(config);
await comments.getByPost(12);
```

For write methods and their WordPress requirements, see [Domain objects](./kiwipress-domain.md).

## Path B — Nectarine-only / transfer

Greenfield projects can skip WordPress:

```ts
import { KiwiPress, createFilePersistence } from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({
  mode: "nectarine",
  persistence: createFilePersistence("./data/kiwipress-cms.json")
});

await kiwi.ready();
await kiwi.native.posts.create({
  title: "Written in Nectarine",
  content: "<p>No WordPress in this path.</p>",
  status: "published"
});

const found = await kiwi.native.posts.getBySlug("written-in-nectarine");
```

`mode: "nectarine"` does not require `url`. `KiwiPress.connect({ mode: "wordpress" })` without `url` / `WP_URL` **throws**.

If you *do* have WordPress and want the native store:

```ts
const kiwi = KiwiPress.connect({
  url: "https://example.com",
  username: "admin",
  appPassword: "xxxx xxxx xxxx xxxx xxxx xxxx",
  persistence: createFilePersistence("./data/kiwipress-cms.json")
});

await kiwi.ready();
await kiwi.sync?.transfer(["posts", "pages"]);
const native = kiwi.toNectarine();
await native.native.posts.getAll();
```

Pass `persistence` when you want the store to survive process restart. The default is in-memory. For Postgres, install `pg@8` in the host project and configure Nectarine's connection. See [Postgres persistence](./kiwipress-native-cms.md#postgres).

Full walkthrough: [Tutorial](./kiwipress-tutorial.md) and [Transfer](./kiwipress-transfer.md).

## Extend with a custom collection

`read` expects a Seltzer `Route`, not a raw `{ method, endpoint }` object. Build the route with the helper the domain files use:

```ts
import { WPRead, createWordPressRoute } from "@citrusworx/kiwipress";

const getAllMedia = createWordPressRoute({
  method: "GET",
  endpoint: "/media"
});

class Media extends WPRead {
  getAll() {
    return this.read(getAllMedia);
  }
}
```

For a WordPress query-string alias:

```ts
import { createAliasedQueryRoute } from "@citrusworx/kiwipress";

const getMediaBySlug = createAliasedQueryRoute(
  { method: "GET", endpoint: "/media/:slug" },
  "media",
  "slug"
);
```

That is how `getPostBySlug` is defined in `packages/kiwipress/src/posts/routes.ts`.

## Pitfalls

- **Responses from `Posts` / `Pages` are raw JSON.** Use `normalizeWordPressItem` or `WPSync.transfer()` when you want Nectarine-shaped `ContentRecord`s. `getBySlug` returns whatever WordPress returned (often an array). Native `getBySlug` returns `ContentRecord | undefined`.
- **Failed HTTP throws.** `requestWordPress` throws `WordPress request failed: <status> <statusText>` on non-2xx.
- **`getAll()` is not the whole site.** Transfer uses `listAll()`, not `getAll()`.
- **Nectarine YAML is loaded by `loadNectarineApi`.** The WordPress client still uses static `routes.ts` files.
- **`WPCreate` is not the Posts base class.** Posts extends `WPRead` and delegates writes to collaborators.
- **Self-signed HTTPS** only bypasses TLS verification when `allowSelfSigned` is true and the URL is `https://`.
- **Inbound gateway returns `ResponseData`.** `registerKiwiPressGateway` reads `ctx.body` / `ctx.query` / `ctx.params` and returns `{ status, body }`. The auth guard still reads `ctx.req` for the token and the remote address. New host routes should return `{ status?, headers?, body? }` too. See [Gateway](./kiwipress-gateway.md).
- **Seltzer 0.9.0 matches `:id`.** The gateway still uses `?id=` because that is how it was written, not because Seltzer cannot parse params.

## Where to go next

- [Tutorial](./kiwipress-tutorial.md) — the guided connect → transfer → persist path
- [Domain objects](./kiwipress-domain.md)
- [Transfer](./kiwipress-transfer.md)
- [Native CMS](./kiwipress-native-cms.md)
- [Core classes](./core-classes.md)
- [Seltzer](../seltzer/README.md) and [Nectarine](../nectarine/README.md) if you are extending routes or models
- [Make A Web App](../webengine/make-a-web-app.md) electives table (WebEngine is one possible future host)
