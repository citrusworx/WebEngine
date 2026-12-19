# Nectarine Capability Register

**Status:** N01–N08 re-homed verbatim from the application-side audit; N09–N10 recorded by human
direction with corroboration status; P01–P07 appended by Gate 0.

**Provenance.** Until Gate 0 this register existed only at
`apps/corner-slice/docs/phase-2/nectarine-register.md`, inside a git-ignored application directory, and
was therefore not part of the repository record. It was investigated against installed
`@citrusworx/nectarine` 0.6.0 and `@citrusworx/webengine` 0.3.0. The content below is preserved
without renumbering, re-scoping, or retroactive editing.

**Rule.** Existing identifiers are historical. New findings append after N10 as `P*`. A finding is
never renumbered, and a capability is never assumed to be a register entry.

---

## Part 1 — N01–N08 (verbatim, historical status preserved)
# Nectarine capability register — Phase 2

Investigated against installed `@citrusworx/nectarine` 0.6.0 and
`@citrusworx/webengine` 0.3.0. No Nectarine core change was made.

Reproduce the compiler probes with:

```powershell
yarn workspace @citrusworx/corner-slice sql:probes
```

Application query contracts are asserted by
`test/catalog-contract.test.ts`; generated SQL is printed by
`yarn workspace @citrusworx/corner-slice sql:report`.

## N01 — Relational joins

- **Affected capability:** Product + variants + modifier relationships, order
  item + modifier reporting.
- **Current behavior:** The compiler emits one `from` table. `join` and
  `joins` are not part of the supported phonics. The repository course states
  joins are SQL-lab work and that the compiler does not emit them
  (`docs/nectarine/database-course/04-joins.md:7,74-76`).
- **Reproducible evidence:** The probe query includes `join: "categories"`;
  compiled output is `SELECT * FROM products`.
- **Expected behavior:** A supported join grammar should compile or reject the
  declaration; it must not silently ignore it.
- **Architectural resolution:** Load the small catalog tables independently and
  compose a snapshot in the host. Do not put raw joins in Seltzer handlers.
  A future compiler extension is a separate reviewed library change.

## N02 — LIMIT and OFFSET

- **Affected capability:** Catalog pagination and large order reports.
- **Current behavior:** `limit` and `offset` are not emitted. The MiaMakes gap
  audit records them as silently ignored (`docs/nectarine/miamakes-gap-audit.md:93`).
- **Reproducible evidence:** The probe query with `limit: 5` compiles to
  `SELECT * FROM products`.
- **Expected behavior:** Emit `LIMIT`/`OFFSET` with validated non-negative
  integers, or reject the keys.
- **Architectural resolution:** Phase 1 keeps the 47-product catalog in memory;
  host-side slicing is sufficient. Pagination that requires SQL is a later
  reviewed compiler decision.

## N03 — GROUP BY and aggregation

- **Affected capability:** Sales/category counts, promotion reporting, catalog
  dashboards.
- **Current behavior:** `COUNT(*)` and `EXISTS` compile; `GROUP BY` does not.
  `COUNT` with `orderBy` is explicitly rejected as unsupported
  (`normalize.ts:202-215`, `sql.ts:348-352`).
- **Reproducible evidence:** Compiled `countProducts` is
  `SELECT COUNT(*) FROM products`; no grouped query exists in Phase 1.
- **Expected behavior:** A grouped aggregate should compile or reject its
  declaration.
- **Architectural resolution:** Keep Phase 1 reads ungrouped. Reporting that
  needs grouping stays a future compiler task or an explicitly reviewed
  data-access design, not hidden raw SQL in handlers.

## N04 — Composite primary keys

- **Affected capability:** Natural many-to-many keys on
  `product_modifier_groups`, `product_ingredients`, `price_tiers`, and
  `bundle_component_options`.
- **Current behavior:** Each field marked `primaryKey` emits its own inline
  `PRIMARY KEY`; there is no table-level composite key support.
