# Gate 0 — Published Capability Comparison: Working Tree vs Published 0.8.0

**Status:** investigation complete; awaiting human approval.
**Baseline compared:** `master` (`dd8c12de`) vs `chore/release-cut-2026-12-03` (nectarine `0.8.0`) vs the
published npm tarball `0.8.0`.
**Rule applied:** nothing published is discarded, and nothing published is assumed reviewed.

---

## 1. How the capabilities entered git

This matters more than the feature list.

| Commit | Date | What it did to `libraries/nectarine` |
|---|---|---|
| `bed3b15e` "wip: snapshot in-progress working-tree changes on sugar-upgrades" | 2026-12-01 | Added **all** of the 0.8.0 capabilities, their tests, the live smoke harness, the CI services, the Blackwater fixture corpus, **and** the rebuilt `dist/` |
| `be59d1bb` "cut … nectarine 0.7.0 …" | 2026-12-03 | Touched **only** `CHANGELOG.md` (+8) and `package.json` (version) |
| `054799d7` "reconcile published versions and cut corrective patches" | 2026-12-03 | Touched **only** `CHANGELOG.md` (+4/-1) and `package.json` (version) |

Verified by `git show --stat` and `git log --all --diff-filter=A` on each path.

**Conclusion:** the published 0.8.0 capabilities were never presented as reviewed feature commits. They
arrived as a working-tree snapshot, and the two release commits changed version metadata only. This is
consistent with Q6's direction: recover them, then review them independently.

Scale of the delta: `git diff --stat master chore/release-cut-2026-12-03 -- libraries/nectarine` reports
**65 files, +2050 / -115**, of which roughly 14 source or test files and 49 fixture/`dist` files.

---

## 2. Capability-by-capability comparison

### C1 — MongoDB resource setup (collections and indexes)

| | |
|---|---|
| **Published evidence** | `dist/adapters/mg/mgz.d.ts` declares `ensureResource(resource: LoadedResource): Promise<void>` |
| **Source** | `src/adapters/mg/mgz.ts` (+25), `src/adapters/mg/resources.ts` (`mongoCollectionName`, `mongoIndexes`) |
| **Behaviour (read)** | Collection name comes from `schema.collection` and is required. `schema.indexes` must be a map; each entry needs `keys` with `1 \| -1` values and optional boolean `unique`. `createCollection` is attempted; error code `48` (namespace exists) is swallowed, every other error rethrown; indexes are then created. |
| **Tests** | `src/adapters/mg/mgz.test.ts` +44 (unit, mocked driver) |
| **Live verification** | **Not done.** The 0.8.0 release gates list "MongoDB 8.0" as an open box |
| **In `master`?** | No |
| **Risk if discarded** | Mongo hosts lose schema-driven setup; the published API breaks |

### C2 — MongoDB named-query execution

| | |
|---|---|
| **Published evidence** | `dist/adapters/mg/resources.d.ts` exports `executeMongoQuery(collection, resource, method, name, params)`, `MongoQueryParams`, `mongoCollectionName`, `mongoIndexes`; `Mngz.runNamedQuery(resource, method, name, params?)` |
| **Source** | `src/adapters/mg/resources.ts` (97 lines) |
| **Behaviour (read)** | Binds are YAML `{ $param: "name" }` placeholders resolved against a **scalar-only** parameter record (string, finite number, boolean, null). Nested objects/arrays are walked. `create` → `insertOne`; `get` → `findOne` when `one: true`, otherwise `find().toArray()`; `update` → `updateOne(filter, { $set })`; `delete` → `deleteOne`. Update and delete require a **non-empty filter**, otherwise they throw. Unknown query names throw with `resource.method.name`. |
| **Tests** | `mgz.test.ts` (+44) covers the adapter path |
| **Live verification** | **Not done** (open MongoDB gate) |
| **In `master`?** | No |
| **Risk if discarded** | Loss of a published capability and of the only Mongo execution contract |
| **Design note** | The published signature is **positional** (`executeMongoQuery(collection, resource, method, name, params)` — five arguments). It is the anti-pattern this program exists to correct, and it is already public. It must be preserved and deprecated, not redefined. |

### C3 — Vendor-aware SQL compilation

