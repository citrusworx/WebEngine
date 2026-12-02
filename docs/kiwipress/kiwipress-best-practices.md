# KiwiPress Best Practices

How to compose KiwiPress so it stays a client + a small CMS, not a second WordPress.

## Core principle

Use KiwiPress to express:

- WordPress collection access (`Posts`, `Pages`, …)
- an explicit transfer onto `ContentRecord`
- a persistable `NectarineStore`

Use Seltzer to express HTTP **you** own (`ResponseData`). Use Nectarine for YAML models and optional `PgSql`. Use Juice/Sig for pages. Use WebEngine only if a future kernel actually wires this package — it does not today.

## Treat WordPress JSON as foreign

`getAll()` / `getBySlug()` are raw. Normalize or transfer before application logic. Do not spread `{ rendered }` objects into native `create`.

## Use `listAll` for paginated collections

`getAll()` returns the first page. `listAll()` follows a collection's reported pagination up to 1,000 pages. Use your WordPress backup tooling for complete site backups, including media files and plugin data.

## Persist only when you need a restart

In-memory is the library default on purpose. Add `createFilePersistence` or Postgres when a process death would lose work. Call `await kiwi.ready()` once at startup.

## Keep credentials off the frontend

The dashboard front sends a **gateway** token, not `WP_APP_PASSWORD`. WordPress secrets stay on the Node process that constructs `Posts` / `KiwiPress`.

## Prefer application passwords

Basic + app password is the tested self-hosted path. Bearer is a fallback. `X-API-Key` is extra, not a WordPress core feature.

## Promote is a mode flag

`promote()` does not copy data. `transfer()` does. Call transfer first, then promote if a gateway should flip to native.

## Share a store, do not clone snapshots by hand

`toNectarine()` shares `store`. `connect({ store })` shares `store`. Use a single writable store for each snapshot file. Separate stores can replace each other's snapshots.

## Be honest about the gateway

`registerKiwiPressGateway` returns Seltzer `ResponseData` and hosts posts/pages plus native custom types. Transfer stays WordPress-only. Do not treat a CPT slug as a WordPress collection.

## Label dashboard-only UI

Wizard, billing, projects, “KiwiPress Cloud” — those are `apps/kiwipress` chrome. Do not teach them as `@citrusworx/kiwipress` APIs.

## Keep custom collections thin

New `WPRead` subclasses should be route + `this.read`. Do not reimplement `fetch`. Do not put WordPress query translation in the page.

## Test PostgreSQL saves through an executor

Pass `executor` in unit tests. Include its `transaction(work)` method when testing the transactional save path, and make it pass a transaction-bound query executor to `work`.