- **Reproducible evidence:** Probe DDL with two `primaryKey` fields produces
  two `PRIMARY KEY` clauses, which PostgreSQL rejects.
- **Expected behavior:** A table-level composite primary key, or a compiler
  error for multiple primary-key fields.
- **Architectural resolution:** Every table uses a surrogate text `id`;
  composite natural keys are emitted as `unique` indexes. This is explicit in
  `catalogSchema.yml`.

## N05 — General CHECK constraints

- **Affected capability:** Enforcing `min_select <= max_select`, exactly one
  promotion target, positive quantities, and bundle component ranges in the
  database.
- **Current behavior:** Enum fields emit `CHECK (col IN (...))` on PostgreSQL.
  There is no general expression/table CHECK grammar (`ddl.ts:570-599`).
- **Reproducible evidence:** Compiled catalog DDL contains enum checks but no
  range or cross-column checks.
- **Expected behavior:** A supported constraint declaration that compiles to a
  table CHECK, or a clear rejection.
- **Architectural resolution:** Enforce all semantic rules in
  `shared/src/catalog/pricing.ts` and `snapshot.ts`; unique indexes are the
  database backstop. Do not pretend the DB enforces ranges it does not.

## N06 — Referential cascade actions

- **Affected capability:** Deleting categories/products/variants and their
  dependent rows.
- **Current behavior:** `references`/`foreignKey` emits `REFERENCES
  table(column)` only. There is no `ON DELETE`/`ON UPDATE` grammar in the
  field spec (`ddl.ts:43-52,570-599`).
- **Reproducible evidence:** A probe with `ON DELETE CASCADE` fails with
  `SchemaCompileError: Unknown field constraint: ON DELETE CASCADE`. The
  compiler rejects this declaration rather than silently dropping it.
- **Expected behavior:** Explicitly supported referential actions, or the
  existing clear rejection until a grammar is designed.
- **Architectural resolution:** Phase 1 has no catalog delete API. Host
  maintenance must order deletes or use a future compiler extension. No
  destructive catalog operations are authorized.

## N07 — Silent acceptance of unsupported query properties

- **Affected capability:** Trusting YAML query declarations.
- **Current behavior:** Unknown keys such as `limit`, `offset`, `join`, and
  `groupBy` can be accepted and omitted from generated SQL. This is the highest
  practical risk because a query can look correct and run the wrong statement.
- **Reproducible evidence:** Probe with `limit`/`join` returns a plain
  `SELECT * FROM products`; `test/catalog-contract.test.ts` has a negative
  guard test.
- **Expected behavior:** Unknown properties should be rejected by the compiler.
- **Architectural resolution:** `assertNoUnsupportedQueryKeys` recursively
  scans catalog and order query YAML and fails the contract before SQL is
  trusted. `assertCatalogContract` also checks expected table fragments.

## N08 — JSON type casting

- **Affected capability:** `dietary_tags`, `allergen_tags`, and immutable
  order `configuration_snapshot` JSONB columns.
- **Current behavior:** SQL supports `json`/`jsonb` and `@>`, `?`, `->>`.
  Bare binds on schema JSON columns need compiler `jsonColumns` options.
  `compileResourceQuery` does not pass schema options, so inference is not
  guaranteed (see `compiler.ts:88-92`; MiaMakes gap audit notes the fork).
- **Reproducible evidence:** Seed queries use explicit `$N::jsonb`; the probe
  shows a bare `$1` without inferred cast.
- **Expected behavior:** Schema-aware casting should be automatic, or the
  application should be required to declare casts explicitly.
- **Architectural resolution:** All Phase 1 JSON binds use explicit
  `{ value: $N, cast: jsonb }`-equivalent YAML (`$N::jsonb`) and JSON.stringify
  at the executor. No reliance on inferred casts.

## Phase 1 application guard