| | |
|---|---|
| **Published evidence** | `dist/compiler/sql.d.ts`: `CompileQueryOptions.vendor?: "postgres" \| "mysql"` |
| **Source** | `src/compiler/sql.ts` (+76/-?) — `vendor` threaded through `ident()` → `quoteIdentPath(name, vendor)`, and through select lists, COUNT aliases, JSON operands, predicates |
| **Behaviour (read)** | The compiler can emit **MySQL-quoted** identifiers (backticks) at compile time instead of relying on the adapter's rewrite pass. Default remains Postgres. |
| **Tests** | `compiler.ops.test.ts`, `compiler.blackwater.test.ts`, `placeholders.test.ts` adjustments |
| **Live verification** | PostgreSQL path covered by fixtures; **MySQL gate open** |
| **In `master`?** | No |

### C4 — MySQL named upserts (`onDuplicateKeyUpdate`)

| | |
|---|---|
| **Published evidence** | Behaviour only; no new declaration. Changelog: "Add MySQL named upserts" |
| **Source** | `src/compiler/normalize.ts` (+6), `src/compiler/sql.ts` |
| **Behaviour (read)** | `onDuplicateKeyUpdate` is legal **only** on INSERT, requires `vendor: "mysql"`, cannot be combined with `onConflict`, and every named column must already appear in `insert.columns`. Emits `ON DUPLICATE KEY UPDATE col = …`. Rejected on other methods with `QueryCompileError`. |
| **Tests** | `compiler.ops.test.ts` |
| **Live verification** | **MySQL gate open** |
| **In `master`?** | No |

### C5 — Revised MySQL migration behaviour

| | |
|---|---|
| **Published evidence** | `dist/migrate/runner.d.ts` documentation text changed; `runner.js` (+28) |
| **Source** | `src/migrate/runner.ts` (+28/-?) — `runInTransaction` returns `work(query)` directly for `vendor === "mysql"` |
| **Behaviour (read)** | Postgres keeps `BEGIN`/`COMMIT`/`ROLLBACK`, using `execute.withTransaction` when supplied. **MySQL no longer emits `START TRANSACTION` / `COMMIT` / `ROLLBACK`**, because DDL implicitly commits and the statement was misleading. `master` still emits `START TRANSACTION` for MySQL. |
| **Tests** | `runner.test.ts` |
| **Live verification** | **MySQL gate open** |
| **In `master`?** | No — `master` has the older behaviour |
| **Compatibility note** | This is a **behavioural change to a public function** already published. It must be documented as such, not silently re-derived. |

### C6 — MySQL JSONB rewriting with backtick identifiers

| | |
|---|---|
| **Published evidence** | Behaviour only |
| **Source** | `src/adapters/ms/placeholders.ts` (+16) |
| **Behaviour (read)** | The JSONB operator rewriter now recognises `` ` `` as an identifier quote alongside `"`, so vendor-quoted SQL passing through the adapter is not mangled. |
| **Tests** | `placeholders.test.ts` (+22) |
| **Live verification** | **MySQL gate open** |
| **In `master`?** | No |

### C7 — Live database smoke infrastructure

| | |
|---|---|
| **Published evidence** | `package.json` script `test:databases` → `tsx examples/database-smoke.ts`; tarball `fileCount: 90` |
| **Source** | `examples/database-smoke.ts` (217 lines), `.github/workflows/nectarine-package.yml` (+36) with MySQL 8.4 and MongoDB 8.0 service containers and a smoke step |
| **Behaviour (read)** | Requires `NECTARINE_SMOKE_DATABASE` plus host/user/password env; creates uniquely suffixed collections and tables (`nectarine_items_<uuid>`), drives migrations and the kernel lifecycle (`runKernelLifecycle`, `startSeltzerFromKernel`) against live servers |
| **Verification** | The harness exists; the workflow records no passing live run at 0.8.0 |
| **In `master`?** | No |
| **Value** | This is the harness the assurance plan needs. Rebuild only if recovery fails; it did not fail. |

### C8 — Declarations, exports, manifest

| | |
|---|---|
| **Published additions** | `dist/adapters/mg/resources.{d.ts,js,js.map}`; `mgz.d.ts` (+8: imports, `ensureResource`, `runNamedQuery`, `MongoQueryParams` re-export); `sql.d.ts` (+1: `vendor`) |
| **Unchanged** | Root `index.d.ts` is identical between `master` and 0.8.0 — adapters are still not re-exported from the root, and `package-exports.test.ts` still enforces it |
| **Manifest delta** | `version` 0.6.0 → 0.8.0; `scripts.test:databases` added |
| **Verification** | File list and all 87 file contents verified equal to the published tarball |

