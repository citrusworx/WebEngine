# R1 Deliverable 1 — Worktree and Branch Inventory

**Date:** 2026-12-17
**Status:** verification record; awaiting independent review.
**Scope:** read-only inventory of the repository state used for Gate 0-R1. No merge, publish, deploy,
tag, history rewrite, or main-tree modification was performed.

---

## 1. Main working tree (left untouched)

| Item | Value |
|---|---|
| Path | `G:\CitrusWorx` |
| Branch | `master` |
| Head | `dd8c12de93970e9bb27838a94e8a81a137d44931` |
| Pre-existing entries | **75** total — 61 modified, 14 untracked (Gate 0 recorded 74; the difference is the untracked reconciliation/decision records added during Gate 0) |
| Nectarine manifest on `master` | `0.6.0` |
| Action taken in main tree | **None.** Entries preserved, nothing staged or committed, no reset/stash/clean |

The 14 untracked entries include documentation records and local `.env` files that were not read,
quoted, or modified. They are out of scope.

---

## 2. Isolated reconciliation worktree

| Item | Value |
|---|---|
| Worktree path | `C:\Users\Stink\AppData\Local\Temp\opencode\worktrees\nectarine-reconcile-0.8.0` |
| Branch | `nectarine/reconcile-0.8.0` |
| Base commit | `dd8c12de93970e9bb27838a94e8a81a137d44931` (`master`) |
| Purpose | Clean, isolated recovery and verification of the Nectarine-relevant `0.8.0` baseline |
| Main tree relationship | Separate Git worktree; no checkout or write against main tree |

The worktree is temporary by location; the branch ref in the repository is the durable record.

---

## 3. Source and related branches

| Ref | Local tip observed | Role in R1 |
|---|---|---|
| `master` | `dd8c12de` | Base; Nectarine `0.6.0`; untouched |
| `chore/release-cut-2026-12-03` | `3d9cfe6b` | Source of recovered Nectarine-relevant `0.8.0` content; **not merged** |
| `origin/chore/release-cut-2026-12-03` | `24cb2278` | Published remote ref; contains the release history before later unrelated branch commits |
| `nectarine/reconcile-0.8.0` | created from `dd8c12de` | Isolated R1 branch (this record) |
| `v1/libraries` | `892566b1` | Unpublished/exploratory branch asserting Nectarine `1.0.0`; out of scope, disposition unresolved (Q11) |

Only one Nectarine tag exists: `@citrusworx/nectarine@0.1.0` (`95dea250`). No tags exist for
`0.2.0`–`0.8.0`; no tags were created in R1.

---

## 4. Why an isolated worktree

1. Main tree has 75 pre-existing changes, including untracked local applications and documentation.
2. Recovery and verification need a clean dependency install, a full build, and disposable database runs.
3. Running those in the main tree would write build artefacts and lockfile churn over preserved work.
4. The isolated branch lets reviewers inspect the recovered baseline without merging the release branch,
   which also carries unrelated work (`5897f138`, `3d9cfe6b`, and broad workspace changes).

---

## 5. Boundaries

- No remote branch was pushed, no tag created, no publish/deploy, no merge to `master`.
- No version bump was made; consumer manifest range updates only link the workspace `0.8.0` package
  (see [R1 Deliverable 2](./02-recovered-source-provenance.md)).
- The final R1 commit contains only approved reconciliation records and recovered Nectarine-relevant
  content. Lockfile churn, EOL-only `dist` noise, and `tsconfig.tsbuildinfo` were not staged.
