# R4 Deliverable 13 — Updated Blocker and Decision Registers

**Date:** 2026-12-18
**Candidate:** `nectarine/integration-candidate-0.8.0` at `0f05bed7` (plus documentation/records
commits)
**Rule:** R4 records and verifies; it does not approve D-N31, Q9–Q14, B1, release qualification, tags,
publish, or main-tree adoption.

---

## 1. Blocker register after Gate 0-R4

| ID | Blocker | R4 disposition |
|---|---|---|
| B0-1 | Mechanism for bringing reconciliation content to `master` without disturbing the dirty working tree (75 entries: 61 modified, 14 untracked) | **OPEN — human decision Q9.** R4 prepared an isolated integration candidate branch/worktree; no adoption or merge to `master`. |
| B0-2 | Published `0.8.0` `gitHead` `d710fe005defc9c6b93132b80f579ce8ff616c6e` permanently unreachable | **PERMANENT EXCEPTION (D-N29).** Preserved in provenance records; no repair, no retroactive tag. |
| B0-3 | Original `N09`/`N10` audit wording unavailable in Git, docs, clones, and worktrees | **OPEN.** Uncertainty preserved; no reconstruction invented. |
| B0-4 | Published `0.8.0` shipped with live MySQL and MongoDB gates open; R1/R4 disposable checks are post-release evidence | **OPEN as release history.** R4 live reruns passed at executor level but do not retroactively release-qualify `0.8.0` (D-N33); release qualification remains **none**. |
| B0-5 | `v1/libraries` asserts Nectarine `1.0.0` (cut, not published) | **OPEN — human decision Q11.** Not treated as baseline or an achieved 1.0.0. |
| B0-6 | No Git tags for Nectarine `0.2.0`–`0.8.0`; only `@citrusworx/nectarine@0.1.0` exists | **OPEN — human decision Q14.** No tags created in R4. |
| B0-7 | `master` `docs/webengine/library-release-gates.md` cited stale Nectarine `0.4.0` and mixed app evidence into the library gate | **OPEN for master adoption; correction prepared on the candidate branch.** R4 corrected the file in a separate docs commit on the candidate (not in `master`). |
| B0-8 | Reproducible distribution build for `0.8.0` `src → dist` | **CLOSED** at Gate 0-R3; R4 revalidated: fresh Windows build 87/87 byte-identical to published tarball; committed `dist` 29 byte-identical + 58 EOL-only, 0 functional/missing/extra. |
| B0-9 | Committed `yarn.lock` stale relative to tracked workspace manifests | **CLOSED** at Gate 0-R3; R4 revalidated on clean worktree: `yarn install --immutable` exit 0, lockfile hash unchanged. |
| B0-10 | `no-hardcoded-sql.test.ts` depended on untracked Mia Makes app source | **CLOSED for clean-checkout reproducibility**; R4 full suite 17/17 files, 215/215 tests passed with Mia Makes absent; SQL-guard negative control failed as expected. **Live consumer coverage remains open as F-R3-01.** |

## 2. Findings status

| ID | Finding | R4 status |
|---|---|---|
| F-R3-01 | `no-hardcoded-sql` guard protects a tracked fixture snapshot, not live Mia Makes source; application conformance is an ownership/assurance gap | **OPEN** — preserved as application-owned evidence gap; R4 consumer contract checks do not close it |
| F-R3-02 | Reconciliation records and decision register exist as divergent untracked copies in the dirty `master` tree | **OPEN** — main tree untouched; divergence remains for human/integration disposition |
| F-R3-03 | Stale docs (`README` 0.5.0, nonexistent `extendSchema()`/`validateData()`, release gates 0.4.0) | **Remediation prepared on candidate** (Deliverable 11); remains open on `master` until review/adoption. No main-tree edit. |
| F-R3-04 | `apps/juice` pins exact `@citrusworx/juiceui@1.0.0` while workspace Juice is `2.0.0`; lockfile resolves published Juice 1.0.0 / Sig.js 1.1.2 | **OPEN — owner decision.** R4 preserved the pin; no manifest change; lockfile immutable install passes. |
| F-R3-05 | Dirty `master` tree has EOL-only `libraries/nectarine/dist/**` changes and local edits overlapping branch paths (`yarn.lock`, `HANDOFF.md`) | **OPEN — preservation constraint.** Main tree untouched; all R4 integration occurred in the isolated worktree. |

## 3. Decisions and open questions

| ID | Status after R4 | Note |
|---|---|---|
| D-N31 | **`proposed`** (unchanged) | Managed transaction shape-first contracts, four-outcome enum, etc. are not approved or implemented. R4 added no B1 capability. |
| D-N33 | **In force** | R1/R4 live evidence is post-release integration evidence and does not retroactively release-qualify published `0.8.0`. |
| D-N34 | **In force** | Gate 0-R3 human disposition limited to recovery/reproducibility acceptance; no release qualification or D-N31/B1 approval. |
| Q9 | **Open** | Integration/adoption mechanism for `master` and the 75 dirty entries remains a human decision. The candidate is isolated; no merge or adoption. |
| Q10 | **Open** | Target release version undecided (0.8.1 provenance-only vs 0.9.0); no bump. |
| Q11 | **Open** | Disposition of `v1/libraries` (Nectarine 1.0.0 claim); not baseline. |
| Q12 | **Open** | MongoDB seed default decision; unaffected. |
| Q13 | **Open** | Release provenance standard adoption and pre-publish automation; not adopted/enforced. |
| Q14 | **Open** | Retroactive tags for 0.2.0–0.8.0; no tags created. |

## 4. Release qualification

**None.** Published `0.8.0` remains **not release-qualified**. R4's isolated integration candidate and
disposable live reruns do not alter release history or create an approved gate. No B1, main-tree
adoption, merge to `master`, version bump, tag, publish, or deploy occurred or is authorized by this
record.
