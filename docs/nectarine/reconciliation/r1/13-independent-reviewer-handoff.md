# R1 Deliverable 13 — Independent Reviewer Handoff

**Date:** 2026-12-17
**Status:** ready for independent engineering review. **Stop after verification; do not self-approve.**
**Branch to review:** `nectarine/reconcile-0.8.0` (based on `master` `dd8c12de`).
**Do not:** merge to `master`, push/publish, deploy, create tags, rewrite history, or start B1 before
review and human approval.

---

## 1. Review scope

Review the R1 branch content:
1. Recovered Nectarine-relevant `0.8.0` source, tests, docs, CI, smoke harness, and compiled `dist`
   (83 files; see Deliverable 3).
2. Consumer integration range changes in `engines/webengine/package.json` and
   `packages/kiwipress/package.json` (`^0.6.0` → `^0.8.0` only; versions unchanged).
3. Reconciliation records: Gate 0 `docs/nectarine/reconciliation/README.md`, `01`–`05`;
   `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` (including proposed D-N31–D-N33);
   R1 Deliverables 1–13 under `docs/nectarine/reconciliation/r1/`;
   `docs/engineering/HANDOFF.md` appendices.
4. Confirm proposed contracts remain proposed (not implemented): shape-first APIs, strict validation,
   managed transactions/outcomes, concurrency, diagnostics, seed atomicity, runtime.
5. Confirm Corner Slice, main tree, versions, and unrelated release-branch content were not modified.

---

## 2. Verification evidence to review

| Verification | Result | Record |
|---|---|---|
| `yarn workspace @citrusworx/nectarine typecheck` | exit 0 | Deliverables 4, 5 |
| `yarn workspace @citrusworx/nectarine build` | exit 0; 87 `dist` files | Deliverables 4, 5 |
| Fresh `dist` vs published `0.8.0` tarball | 87/87 exact content after EOL normalization; 0 EOL-only in dist, 0 differ, 0 source-map/functional/missing/extra diffs | Deliverable 4 |
| `yarn workspace @citrusworx/nectarine test` | **16/17 files, 214/215 tests**; one real failure `ENOENT` on untracked `apps/miamakes/back/src/store` | Deliverables 4, 12 |
| Targeted export/compiler/migration/PG/MySQL/Mongo unit subset | 6 files / 113 tests passed | Deliverables 4, 5 |
| `yarn workspace @citrusworx/webengine typecheck` | exit 0 | Deliverables 4, 5 |
| `yarn workspace @citrusworx/webengine test` | 6 files / 60 tests passed | Deliverables 4, 5 |
| `pack:check` | 90 packed files | Deliverable 4 |
| PostgreSQL 17 live disposable checks | Direct adapter + migrations rollback/retry/skip + vendor compile + named CRUD; kernel + Seltzer HTTP CRUD; exit 0 | Deliverable 6 |
| MySQL 8.4 live smoke (`test:databases`) | Migrations + upsert + JSON path + CRUD + kernel/Seltzer HTTP; exit 0 | Deliverable 7 |
| MongoDB 8.0 live smoke (`test:databases`) | ensureResource idempotency + unique index + named CRUD + kernel/Seltzer HTTP; exit 0 | Deliverable 8 |
| Vendor capability matrix | Separated PG/MySQL/MongoDB; no `Release qualified` | Deliverable 9 |
| Provenance conformance PR-1…PR-10 | PR-5/PR-6 verified; PR-1 exception; PR-2/4/7/9 fail; PR-3 pass manual; PR-8/10 partial | Deliverable 10 |

Honesty rules applied:
- The clean-worktree unit failure is reported as a failure, not counted as passed.
- Line-ending normalization is stated explicitly for build comparisons.
- Failed/ambiguous database outcomes are not called rolled back; failed `BEGIN` does not assume a
  healthy connection.
- R1 live checks are post-release evidence and do not retroactively qualify published `0.8.0`.

---

## 3. Commands for reviewer reproduction

In an isolated worktree on `nectarine/reconcile-0.8.0`, note that workspace lockfile drift (B0-9) may
require a local install before Yarn commands resolve; do not commit install churn.

```powershell
yarn workspace @citrusworx/nectarine typecheck
yarn workspace @citrusworx/nectarine build
yarn workspace @citrusworx/nectarine test
yarn workspace @citrusworx/nectarine exec vitest run `
  src/package-exports.test.ts src/compiler/compiler.ops.test.ts `
  src/migrate/runner.test.ts src/adapters/pg/pgz.test.ts `
  src/adapters/ms/placeholders.test.ts src/adapters/mg/mgz.test.ts
yarn workspace @citrusworx/webengine typecheck
yarn workspace @citrusworx/webengine test
```

Live MySQL/Mongo smoke (disposable containers; supply throwaway values via `NECTARINE_SMOKE_*` env
variables, never commit them):

```powershell
yarn workspace @citrusworx/nectarine test:databases
```

PostgreSQL live checks used temporary scripts in R1 and were removed; a reviewer wanting to repeat them
must create disposable PostgreSQL 17 scripts covering migrations/rollback/retry/skip, vendor-aware
compilation, named CRUD, and kernel/Seltzer HTTP. No credential values are recorded in these records.

---

## 4. Security and secret review

- Reconciliation records and `HANDOFF.md` amendment were reviewed before staging: no passwords,
  connection strings, private `.env` values, tokens, or throwaway test credential values are recorded.
- Only environment variable names and disposable container descriptions appear.
- `.env` files in the main working tree were not read, modified, staged, or committed.
- The main tree remains on `master` `dd8c12de` with 75 pre-existing entries.

---

## 5. Required independent decisions before further work

1. Approve or reject proposed D-N31 (four transaction outcomes and failed-`BEGIN` handling).
2. Decide the landing mechanism for `master` (Q9) without disturbing working-tree entries.
3. Resolve or accept B0-2 (permanent `gitHead` exception), B0-3 (N09/N10), B0-5 (`v1/libraries`),
   B0-6/Q14 tags, B0-7 stale gates doc, B0-9 lockfile, B0-10 test coupling.
4. Decide Q10–Q13 and whether to add a permanent PostgreSQL smoke harness.
5. Only after review/approval: consider B1 (contracts only). Do not implement B1, publish, deploy, tag,
   or merge as part of R1.

---

## 6. Stop state

R1 stops here: verification complete, records written, no self-approval, no B1 implementation, no
version bump, no publish/deploy, no tags, no merge to `master`, no Corner Slice change. Disposable test
containers are removed after verification.
