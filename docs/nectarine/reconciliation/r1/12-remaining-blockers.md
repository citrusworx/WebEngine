# R1 Deliverable 12 — Remaining Blockers and Human Decisions

**Date:** 2026-12-17 (updated 2026-12-18)
**Status:** R1 verification complete. Gate 0-R3 (2026-12-18) accepted the independent review for its stated recovery/reproducibility scope and closed B0-8, B0-9, and B0-10 (clean-checkout); the B0-10 consumer coverage limitation remains open as **F-R3-01**. Blockers below remain open unless marked closed.

---

## 1. Blockers after R1

| ID | Blocker | Status / owner |
|---|---|---|
| B0-1 | How the recovered Nectarine-relevant content reaches `master` without disturbing the **75** working-tree entries present at R1 (74 at Gate 0) | Open — human decision Q9; R1 uses isolated branch only |
| B0-2 | Published `0.8.0` `gitHead` `d710fe0` permanently unreachable after history rewrite | Permanent exception (D-N29); no repair |
| B0-3 | Original `N09`/`N10` audit wording absent from Git, docs, clones and worktrees | Open — human/audit document needed; descriptions remain corroborated only |
| B0-4 | Published `0.8.0` shipped with live MySQL and MongoDB gates open; R1 disposable live checks now pass for PostgreSQL 17, MySQL 8.4, MongoDB 8.0 on recovered source | Narrowed but **not closed as release history**: R1 evidence is post-release and does not retroactively release-qualify `0.8.0` (D-N33) |
| B0-5 | `v1/libraries` asserts Nectarine `1.0.0` (unpublished/exploratory) | Open — human disposition Q11; not used as baseline |
| B0-6 | No Git tags for Nectarine `0.2.0`–`0.8.0` | Open — human approval Q14; no tags created |
| B0-7 | `master` `docs/webengine/library-release-gates.md` mixes stale Nectarine `0.4.0` baseline with unrelated updates; release branch version was not selectively recovered | Open — selective doc correction not done in R1 |
| B0-8 | R6 fresh-build equality `src → dist` for `0.8.0` not verified | **CLOSED at Gate 0-R3** — fresh Windows build matches published tarball 87/87 byte-identical; committed `dist` matches 87/87 content after EOL normalization (29 byte-identical, 58 EOL-only) (Deliverable 4) |
| B0-9 | Committed `yarn.lock` is stale relative to tracked workspace packages (e.g. `@citrusworx/citrusworx-front`); clean `--immutable` install fails, and install in partial worktree rewrites lockfile heavily | **CLOSED at Gate 0-R3 (2026-12-18)** — `yarn.lock` reconciled with tracked workspace manifests; fresh-checkout `yarn install --immutable` passes without an existing `node_modules` (Deliverable 13) |
| B0-10 | `src/compiler/no-hardcoded-sql.test.ts` depends on untracked `apps/miamakes/back/src/store`; clean worktree full unit suite is 16/17 files, 214/215 tests | **CLOSED for clean-checkout reproducibility at Gate 0-R3** — guard now scans tracked fixture `src/compiler/__fixtures__/miamakes-store/`; full suite 17/17 files, 215/215 tests with MiaMakes absent (Deliverable 13) |
| F-R3-01 | The guard protects a tracked fixture snapshot, not live Mia Makes source; future app drift is not detected by the Nectarine package test | **OPEN — engineering assurance finding.** B0-10 remains closed only for clean-checkout reproducibility; ownership model in `r3/05`. |

---

## 2. Documentation drift still present

- `docs/nectarine/nectarine-api.md` documents `extendSchema()` and `validateData()`, which do not exist
  in the recovered package (PR-9).
- `libraries/nectarine/README.md` still states npm/workspace `0.5.0`.
- `master` release-gate page cites published `0.4.0` (B0-7).
- Recovered docs are preserved as recovered; correcting drift was not silently folded into R1.

---

## 3. Open human decisions (Q9–Q14, unchanged)

| ID | Decision required |
|---|---|
| Q9 | Mechanism for landing release-branch Nectarine content on `master` without disturbing the 75 working-tree entries; R1 recommendation remains selective cherry-pick, never whole-branch merge |
| Q10 | Next release: `0.9.0` candidate vs `0.8.1` provenance-only patch; no bump authorized |
| Q11 | Disposition of `v1/libraries` / `1.0.0` claim |
| Q12 | MongoDB seed default (explicit `atomic`; do not silently default `"none"`) |
| Q13 | Adopt PR-1…PR-10 provenance standard and schedule pre-publish script implementation |
| Q14 | Retroactive annotated tags `0.2.0`–`0.8.0`; no tags created in R1 |

Additional decisions surfaced by R1:
- Whether to retain a permanent PostgreSQL live smoke harness (temporary R1 scripts were deleted).
- ~~Whether to fix or relocate the clean-checkout test coupling to untracked `apps/miamakes` (B0-10).~~
  Resolved 2026-12-18: assertion preserved against a tracked fixture.
- ~~How to reconcile `yarn.lock` drift without pulling unrelated app workspace changes into a commit.~~
  Resolved 2026-12-18: lockfile reconciled with tracked manifests only (stale entries for removed local
  apps dropped; no app manifest changes).

### Reviewer-requested clarifications on proposed D-N31 (still proposed)

1. **Per-driver evidence for transaction start:** specify how a driver proves `BEGIN` did not start a
   transaction (`notStarted`) versus ambiguous failure (`unknown`); default to `unknown` when evidence is
   absent.
2. **Per-driver evidence for safe connection reuse:** specify what proves a session is clean and idle
   after a failed `BEGIN`; default to retiring/destroying the client.
3. **Callback/phase consistency:** §5.1 of `05-architecture-contracts.md` lists an `afterRollback` phase
   while `TransactionOptions` exposes only `onCommit`/`onRollback`/`onUnknown` and `TransactionPhase`
   has no `afterRollback` member; resolve naming/semantics before implementation.
4. **Roadmap/matrix scope:** roadmap B4 says `transaction()` on Postgres while the vendor capability
   matrix records managed transaction ownership as `Proposed` for both PostgreSQL and MySQL; align
   scope before B4.

---

## 4. What is NOT blocked

- Review of the recovered source and R1 verification records can proceed immediately on branch
  `nectarine/reconcile-0.8.0`.
- No publish, deploy, tag, merge, or B1 work is authorized or performed. Stop after verification and
  independent review.
