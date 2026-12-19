# R1 Deliverable 5 — Published API Compatibility

**Date:** 2026-12-17
**Status:** verification complete; awaiting independent review.
**Baselines:** `master` at `dd8c12de` (Nectarine `0.6.0`) vs recovered `0.8.0` (verified equal to the
published `0.8.0` tarball `dist` 87/87).

---

## 1. Package surface comparison

| Surface | `master` 0.6.0 | Recovered 0.8.0 | Compatibility |
|---|---|---|---|
| Package name/version | `@citrusworx/nectarine` `0.6.0` | `@citrusworx/nectarine` `0.8.0` | Version bump only |
| `files` | `["dist"]` | `["dist"]` | Unchanged |
| Export subpaths | `.`, `./config`, `./api`, `./compiler`, `./migrate`, `./adapters/mg`, `./adapters/ms`, `./adapters/pg`, `./util` | Same nine | Unchanged |
| Peer dependencies | `mongodb ^7.0.0`, `mysql2 ^3.0.0`, `pg ^8.0.0` | Same | Unchanged |
| Scripts | Existing scripts | Same plus `test:databases` | Additive |
| Root `dist/index.d.ts` | Baseline | **Identical** | No root export change; adapters remain subpath-only |
| `package-exports.test.ts` | Present | Present and passing | 113 targeted tests include export contract test (6 files / 113 tests) |

---

## 2. Declaration changes (master 0.6.0 → recovered/published 0.8.0)

Only four `.d.ts` files changed; no public declaration was removed or redefined.

| Declaration file | Change | Classification |
|---|---|---|
| `dist/adapters/mg/mgz.d.ts` | Adds `ensureResource(resource)`, `runNamedQuery(resource, method, name, params?)`, imports/re-exports `MongoQueryParams` | Additive |
| `dist/adapters/mg/resources.d.ts` | New module exporting `MongoQueryParams`, `mongoCollectionName`, `mongoIndexes`, `executeMongoQuery` | Additive (new file) |
| `dist/compiler/sql.d.ts` | `CompileQueryOptions` gains optional `vendor?: "postgres" \| "mysql"` | Additive optional property |
| `dist/migrate/runner.d.ts` | Documentation comment updated for MySQL migration behavior; exported signatures unchanged | Non-breaking documentation change |

Behavioral changes to already-published functions (recorded, not hidden):
- **C5 — MySQL migration path:** `applyMigrations` no longer emits `START TRANSACTION`/`COMMIT`/`ROLLBACK`
  for MySQL; it executes operations directly because DDL implicit-commits. PostgreSQL path retains
  transactional behavior when `execute.withTransaction` is supplied. This was published in `0.8.0`; R1
  preserves it and verifies it live (Deliverable 7).
- **C6 — MySQL JSONB rewriting:** adapter rewriter recognizes backticks as identifier quotes alongside
  double quotes, so vendor-quoted SQL is not mangled (verified in Deliverable 7).
- **C4 — MySQL named upserts:** `onDuplicateKeyUpdate` accepted only on INSERT with `vendor: "mysql"`,
  rejected on other methods/vendors; requires named columns to be in `insert.columns`.
- **C1/C2 — Mongo capability:** collection/index setup and named query execution added; positional
  signatures preserved and marked for future deprecation, not redefined.
- **C3 — Vendor-aware compilation:** optional `vendor` threading; default remains PostgreSQL.

---

## 3. Compatibility verification performed

| Check | Result |
|---|---|
| Declaration diff `master` → recovered `0.8.0` | 4 files changed/added as above; root index identical; no removals |
| `package-exports.test.ts` | Passed inside targeted run (6 files / 113 tests) |
| Recovered `typecheck` | exit 0 |
| Recovered `build` | exit 0; fresh Windows build matches published tarball 87/87 byte-identical; committed `dist` 29 byte-identical + 58 EOL-only (content-equal after normalization) |
| Consumer engine `typecheck` | exit 0 with `engines/webengine` linked to workspace `0.8.0` |
| Consumer engine tests | 6 files passed, 60 tests passed |
| Nectarine targeted suite | 6 files passed, 113 tests passed |
| Full Nectarine unit suite | R1: 16/17 files, 214/215 tests (B0-10); 2026-12-18 follow-up: 17/17 files, 215/215 tests after fixture relocation (B0-10 resolved) |
| Consumer manifests | `engines/webengine` and `packages/kiwipress` range changed `^0.6.0` → `^0.8.0` only; versions unchanged |

---

## 4. Gaps / risks

- `docs/nectarine/nectarine-api.md` still documents nonexistent `extendSchema()`/`validateData()`; this is
  documentation drift (PR-9/B0-7), not a runtime API change, and was not edited in R1.
- No checked-in exported-name snapshot test exists yet; export surface was verified manually and by
  existing `package-exports.test.ts`. PR-8 remains partially automated.
- `libraries/nectarine/README.md` still claims version `0.5.0`; not edited in R1.
- No published API was removed or renamed; `withTransaction` keeps its name and semantics for PostgreSQL.
