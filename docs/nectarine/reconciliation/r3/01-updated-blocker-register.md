# R3 Deliverable 1 — Updated Blocker Register

**Date:** 2026-12-18
**Gate:** 0-R3 canonical baseline preparation
**Branch of record:** `nectarine/reconcile-0.8.0` at `486da09b` (base `master` `dd8c12de`)
**Status:** preparation only. No merge, B1 implementation, version bump, tag, publish, or deploy.
**Authority:** human disposition accepting the independent review of `486da09b` for its stated
recovery and reproducibility scope. That acceptance does not release-qualify Nectarine `0.8.0` and does
not approve D-N31 or B1.

---

## 1. Blockers after Gate 0-R3

| ID | Blocker | R3 disposition |
|---|---|---|
| B0-1 | Mechanism for bringing the reconciliation content to `master` without disturbing the existing dirty working tree (75 entries: 61 modified, 14 untracked) | **OPEN — human decision Q9.** R3 prepares an isolated-worktree strategy (Deliverable 3) but performs no integration. |
| B0-2 | Published `0.8.0` `gitHead` `d710fe005defc9c6b93132b80f579ce8ff616c6e` permanently unreachable after the post-publication history rewrite | **PERMANENT EXCEPTION (D-N29).** Retained as a historical provenance exception; no repair, no retroactive tag. |
| B0-3 | Original `N09`/`N10` audit wording unavailable in Git, docs, clones, and worktrees | **OPEN.** Documented uncertainty preserved; descriptions remain corroborated-only. No reconstruction invented. |
| B0-4 | Published `0.8.0` shipped with live MySQL and MongoDB gates open; R1 disposable checks pass on recovered source but are post-release evidence | **OPEN as release history.** R1 evidence remains post-release and does not retroactively release-qualify `0.8.0` (D-N33). Not independently reproduced in R3. |
| B0-5 | `v1/libraries` asserts Nectarine `1.0.0` (cut, not published) | **OPEN — human decision Q11.** R3 records it as an unmerged exploratory line, not a baseline and not a 1.0.0 achievement claim. |
| B0-6 | No Git tags for Nectarine `0.2.0`–`0.8.0`; only `@citrusworx/nectarine@0.1.0` exists | **OPEN — human decision Q14.** No tags are created in R3. A recovery tag is evaluated only as an optional future action. |
| B0-7 | `master` `docs/webengine/library-release-gates.md` still cites Nectarine `0.4.0` and mixes stale baseline with unrelated updates | **OPEN.** Correction plan in Deliverable 6; no doc edited by R3 in the main tree. |
| B0-8 | Reproducible distribution build for `0.8.0` `src → dist` | **CLOSED.** Fresh Windows `tsc` build produced 87/87 byte-identical files vs the published `0.8.0` tarball; committed `dist` matches 87/87 by content after line-ending normalization (29 byte-identical, 58 EOL-only). Evidence: `r1/04`, independent review of `486da09b`. |
| B0-9 | Committed `yarn.lock` stale relative to tracked workspace manifests; clean immutable install failed | **CLOSED.** Reconciled lock committed at `486da09b`; fresh checkout with no `node_modules` passed `yarn install --immutable` with the lockfile unchanged; workspace removals match absent manifests, and the `apps/juice` exact `@citrusworx/juiceui@1.0.0` pin explains the published Juice `1.0.0` / Sig.js `1.1.2` resolutions. Evidence: `r1/12`, `r3/02`, independent review. |
| B0-10 | `no-hardcoded-sql.test.ts` depended on untracked `apps/miamakes/back/src/store` | **CLOSED for clean-checkout reproducibility.** Guard scans a tracked fixture; full suite passed with Mia Makes absent. **Consumer coverage limitation is OPEN as a separate finding (F-R3-01).** |

## 2. New R3 findings

| ID | Finding | Status |
|---|---|---|
| F-R3-01 | The `no-hardcoded-sql` guard now protects a tracked fixture snapshot, not live Mia Makes source. Future Mia Makes hard-coded SQL or store-module drift is not detected by the Nectarine package test. | **OPEN — engineering assurance finding.** Ownership model and boundaries in `r3/05`. |
| F-R3-02 | Reconciliation records and the decision register exist as divergent untracked copies in the dirty `master` tree (`docs/nectarine/reconciliation/{README,03,04,05}`, `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` differ from the branch; `01`/`02` are identical). | **OPEN — integration reconciliation.** Must not be overwritten without human authorization; see `r3/04`. |
| F-R3-03 | `libraries/nectarine/README.md` still claims npm/workspace `0.5.0`; `docs/nectarine/nectarine-api.md` documents nonexistent `extendSchema()`/`validateData()`; `master` release gates cite `0.4.0`. | **OPEN — documentation drift.** Bounded plan in `r3/06`. |
| F-R3-04 | `apps/juice/package.json` pins exact `@citrusworx/juiceui@1.0.0` while the workspace is `2.0.0`, so the reconciled lockfile legitimately resolves published Juice `1.0.0` and transitive Sig.js `1.1.2`. | **FLAG — retained-workspace dependency review.** Manifest-explained, not a lockfile defect; owner decision needed on whether the pin is intentional. |
| F-R3-05 | The dirty `master` tree has 56 EOL-only modifications under `libraries/nectarine/dist/**` and real local edits to `yarn.lock` and `docs/engineering/HANDOFF.md`, overlapping branch paths. | **OPEN — preservation constraint.** `r3/04` records exact conflicts; no stash/reset/clean is performed. |

## 3. Review evidence and scope limits (preserved)

- The independent review of `486da09b` **reran**: fresh no-`node_modules` immutable install, the SQL
  guard and full Nectarine suite (17/17 files, 215/215 tests), the committed-vs-published `dist`
  comparison (29 byte-identical / 58 EOL-only), the fresh Windows build comparison (87/87
  byte-identical), and the `gitHead` absence check.
- The independent review **did not rerun** R1 live PostgreSQL/MySQL/MongoDB disposable tests. Those
  remain R1 evidence only and are not described as independently reproduced.
- R3 performed **no** new live database runs, builds, or installs; it reviewed records and branch
  content and wrote planning documents. Any future integrated commit must repeat the acceptance checks
  in Deliverable 10.

## 4. What remains deliberately open

D-N31 approval, Q9–Q14, B0-1, B0-3, B0-5, B0-6, B0-7, F-R3-01, F-R3-02, F-R3-03, F-R3-04, F-R3-05.
Release qualification remains unachieved for published `0.8.0`.