`back/src/catalog/sql.ts`:

- `findUnsupportedQueryKeys` recursively detects `join`, `joins`, `limit`,
  `offset`, `groupBy`, `group_by`, and `having`.
- `assertNoUnsupportedQueryKeys` applies the guard to both catalog and order
  resources.
- `assertCatalogContract` compiles every named query and checks expected table
  fragments.
- `test/catalog-contract.test.ts` fails if a forbidden key appears or a query
  silently loses its intended table.

No Nectarine core modification is included. These are app-level safeguards
until the compiler behavior is formally addressed.
---

## Part 2 — N09–N10 (recorded by direction; original text not recoverable)

**Recovery status: NOT RECOVERED.** Exhaustive search found no occurrence of `N09` or `N10` in any Git
object (all refs, all history), in any tracked file, in any documentation directory, or in any other
local clone or worktree. The only copy of the register on disk ends at N08. The audit document that
contained N09–N10 is not present in this environment.

**Consequence.** The descriptions below are the human-supplied architectural directions, corroborated
against adjacent in-repository records. They are **not** the original audit text and must not be quoted
as such. The identifiers are preserved exactly as directed.

### N09 — Transaction ownership and misleading transaction API semantics

- **Affected capability:** anyone who reads `withTransaction` as a transactional API.
- **Current behavior (corroborated):** `PgSql.withTransaction(work)` pins one pooled client and releases
  it. It issues no `BEGIN`, `COMMIT`, or `ROLLBACK`. `docs/nectarine/database-course/09-transactions.md:36`
  states this directly: "Its PostgreSQL `withTransaction(work)` **pins and releases a client**, but does
  not itself issue BEGIN, COMMIT, or ROLLBACK. … The method name alone would be a misleading guide to
  behavior."
- **Corroborating evidence:** the same lesson warns that a pool is not one connection (`:32–34`), that
  catching a JavaScript exception does not repair an aborted transaction (`:40–44`), and that release
  must not be confused with rollback (`:44`).
- **Expected behavior:** a name that states the actual guarantee, plus a separate owner that begins,
  commits, and rolls back.
- **Status:** open. Addressed in principle by the shape-first transaction program; implementation is
  not authorized.
- **Note:** this is the finding the current amendment exists to close, but the amendment was not derived
  from the audit text. The correspondence is thematic, not documentary.

### N10 — Schema bootstrap and migration ledger tracking

- **Affected capability:** fresh-database bootstrap versus upgrade of an existing database.
- **Current behavior (corroborated):** the runner creates the ledger
  (`nectarine_schema_migrations`), creates missing tables from the current `*Schema.yml`, applies pending
  versioned operations, performs additive Postgres columns, then creates indexes — the order is
  documented in `docs/nectarine/database-course/10-migrations.md:34`. The ledger records version and
  checksum, skips already-applied migrations, and refuses an edited applied migration
  (`:26–28`). Per-migration operations and the ledger insert share one transaction on the Postgres
  pinned path; the whole bootstrap is explicitly **not** one global atomic migration (`:38`).
- **Expected behavior:** bootstrap and ledger behaviour are described and tested honestly, including the
  fact that a passing fresh bootstrap is weaker evidence than a passing upgrade (`:36`).
- **Status:** open. Partly addressed by the published 0.8.0 changelog wording "repeatable schema
  bootstrap", which is adjacent evidence, **not** evidence that this finding produced that capability.

### Non-identity ruling

Per direction, the published 0.8.0 MongoDB capability (C1, C2) and the vendor-specific compilation
capability (C3, C4) are **not** to be identified with N09 or N10. They are tracked separately as
reconciliation findings P05 and as capabilities C1–C6 in
[`02-capability-comparison.md`](./02-capability-comparison.md).

---

## Part 3 — P01–P07 (appended by Gate 0)

These are release-engineering findings, deliberately kept separate from capability findings.

