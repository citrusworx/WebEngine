# R1 Deliverable 3 — File-Level Integration Inventory

**Date:** 2026-12-17
**Status:** verification record; awaiting independent review.
**Branch:** `nectarine/reconcile-0.8.0` (base `dd8c12de`).

---

## 1. Recovered baseline summary (83 files)

| Category | Count | Change types |
|---|---:|---|
| `.github/workflows/nectarine-package.yml` | 1 | M |
| `docs/nectarine/**` + `docs/webengine/nectarine-kernel-contract.md` | 8 | M |
| `engines/webengine/src/kernel/modules/**` | 3 | M |
| `engines/webengine/dist/kernel/modules/**` | 6 | M |
| `libraries/nectarine/src/**` non-fixture | 12 | M 11, A 1 |
| `libraries/nectarine/src/compiler/__fixtures__/blackwater/**` | 34 | A |
| `libraries/nectarine/dist/**` | 16 | M 13, A 3 |
| `libraries/nectarine/examples/database-smoke.ts` | 1 | A |
| `libraries/nectarine/CHANGELOG.md` | 1 | M |
| `libraries/nectarine/package.json` | 1 | M |
| **Total** | **83** | |

This count excludes R1 reconciliation records, the decision register, HANDOFF, and the two consumer
manifest range changes listed in §4.

The 2026-12-18 follow-up adds 7 tracked fixture files under
`libraries/nectarine/src/compiler/__fixtures__/miamakes-store/` to make `no-hardcoded-sql.test.ts`
self-contained (B0-10 resolved); those fixture files are not part of the 83-file 0.8.0 recovery count.

---

## 2. Source, test, engine, CI and documentation files

| File | Status | Role |
|---|---|---|
| `.github/workflows/nectarine-package.yml` | M | Adds CI services and smoke step for MySQL 8.4 and MongoDB 8.0 |
| `docs/nectarine/README.md` | M | Recovered doc correction |
| `docs/nectarine/database-course/lab/README.md` | M | Recovered doc correction |
| `docs/nectarine/nectarine-mongodb.md` | M | Mongo capability docs |
| `docs/nectarine/nectarine-mysql.md` | M | MySQL capability docs |
| `docs/nectarine/nectarine-status.md` | M | `0.8.0` status page; records open live gates at release |
| `docs/nectarine/production.md` | M | Doc correction |
| `docs/nectarine/release-checklist.md` | M | Rewritten release checklist |
| `docs/webengine/nectarine-kernel-contract.md` | M | Kernel contract update |
| `engines/webengine/src/kernel/modules/nectarine-module.ts` | M | Host integration support |
| `engines/webengine/src/kernel/modules/nectarine-routes.ts` | M | Host route support |
| `engines/webengine/src/kernel/modules/seltzer-http.test.ts` | M | Consumer test adjustment |
| `libraries/nectarine/CHANGELOG.md` | M | `0.8.0` entry and unpublished `0.7.0` disclosure |
| `libraries/nectarine/package.json` | M | Version `0.6.0` → `0.8.0`; adds `test:databases` script |
| `libraries/nectarine/examples/database-smoke.ts` | A | Live MySQL/MongoDB smoke harness |
| `libraries/nectarine/src/adapters/mg/mgz.ts` | M | Mongo resource setup and named query entry points |
| `libraries/nectarine/src/adapters/mg/mgz.test.ts` | M | Mongo unit tests |
| `libraries/nectarine/src/adapters/mg/resources.ts` | A | Mongo collection/index and named-query execution |
| `libraries/nectarine/src/adapters/ms/placeholders.ts` | M | Backtick-aware JSON operator rewriting |
| `libraries/nectarine/src/adapters/ms/placeholders.test.ts` | M | Unit tests for C6 |
| `libraries/nectarine/src/compiler/normalize.ts` | M | MySQL `onDuplicateKeyUpdate` normalization |
| `libraries/nectarine/src/compiler/sql.ts` | M | Vendor-aware identifier quoting; MySQL upserts |
| `libraries/nectarine/src/compiler/compiler.blackwater.test.ts` | M | Fixture/vendor tests |
| `libraries/nectarine/src/compiler/compiler.blackwater.ddl.test.ts` | M | Fixture DDL tests |
| `libraries/nectarine/src/compiler/no-hardcoded-sql.test.ts` | M | MiaMakes guard test; made self-contained via tracked fixture `__fixtures__/miamakes-store/` in 2026-12-18 follow-up (B0-10 resolved) |
| `libraries/nectarine/src/config/api.test.ts` | M | Config/API test adjustment |
| `libraries/nectarine/src/migrate/runner.ts` | M | MySQL migration path executes directly; Postgres keeps transactional path |

### Blackwater fixture corpus (34 added files)

`libraries/nectarine/src/compiler/__fixtures__/blackwater/init.sql` plus three YAML files
(`*API.yml`, `*Queries.yml`, `*Schema.yml`) for each of 11 resources: `booking`, `client`, `coach`,
`course`, `enrollment`, `lesson`, `mix_review`, `order`, `product`, `session`, `waitlist`
(1 + 11 × 3 = 34).

---

## 3. Compiled output files recovered

### `libraries/nectarine/dist/**` (16)

- Modified: `adapters/mg/mgz.{d.ts,js,js.map}`
- Added: `adapters/mg/resources.{d.ts,js,js.map}`
- Modified: `adapters/ms/placeholders.{js,js.map}`
- Modified: `compiler/normalize.{js,js.map}`
- Modified: `compiler/sql.{d.ts,js,js.map}`
- Modified: `migrate/runner.{d.ts,js,js.map}`

### `engines/webengine/dist/kernel/modules/**` (6)

- Modified: `nectarine-module.{d.ts,js,js.map}`
- Modified: `nectarine-routes.{d.ts,js,js.map}`

---

## 4. Integration records and consumer manifest changes

| Path | Status | Note |
|---|---|---|
| `engines/webengine/package.json` | M | Only `@citrusworx/nectarine` range `^0.6.0` → `^0.8.0` (D-N32) |
| `packages/kiwipress/package.json` | M | Only `@citrusworx/nectarine` range `^0.6.0` → `^0.8.0` (D-N32) |
| `docs/nectarine/reconciliation/**` | A | Gate 0 records, R1 deliverables, amendments |
| `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` | A | Decision register with R1 additions |
| `docs/engineering/HANDOFF.md` | M | Gate 0 and R1 handoff appendices |

---

## 5. Excluded from recovery

The release branch contains unrelated changes that were deliberately not recovered: changesets,
workspace/app files, Juice and other library work, additional CI workflows, `.gitignore`/`.dockerignore`
changes, and unrelated docs. The unrelated commits `5897f138` and `3d9cfe6b` are not represented in R1.
`docs/webengine/library-release-gates.md` was **not** recovered because its branch version mixes the
Nectarine `0.8.0` baseline with unrelated changes; stale `0.4.0` references on `master` remain B0-7.

## 6. Uncommitted worktree noise

The following were intentionally not staged or committed in R1: install-generated `yarn.lock` rewrite
(reconciled and committed in the 2026-12-18 follow-up; B0-9 resolved), EOL-only `libraries/nectarine/dist`
differences from running the build on Windows, and `engines/webengine/tsconfig.tsbuildinfo`. The
build-generated `dist` content matched the published tarball after normalization; EOL-only noise was
restored from the index and remains uncommitted.