### C9 — Documentation and changelog records

| File | Delta on release branch |
|---|---|
| `libraries/nectarine/CHANGELOG.md` | +10 (the 0.8.0 entry and the 0.7.0 note) |
| `docs/nectarine/nectarine-status.md` | rewritten: baseline 0.8.0, states both live gates **open** |
| `docs/nectarine/nectarine-mysql.md` | +25 |
| `docs/nectarine/nectarine-mongodb.md` | +26 |
| `docs/nectarine/release-checklist.md` | rewritten (see `04-release-provenance-standard.md`) |
| `docs/nectarine/production.md`, `README.md`, `database-course/lab/README.md` | small corrections |
| `docs/webengine/library-release-gates.md` | Nectarine section moved to the 0.8.0 baseline with two open live gates |

**`master` documentation is stale in the opposite direction:** its release-gate page still cites
published **0.4.0**.

---

## 3. What `master` has that 0.8.0 does not

Nothing in `libraries/nectarine` source. `git diff --stat` shows additions only, plus the two
behavioural replacements (C5, C6) and the `vendor` threading. Two `master`-only conditions are worth
recording:

- `master`'s `dist` is 84 files and self-consistent with `master`'s `src`.
- **Correction (recorded, not silently edited).** An earlier draft of this document claimed that the 74
  uncommitted working-tree entries did not touch `libraries/nectarine`. That claim was wrong. The working
  tree carries **57 modified files under `libraries/nectarine/dist`**, and every one is a line-ending-only
  difference: `git diff` reports "in the working copy of … LF will be replaced by CRLF the next time Git
  touches it". No `dist` content differs, and `libraries/nectarine/src/adapters/mg/resources.ts` and
  `dist/adapters/mg/resources.d.ts` are both absent from the working tree, so the tree is **not** a
  partial 0.8.0 restore. The condition pre-dates this investigation; no command run during Gate 0 wrote to
  that directory.

---

## 4. Verification status summary

| Capability | Source recovered | Unit tests | Live database | Published |
|---|---|---|---|---|
| C1 Mongo setup | Yes | Yes (mocked) | **No** | Yes |
| C2 Mongo named CRUD | Yes | Yes (mocked) | **No** | Yes |
| C3 Vendor compile | Yes | Yes (fixtures) | PG only | Yes |
| C4 MySQL upserts | Yes | Yes | **No** | Yes |
| C5 MySQL migration path | Yes | Yes | **No** | Yes |
| C6 MySQL JSONB quoting | Yes | Yes | **No** | Yes |
| C7 Smoke harness | Yes | n/a | **Harness exists, no recorded green run** | Script only |

**Published does not mean verified.** The 0.8.0 status document says so in its own words: "The live
MySQL and MongoDB release gates are still open."

---

## 5. Required actions before these capabilities are re-landed

1. Review each capability as a normal change: source, tests, docs, behaviour notes (Q6).
2. Recover and keep the fixture corpus (`src/compiler/__fixtures__/blackwater/**`, 14 resources,
   ~1,400 lines of YAML) — it is the broadest declarative contract sample in the repository.
3. Re-verify `src → dist` equality in a scratch worktree (action R6).
4. Run the smoke harness against disposable MySQL 8.4 and MongoDB 8.0 before any release claim
   (Q4's "where verified database capabilities support it" applies here too).
5. Do not present the recovered source as newly designed. It is recovered source, reviewed.

---

## 6. Reproduction

```
git diff --stat master chore/release-cut-2026-12-03 -- libraries/nectarine
git diff master chore/release-cut-2026-12-03 -- libraries/nectarine/src/compiler/sql.ts
git show bed3b15e --stat -- libraries/nectarine
git show 054799d7 --stat -- libraries/nectarine
```

Published declarations:
`https://registry.npmjs.org/@citrusworx/nectarine/-/nectarine-0.8.0.tgz` →
`package/dist/adapters/mg/resources.d.ts`, `package/dist/compiler/sql.d.ts`.

