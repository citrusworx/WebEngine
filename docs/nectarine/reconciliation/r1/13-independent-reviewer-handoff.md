# R1 Deliverable 13 — Independent Reviewer Handoff

**Date:** 2026-12-17 (updated 2026-12-18)
**Status:** ready for independent engineering review (follow-up pass complete). **Stop after verification; do not self-approve.**
**Branch to review:** `nectarine/reconcile-0.8.0` (based on `master` `dd8c12de`).
**Gate 0-R3 status:** the independent review of `486da09b` was accepted by the human for its stated
recovery/reproducibility scope; scope limitations are preserved and B0-8/B0-9/B0-10 are closed only in
that scope. See `../r3/01-updated-blocker-register.md`.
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
| `yarn install --immutable` (in-place and fresh checkout with no `node_modules`) | exit 0 (peer warnings only) | Deliverable 4 §6, Deliverable 13 |
| `yarn workspace @citrusworx/nectarine typecheck` | exit 0 | Deliverables 4, 5 |
| `yarn workspace @citrusworx/nectarine build` | exit 0; 87 `dist` files | Deliverables 4, 5 |
| Committed `dist` vs published `0.8.0` tarball | **29 byte-identical, 58 EOL-only**; 87/87 content-equal after normalization; 0 source-map/functional/missing/extra diffs | Deliverable 4 |
| Fresh Windows `tsc` build vs published `0.8.0` tarball | **87/87 byte-identical** | Deliverable 4 |
| `yarn workspace @citrusworx/nectarine test` | R1: 16/17 files, 214/215 tests (B0-10); 2026-12-18 follow-up: **17/17 files, 215/215 tests** with MiaMakes absent | Deliverables 4, 12 |
| Targeted export/compiler/migration/PG/MySQL/Mongo unit subset | 6 files / 113 tests passed | Deliverables 4, 5 |
| `yarn workspace @citrusworx/webengine typecheck` | exit 0 | Deliverables 4, 5 |
| `yarn workspace @citrusworx/webengine test` | 6 files / 60 tests passed | Deliverables 4, 5 |
| `pack:check` | exit 0; 90 packed files | Deliverable 4 |
| PostgreSQL 17 live disposable checks | Direct adapter + migrations rollback/retry/skip + vendor compile + named CRUD; kernel + Seltzer HTTP CRUD; exit 0 | Deliverable 6 |
| MySQL 8.4 live smoke (`test:databases`) | Migrations + upsert + JSON path + CRUD + kernel/Seltzer HTTP; exit 0 | Deliverable 7 |
| MongoDB 8.0 live smoke (`test:databases`) | ensureResource idempotency + unique index + named CRUD + kernel/Seltzer HTTP; exit 0 | Deliverable 8 |
| Vendor capability matrix | Separated PG/MySQL/MongoDB; no `Release qualified` | Deliverable 9 |
| Provenance conformance PR-1…PR-10 | PR-5/PR-6 verified; PR-1 exception; PR-2/4/7/9 fail; PR-3 pass manual; PR-8/10 partial | Deliverable 10 |

Honesty rules applied:
- The clean-worktree unit failure is reported as a failure, not counted as passed (R1); the
  2026-12-18 follow-up records the fix and the rerun.
- Line-ending normalization is stated explicitly for build comparisons: committed `dist` is 29
  byte-identical + 58 EOL-only vs published; fresh Windows build is 87/87 byte-identical.
- Failed/ambiguous database outcomes are not called rolled back; failed `BEGIN` does not assume a
  healthy connection.
- R1 live checks are post-release evidence and do not retroactively qualify published `0.8.0`.
- Published `gitHead` provenance (permanent exception) is reported separately from artifact
  equivalence.

---

## 3. Commands for reviewer reproduction

In an isolated worktree on `nectarine/reconcile-0.8.0`, the reconciled `yarn.lock` now matches tracked
workspace manifests; a fresh checkout with no `node_modules` must pass `yarn install --immutable`.

```powershell
yarn install --immutable
yarn workspace @citrusworx/nectarine typecheck
yarn workspace @citrusworx/nectarine build
yarn workspace @citrusworx/nectarine test
yarn workspace @citrusworx/nectarine pack:check
yarn workspace @citrusworx/nectarine exec vitest run src/compiler/no-hardcoded-sql.test.ts
yarn workspace @citrusworx/nectarine exec vitest run `
  src/package-exports.test.ts src/compiler/compiler.ops.test.ts `
  src/migrate/runner.test.ts src/adapters/pg/pgz.test.ts `
  src/adapters/ms/placeholders.test.ts src/adapters/mg/mgz.test.ts