### P01 — Published 0.8.0 has no tag and an unreachable `gitHead`

`npm` records `gitHead: d710fe0…`; that object does not exist here. The only Nectarine tag is `0.1.0`,
although 0.2.0–0.8.0 were all published. Recorded as a permanent exception in
[`01-provenance-and-recovery.md`](./01-provenance-and-recovery.md) §3.

### P02 — 0.8.0 capabilities arrived as an unreviewed working-tree snapshot

`bed3b15e` ("wip: snapshot in-progress working-tree changes on sugar-upgrades") introduced every 0.8.0
capability, its tests, the smoke harness, the CI services, and a rebuilt `dist`. The two release commits
(`be59d1bb`, `054799d7`) changed only `CHANGELOG.md` and `package.json`. Verified by `git show --stat`.

### P03 — Published 0.8.0 shipped with open live database gates

The 0.8.0 status document states that the MySQL 8.4 and MongoDB 8.0 live gates remain open, and the
release-gate page lists both as unchecked. Publication proceeded anyway. Nothing in the tarball
contradicts this; the unit tests use mocks.

### P04 — `master` documentation is stale against the published package

`docs/webengine/library-release-gates.md` on `master` still cites published `0.4.0` as Nectarine's
baseline. The release branch corrected it to `0.8.0`.

### P05 — A positional resource executor is already published

`executeMongoQuery(collection, resource, method, name, params)` takes five positional arguments and
`Mngz.runNamedQuery(resource, method, name, params?)` takes four. Both are public in 0.8.0. This is
shape debt that must be deprecated, not redefined, and it constrains the runtime design.

### P06 — An unmerged branch asserts Nectarine `1.0.0`

`v1/libraries` sets `libraries/nectarine/package.json` to `1.0.0`. It is unpublished and unreviewed.
Its disposition is unresolved (Q11) and it must not be treated as a version baseline.

### P07 — Build output is committed, so drift is structural

`dist/` and `tsconfig.tsbuildinfo` are tracked. `master` carries 84 `dist` files; 0.8.0 carries 87. The
committed artefact is what consumers of the workspace resolve, which is why the release branch had to
commit a rebuild in the same snapshot. Whatever the decision on keeping `dist`, the provenance standard
must require that `dist` matches `src` at publish time.

**Gate 0 observation.** The working tree already contains 57 line-ending-only differences under
`libraries/nectarine/dist`. That is harmless in content but it means "is the committed artefact current?"
cannot be answered by a status check alone; PR-5 has to compare content, not `git status`.

### P08 — Fresh isolated build reproduces published 0.8.0 `dist` (R6 verified)

On isolated branch `nectarine/reconcile-0.8.0`, `yarn workspace @citrusworx/nectarine typecheck` and
`build` exited 0. Two comparisons are reported separately (corrected 2026-12-18):

- Committed `libraries/nectarine/dist` vs published `0.8.0` tarball: **29 byte-identical, 58 EOL-only**;
  87/87 content-equal after line-ending normalization; 0 source-map/functional/missing/extra diffs.
- Fresh Windows `tsc` build of recovered `src` vs published tarball: **87/87 byte-identical** (independently
  reproduced by review).

Root `README.md` and `LICENSE` are byte-identical; packed `package.json` is EOL-normalized equal only
(3633 vs 3508 bytes). `pack:check` reports 90 packed files. This resolves B0-8/R6 and supplies PR-5
evidence for 0.8.0; it does not release-qualify the published version. The unreachable published
`gitHead` remains a separate provenance exception (D-N29).

### P09 — Committed lockfile is stale relative to workspace packages

`master`'s committed `yarn.lock` lacked workspace descriptors for tracked packages (for example
`@citrusworx/citrusworx-front@workspace:apps/citrusworx/front`), so `yarn install --immutable` failed on
a clean checkout.

