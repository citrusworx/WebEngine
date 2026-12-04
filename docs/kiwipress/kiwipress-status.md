# KiwiPress Status

The package baseline is `@citrusworx/kiwipress` **1.0.2** (published; 1.0.1 was broken by a Nectarine `^0.7.0` range that was never published). The matrix covers library source in `packages/kiwipress/src` and the dashboard in `apps/kiwipress`.

The goal is the same as Juice / Sig / Seltzer maturity writing: what is ready, what is usable but evolving, what is dashboard chrome.

Related: [Roadmap](./kiwipress-roadmap.md), [API](./kiwipress-api.md), [Tutorial](./kiwipress-tutorial.md).

The published manifest declares `@citrusworx/seltzer@^0.11.0` and `@citrusworx/nectarine@^0.6.0`. See the [package changelog](../../packages/kiwipress/CHANGELOG.md#050) for release history.

## Maturity levels

### `Stable`

Usable today, central to the product, unlikely to change in basic concept. Pre-1.0 still means the package version can move.

### `Emerging`

Present and useful; API or host integration still likely to evolve.

### `Early`

Exists, incomplete, or not something KiwiPress should strongly promise.

### `Draft`

Direction or app chrome, not a hardened public surface.

## Matrix

| Area | Maturity | Notes |
|---|---|---|
| `Posts` / `Pages` / `Users` WordPress CRUD | Stable | Collaborator spine; raw JSON in/out |
| `Categories` / `Tags` / `Comments` WP reads | Stable | Write methods and constraints are documented in [Domain objects](./kiwipress-domain.md) |
| `WPAuth` Basic / Bearer / API key | Stable | Basic wins; key combines |
| Route aliases (`?slug=`, `?after=`, …) | Stable | `createAliasedQueryRoute` |
| `listAll` paging | Stable | `X-WP-TotalPages`, cap 1000 |
| `normalizeWordPressItem` / `ContentRecord` | Stable | Status map documented |
| `WPSync.preview` / `transfer` | Stable | Explicit; throws per collection |
| `KiwiPress.connect` wordpress + nectarine modes | Stable | URL required only for wordpress mode |
| `NativeCollection` get/create/update/delete | Emerging | Partial field copy on write |
| File persistence | Stable | Atomic rename; `{ version: 1, types, collections }` |
| Postgres persistence | Emerging | Types stored as `__types` rows. The unreleased default adapter saves in a transaction. See [Postgres](./kiwipress-native-cms.md#postgres). |
| `persistenceFromEnv` | Stable | File before PG |
| `loadNectarineApi` | Emerging | Walker only; `parser.yaml` logs |
| `registerKiwiPressGateway` | Emerging | Collection GET/POST, item PATCH/DELETE with `?id=`, and native type routes. See [gateway limits](./kiwipress-gateway.md#content-route-limits). |
| Gateway token / loopback | Emerging | Timing-safe compare |
| Native CPT registry | Emerging | Definition metadata and shared native item CRUD. The library supports explicit one-way import by WordPress REST base. See [limitations](./kiwipress-native-cms.md#native-custom-content-types). |
| `apps/kiwipress` Content + Types UI | Early | Real consumer; `/app/types` and `/app/c/:slug` |
| Dashboard wizard / billing / projects | Draft | Placeholders |
| Additional plugin-specific adapters | Draft | See the shipped clients below for media, generic CPTs, taxonomies, and Bridge. |
| MySQL / Mongo persistence | Draft | Not in source |
| Echo visual CMS | Draft | Not in source |
| WebEngine orchestration | Draft | No import |

## What is shipped

| Area | Source |
|---|---|
| Facade | `cms/KiwiPress.ts` |
| Store / native | `cms/store.ts`, `native.ts` |
| Persistence | `file-persistence.ts`, `postgres-persistence.ts`, `env-persistence.ts` |
| Sync | `core/WPSync.ts` |
| Normalize | `core/normalize.ts` |
| Client spine | `WPCore`, `WPAuth`, `WPClient`, `WPRead`, `WPCreate`, `WPUpdate`, `WPDelete` |
| Domain | `posts/`, `pages/`, `users/`, `categories/`, `tags/`, `comments/` |
| Additional WordPress clients | `media/`, `cpt/`, `taxonomy/`, `wp-types/`, `wp-taxonomies/`, `search/`, `bridge/` |
| Gateway | `gateway/register.ts`, `auth.ts` |
| YAML walker | `nectarine/api.ts` |
| Example | `src/example.ts` |
| App | `apps/kiwipress/front`, `apps/kiwipress/back` |

Run `yarn workspace @citrusworx/kiwipress test` from the monorepo root, or `npm test` from `packages/kiwipress` with the monorepo dependencies installed. The script runs Vitest against `*.test.ts` files alongside the source.

## Honesty: Seltzer

| Claim | Reality |
|---|---|
| KiwiPress is “Seltzer serving WordPress” | No. Outbound is `fetch` via `requestWordPress`. |
| `WPClient` uses Seltzer `client.*` | No. `Seltzer.init().adapter()` only stores options. |
| Gateway is a 0.9.0 tutorial | No. It is a KiwiPress façade. Handlers do return `ResponseData`. |
| Seltzer cannot match `:id` | False as of 0.9.0. Gateway still uses `?id=`. |
| `ctx.json` is current Seltzer | Removed in 0.4.0. The gateway returns `ResponseData` from a local `json(status, body)` helper. |

## Honesty: CMS

| Claim | Reality |
|---|---|
| Default persist to disk | Library: in-memory. App backend: file fallback. |
| Full parity of WP fields on native write | Both methods accept title, content, slug, status, and meta. Create also accepts id, authorId, and featuredImage. See the [native write field list](./kiwipress-native-cms.md#create-fields-actually-copied). |
| Media transfer | Opt-in WordPress media records and metadata. Transfer leaves binary files on the source site. |
| Users `getByCity` is core WP | KiwiPress sends the query; WP may ignore it |
| Dashboard is a complete PaaS | Content page is the live CMS demo |

## Myths that should stay closed

| Old claim | Now |
|---|---|
| Default `apiBase` is `wp-json/v2` | `wp-json/wp/v2` |
| KiwiPress requires WebEngine | Standalone package |
| Persistence requires the kernel | File or Nectarine `PgSql` |
| Categories are read-only | `Categories` exposes create, update, and delete methods. See the [domain contract](./kiwipress-domain.md). |
| Transfer uses `getAll()` | Uses `listAll` |
| Seltzer inbound is exact-path only | Seltzer 0.9.0 is parametric; gateway is still query-id |
