# R4 Deliverable 1 — Integration Candidate Commit

**Date:** 2026-12-18
**Gate:** 0-R4 canonical integration candidate
**Status:** isolated integration complete; verification and records complete on the candidate branch.
Main-tree adoption, merge to `master`, tags, version bumps, publish, deploy, and B1 remain unauthorized.

---

## 1. Candidate identity

| Item | Value |
|---|---|
| Target branch | `master` at `dd8c12de93970e9bb27838a94e8a81a137d44931` (main tree left dirty and untouched) |
| Integration branch | `nectarine/integration-candidate-0.8.0` |
| Isolated worktree | `C:\Users\Stink\AppData\Local\Temp\opencode\worktrees\nectarine-integration-r4` |
| Reconciled source branch | `nectarine/reconcile-0.8.0` at `b31d2b43f4e73dae8a44fd5bda5f21fb57a17e1e` |
| Integration candidate merge | **`0f05bed7a3f04448128d9c30b26aa253bdfc6ed3`** |
| Merge method | `git merge --no-ff nectarine/reconcile-0.8.0` in the isolated worktree |
| Merge parents | `dd8c12de93970e9bb27838a94e8a81a137d44931` and `b31d2b43f4e73dae8a44fd5bda5f21fb57a17e1e` |
| Ancestry check | `git merge-base --is-ancestor dd8c12de nectarine/reconcile-0.8.0` exit 0; `dd8c12de` is an ancestor of the candidate merge |

The documentation corrections and R4 records are committed on the same
`nectarine/integration-candidate-0.8.0` branch immediately after the candidate merge; this record names
the integration candidate commit, and later commits on the branch are records-only documentation.

## 2. Commits integrated (`dd8c12de..0f05bed7`)

| Commit | Message |
|---|---|
| `030c18b3` | `chore(nectarine): recover published 0.8.0 baseline and record R1 verification` |
| `486da09b` | `fix(nectarine): reconcile lockfile, make SQL guard self-contained, correct R1 evidence` |
| `b31d2b43` | `docs(nectarine): record Gate 0-R3 canonical baseline preparation` |
| `0f05bed7` | `merge(nectarine): integrate recovered 0.8.0 baseline and reconciliation records` |

`nectarine/reconcile-0.8.0` is a direct descendant of `dd8c12de`; no release-branch commits and no
unrelated app changes were imported.

## 3. Integration diff at the candidate commit

`git diff --shortstat dd8c12de 0f05bed7`:

```text
125 files changed, 7808 insertions(+), 9173 deletions(-)
```

Name-status: **48 modified, 77 added, 0 deleted**. The large deletion count is the reconciled
`yarn.lock` plus the release-branch recovery diff; no tracked file is deleted in the
`dd8c12de → 0f05bed7` comparison.

File inventory and area summary: [02-integration-inventory.md](./02-integration-inventory.md).

## 4. Scope confirmation

- No core Nectarine behavior was changed by R4; the source content is the recovered/published `0.8.0`
  baseline reconciled in R1/R3.
- No B1 feature (managed transactions, strict validation, seeds, diagnostics, runtime) was implemented.
- No vendor capability was added; no package version was bumped (`libraries/nectarine` remains `0.8.0`).
- No main-tree merge, checkout, reset, stash, clean, tag, publish, or deploy occurred.
- Release qualification remains **none**; D-N31 remains **proposed**; Q9–Q14 remain **open**.