yarn workspace @citrusworx/webengine typecheck
yarn workspace @citrusworx/webengine test
```

### 3.1 Lockfile reconciliation (B0-9, 2026-12-18)

`yarn.lock` was regenerated with `yarn install` from the tracked workspace manifests (`apps/*`,
`apps/*/*`, `engines/*`, `libraries/*`, `packages/*`, `services/*`, `tooling/*`). Result: 18,419 →
10,703 lines.

- **Workspace entries:** added 7 dirs missing from the stale lockfile (6 site frontends under
  `apps/*/*` and the `tooling/sugar` path case correction); removed 9 stale dirs for workspaces that no
  longer exist (`apps/drewwinkles`, `apps/kiwipress/{back,front}`, `apps/miamakes` + its 4 nested apps,
  and old `tooling/Sugar` casing). Root `.` entry retained.
- **Removed dead resolution trees:** 792 distinct npm resolutions (1,068 descriptor keys) unique to those
  removed workspaces — Expo/React Native, Hapi, URQL/graphql, old Babel versions and similar. No
  third-party package version changed for packages that remain in the graph.
- **Material additions:** `@citrusworx/juiceui@npm:1.0.0` (because `apps/juice/package.json` pins exact
  `1.0.0` while the workspace is `2.0.0`) and its transitive `@citrusworx/sigjs@npm:1.1.2`. This is a
  pre-existing manifest pin, flagged for review; no app manifest was changed in this pass.
- **Descriptor updates for tracked manifests:** `libraries/nectarine` (`^0.6.0` → `^0.8.0`, from R1),
  `libraries/sig` (`^2.0.0`), `libraries/juice` (`^2.0.0`), plus consolidated `workspace:*` descriptors.

Verification: `yarn install --immutable` exits 0 in place and in a fresh worktree with no `node_modules`
(peer warnings only; lockfile unchanged).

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

1. Approve or reject proposed D-N31 (four transaction outcomes and failed-`BEGIN` handling), after
   addressing the reviewer-requested clarifications below.
2. Decide the landing mechanism for `master` (Q9) without disturbing working-tree entries.
3. Resolve or accept B0-2 (permanent `gitHead` exception), B0-3 (N09/N10), B0-5 (`v1/libraries`),
   B0-6/Q14 tags, B0-7 stale gates doc. B0-9 (lockfile) and B0-10 (test coupling) are resolved in the
   2026-12-18 follow-up and do not require new decisions.
4. Decide Q10–Q13 and whether to add a permanent PostgreSQL smoke harness.
5. Only after review/approval: consider B1 (contracts only). Do not implement B1, publish, deploy, tag,
   or merge as part of R1.

### 5.1 D-N31 reviewer follow-up (proposal remains proposed)

Recorded at the reviewer's request; not implemented:

- Specify **per-driver evidence** that a failed `BEGIN` did not start a transaction (`notStarted`) versus
  ambiguous failure (`unknown`). Default to `unknown` when evidence is absent.
- Specify **per-driver evidence** that a connection/session is clean and idle and safe to reuse after a
  failed `BEGIN`; default to retiring/destroying the client.
- Resolve the callback/phase inconsistency: §5.1 of `05-architecture-contracts.md` names an
  `afterRollback` phase while `TransactionOptions` exposes only `onCommit`/`onRollback`/`onUnknown`
  and `TransactionPhase` has no `afterRollback` member.
- Align roadmap B4 (`transaction()` on Postgres) with the vendor capability matrix (managed transaction
  ownership `Proposed` for both PostgreSQL and MySQL).

### 5.2 B0-10 follow-up detail

`libraries/nectarine/src/compiler/no-hardcoded-sql.test.ts` now scans the tracked fixture
`src/compiler/__fixtures__/miamakes-store/` (7 `.ts` files mirrored from the local MiaMakes store) rather
than the untracked `apps/miamakes/back/src/store`. The test passes with MiaMakes absent; full suite is
17/17 files, 215/215 tests.

---

## 6. Stop state

R1 stops here: verification complete, records written, no self-approval, no B1 implementation, no
version bump, no publish/deploy, no tags, no merge to `master`, no Corner Slice change. Disposable test
containers are removed after verification.
