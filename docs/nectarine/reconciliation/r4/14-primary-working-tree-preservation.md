# R4 Deliverable 14 — Primary Working-Tree Preservation Evidence

**Date:** 2026-12-18
**Rule:** the dirty main tree `G:\CitrusWorx` must remain untouched: no stash, reset, clean, checkout,
merge, overwrite, discard, or relocation. `.env` files and credentials must never be staged or printed.

---

## 1. Main tree state before R4

| Item | Value |
|---|---|
| Branch | `master` |
| HEAD | `dd8c12de93970e9bb27838a94e8a81a137d44931` |
| `git status --porcelain` entries | **75** (61 modified, 14 untracked) |
| Evidence snapshot | external `primary-tree-head-before.txt`, `primary-tree-status-before.txt` (not committed; no secret values printed) |

## 2. Main tree state after R4

| Check | Result |
|---|---|
| Branch | `master` |
| HEAD | `dd8c12de93970e9bb27838a94e8a81a137d44931` (unchanged) |
| `git status --porcelain` entries | **75** (61 modified, 14 untracked) |
| Before/after entry comparison | `Compare-Object` diff count **0** (all 75 entries identical) |
| Staged `.env` paths (`git diff --cached --name-only`) | **0** matches for `\.env`; nothing staged in main tree |
| Working-tree operations performed in main tree | none — R4 only read `rev-parse`, `status --porcelain`, `diff --cached --name-only`, and branch details |
| Isolated worktree used | `C:\Users\Stink\AppData\Local\Temp\opencode\worktrees\nectarine-integration-r4` on `nectarine/integration-candidate-0.8.0` |

## 3. Preservation notes

- Existing local `.env` files and other untracked entries in `G:\CitrusWorx` were not opened, copied,
  modified, staged, or committed. Secret-named files are never included in records.
- No stash, reset, clean, checkout, merge, rebase, or branch switch was performed in `G:\CitrusWorx`.
- Integration merge, install, build, tests, live database checks, documentation corrections, and R4
  records all occurred in the isolated worktree/branch.
- F-R3-02 and F-R3-05 remain open because the main tree's divergent untracked records and overlapping
  local modifications were intentionally preserved, not reconciled in place.
- Main-tree adoption/merge remains blocked on human decision Q9/B0-1.

## 4. Commit and secret hygiene in the candidate worktree

- The candidate branch contains no `.env` files or credential values; documentation records state
  credentials were supplied only through disposable environment variables and were not recorded.
- Before committing, the candidate worktree was checked for temporary PostgreSQL scripts (removed),
  `db-env.json` (external file removed), and staged secret paths (none).
- Final report of the candidate branch HEAD appears in the R4 handoff and final execution summary; the
  integration candidate merge commit is `0f05bed7a3f04448128d9c30b26aa253bdfc6ed3`.