**Resolved 2026-12-18 (B0-9):** `yarn.lock` was reconciled with tracked workspace manifests and
committed (18,419 → 10,703 lines). Added 7 missing workspace entries (6 site frontends and correct
`tooling/sugar` case); removed 9 stale workspace dirs that no longer exist (drewwinkles, kiwipress apps,
miamakes apps) and 792 dead npm resolution strings (1,068 descriptor keys). No third-party version
changed for packages remaining in the graph. Material additions:
`@citrusworx/juiceui@npm:1.0.0` (pinned exact `1.0.0` by `apps/juice` while the workspace is `2.0.0`,
flagged for review) and transitive `@citrusworx/sigjs@npm:1.1.2`. `yarn install --immutable` exits 0 in
a fresh checkout with no `node_modules`.

### P10 — One clean-checkout unit test depends on an untracked application

`libraries/nectarine/src/compiler/no-hardcoded-sql.test.ts` reads
`apps/miamakes/back/src/store`, which exists only in the main working tree as an untracked local app. In
the isolated clean worktree the full Nectarine suite is 16/17 files passed and 214/215 tests passed; the
single failure is `ENOENT` for that path. This was reported as a failure, not waived or rewritten in R1
(B0-10). All other Nectarine tests and the targeted export/vendor/migration/PG suites pass.

**Resolved 2026-12-18 (B0-10):** the assertion now scans the tracked fixture
`libraries/nectarine/src/compiler/__fixtures__/miamakes-store/` (7 `.ts` files mirrored from the local
store) instead of the untracked app path. Verified with MiaMakes absent: the test passes and the full
suite is 17/17 files, 215/215 tests.

### P11 — Post-release live verification is not release qualification

R1 ran disposable-server integration checks for PostgreSQL 17, MySQL 8.4, and MongoDB 8.0; all passed
(migrations, ledger retry/skip, rollback semantics where supported, named CRUD, vendor-aware compilation,
kernel lifecycle, and Seltzer HTTP). Published 0.8.0 shipped with its MySQL/Mongo gates open, and no
human has approved a new release gate. R1 therefore marks capabilities at most `Consumer verified` and
never `Release qualified` (D-N33). See
[`r1/09-vendor-capability-matrix.md`](./r1/09-vendor-capability-matrix.md).

### P12 — Gate 0-R3 closes the reproducibility blockers

Gate 0-R3 accepted the independent review of `486da09b` for its stated recovery/reproducibility scope.
B0-8 is closed (fresh 87/87 byte-identical build; committed `dist` 29 byte-identical + 58 EOL-only),
B0-9 is closed (fresh no-`node_modules` immutable install; lockfile unchanged; workspace removals match
tracked manifests; the `apps/juice` exact Juice `1.0.0` pin explains the published Juice/Sig.js 1.1.2
resolutions), and B0-10 is closed for clean-checkout reproducibility (tracked fixture; 17/17 files,
215/215 tests with Mia Makes absent). This does not release-qualify `0.8.0` and does not approve D-N31.

### P13 — Consumer conformance remains an application-level gap (F-R3-01)

The `no-hardcoded-sql` guard now protects a tracked fixture snapshot, not live Mia Makes source. The
Nectarine package remains independently testable, but future application drift is not detected by the
library test. WebEngine's release gate states "App/kernel code never embeds SQL" and has cited this
application test as evidence, which is an ownership mismatch. The proposed model keeps the policy in
WebEngine engineering assurance, live-source evidence with the application, and the library free of app
dependencies. No enforcement tool is implemented in Gate 0-R3.

---

## Part 4 — Register maintenance

- Append-only after N10. `P*` findings are release-engineering; `N*` are capability gaps.
- New capability findings discovered from the 0.8.0 recovery are recorded as capabilities C1–C9 in
  [`02-capability-comparison.md`](./02-capability-comparison.md) until a human assigns identifiers.
- Historical status wording ("hostable alpha", "investigated against 0.6.0") is preserved even where it
  is now out of date.

