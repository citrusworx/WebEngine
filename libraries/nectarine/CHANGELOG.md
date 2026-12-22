# @citrusworx/nectarine

## 0.9.0

### Minor Changes

- Add driver-free contracts for errors, transaction outcomes and diagnostic events.
- Add managed Postgres transactions with proven `committed`, `rolledBack` and `unknown` outcomes, `onUnknown`, savepoints and pinned-client scopes.
- Add structured diagnostics, `inspect()`, and unified `create*Connection` factories on adapter subpaths.
- Add a driver-free resource runtime with named and catch-all handlers and an unbound policy.
- Add `runMigrations` with post-run callbacks and `applySeeds` with `all` / `document` / `none` atomicity.
- Reject unknown declarative keys in query and schema YAML instead of silently compiling a different statement.

### Patch Changes

- Record the published 0.8.0 baseline in git. Capabilities were recovered from `chore/release-cut-2026-12-03`.
- Replace application-coupled Blackwater tests with self-contained fixtures. The library suite no longer requires an application checkout.

### Breaking Changes

- Strict validation rejects declarations that previously compiled after silently dropping keys: `limit`, `offset`, `join`, `groupBy`, canonical `count`, schema `constraints`, and field options such as `values` and `required`.

## 0.8.0

> Published as **0.8.0**. The 0.7.0 version was cut but never published; 0.8.0 is the registry version.

### Minor Changes

- Add MySQL named upserts and repeatable schema bootstrap. Add MongoDB resource collection and index setup plus named CRUD with scalar parameter binding.
## 0.6.0

### Minor Changes

- f343927: Compile COUNT, EXISTS, and JSONB `@>` / `?` / `->>` from named YAML phonics (Postgres-first; MySQL rewrites JSONB operators at query time).
- 4a0b598: Compile INSERT `onConflict` phonics to Postgres `ON CONFLICT … DO NOTHING` / `DO UPDATE SET col = EXCLUDED.col` (MySQL rejects this subset at query time).
- 6fac3e4: Compile `returning` on UPDATE and DELETE (Postgres `RETURNING`; MySQL rejects it at query time, same as `ON CONFLICT`). Schema `json` / `jsonb` columns can cast bare binds, and the Postgres adapter JSON-encodes objects and arrays on `$N::json` / `$N::jsonb` so JavaScript arrays are not sent as Postgres arrays.
- dc82995: ON CONFLICT merge

### Patch Changes

- ba0b206: Record published npm 0.4.0 in the workspace manifest. That publish did not commit the version bump. No new compiler surface. Pending ON CONFLICT changesets still make the next intentional publish 0.5.0.
- 93a3bbe: MySQL-escape JSONB `@>` string constants so backslashes survive CAST(... AS JSON).
- 53f27b5: Rebuild `libraries/nectarine/dist` so workspace hosts pick up the ON CONFLICT compiler from #81 (no new phonics surface).
- 910b8f1: Reject COUNT with ORDER BY, rewrite MySQL JSONB `@>` string constants, and quote has_key binds with JSON_QUOTE.

## 0.5.0

> Published 2026-10-04. Reconstructed from `docs/nectarine/nectarine-status.md` and the release checklist: the original entry was never committed.

### Minor Changes

- Compile INSERT `onConflict` to Postgres `ON CONFLICT … DO NOTHING` / `DO UPDATE SET col = EXCLUDED.col` (MySQL rejects this subset at query time).

## 0.4.0

> Published 2026-09-15. Reconstructed from the same records: that publish did not commit its version bump or a changelog entry.

### Minor Changes

- Compile `COUNT`, `EXISTS`, and JSONB `@>` / `?` / `->>` from named YAML phonics (Postgres-first).

## 0.3.0

### Minor Changes

- aec9ec7: Add a YAML-driven schema migrator: versioned `renameColumn` / `dropColumn` / `changeType` ops compiled to DDL, a `nectarine_schema_migrations` ledger, and `applyMigrations()` so apps can evolve beyond additive `ADD COLUMN`. Destructive ops require `destructive: true` and a matching `confirm` token; silent schema-diff DROPs are out of scope.

## 0.2.0

### Minor Changes

- a85ffb4: Export `listApiOperations` / `loadApiOperations` so Seltzer hosts can flatten Blackwater-style `*API.yml` without rewriting the compiler.
- ebe30a7: Compile Blackwater `type: SELECT` query YAML (and `read` as `get`) onto the phonics compiler. Closed where/orderBy fragment grammar; no hard-coded SQL in app code.
- 39b06f0: Allow a validated `jsonb` / `json` bind cast on compiled query values, and document Postgres JSONB as first-class for named document-store queries.
- da4d534: Rewrite compiler `$1` / `$N::jsonb` binds to MySQL `?` in `createMysqlAdapter.query()`, so compiled SQL can run on MySQL without changing the Postgres compiler.
- ff777bb: Prepare an honest public 0.2.0: MIT license and package metadata, `js-yaml` as a runtime dependency, optional `pg` / `mysql2` / `mongodb` peers, and stop re-exporting adapters from the package root so installing `@citrusworx/nectarine` does not require a database driver. Import adapters from `@citrusworx/nectarine/adapters/pg`, `/ms`, or `/mg`.
- 39c325b: Compile CREATE TABLE / indexes from `*Schema.yml` (Postgres JSONB first-class). Blackwater migrate() runs named compiled DDL; hand-written phase3-ddl is retired.

### Patch Changes

- d6c213e: Quote mixed-case SQL identifiers so Postgres does not fold `originalPrice` / `isNew` / `isActive` to lowercase.

## 0.1.0

### Minor Changes

- Added READMEs to each

## 0.0.2

### Patch Changes

- e7a1584: Release preparation
- e7a1584: Standardize library package manifests for independent publishing, align build outputs with published entrypoints, and add Changesets-based release automation for the monorepo.
