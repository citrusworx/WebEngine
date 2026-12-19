# R3 Deliverable 3 — Canonical Integration Strategy (Non-Destructive)

**Date:** 2026-12-18
**Constraint:** the dirty `master` working tree in `G:\CitrusWorx` must not be stashed, reset, cleaned,
merged into, or otherwise relocated. This document plans; it performs no integration.

---

## 1. Facts that shape the strategy

| Fact | Consequence |
|---|---|
| `nectarine/reconcile-0.8.0` is a direct descendant of `master` `dd8c12de` (two commits, no divergence) | A merge in an isolated worktree has no commit-level conflicts today. |
| The main tree has 75 pre-existing entries (61 modified, 14 untracked), including real edits to `yarn.lock` and `docs/engineering/HANDOFF.md` | Those are working-tree conflicts, not history conflicts. They must be preserved. |
| The main tree has untracked copies of the reconciliation base docs and the decision register, some stale | A checkout/merge in the main tree would refuse or overwrite them. They require explicit human handling. |
| `libraries/nectarine/dist/**` has 56 EOL-only local modifications | A merge may overwrite EOL-only local state. No semantic loss is expected, but preservation is still a human decision. |
| `.env` files are untracked in the main tree | Never stage, read, or commit them; preserve in place. |

## 2. Recommended strategy: isolated integration worktree

Do all integration work in a **new** worktree, never in `G:\CitrusWorx`:

1. **Freeze the main tree.** Record `git status --porcelain` (75 entries) and `git rev-parse HEAD`
   (`dd8c12de`). Do not run `stash`, `reset`, `clean`, `checkout`, or `merge` there.
2. **Create an integration worktree** from `master`:
   `git worktree add --detach C:\Users\Stink\AppData\Local\Temp\opencode\worktrees\nectarine-integration-r4 dd8c12de`
3. **Confirm ancestry and content:** `git merge-base --is-ancestor dd8c12de nectarine/reconcile-0.8.0`
   and compare the 114-file inventory in `r3/02`.
4. **Integrate deliberately.** Preferred: `git merge --no-ff nectarine/reconcile-0.8.0` in the
   isolated worktree (creates an explicit integration commit). Alternative: cherry-pick `030c18b3` then
   `486da09b` to keep a linear record. Do not merge the release branch.
5. **Do not carry working-tree-only files.** The isolated worktree starts from committed `master`;
   untracked `.env` files and local edits are intentionally absent. If local `master` work is needed
   for validation, it must be committed on a separate branch first (human decision), never copied
   blindly.
6. **Re-run acceptance checks** from `r3/10` in the isolated worktree. Reconcile `yarn.lock` by
   running `yarn install` against the final manifests, never by hand-merging two lockfiles.
7. **Produce one integration commit** with the recovery and records. Do not push, tag, publish, or
   deploy.
8. **Main-tree adoption is a separate, human-approved step.** Options:
   - Commit the local work on a user branch first, then switch/merge in the main tree; or
   - Keep developing in worktrees and leave `G:\CitrusWorx` untouched; or
   - Explicitly approve replacement of the stale untracked reconciliation copies and any EOL-only
     `dist` state.
   None of these is authorized in R3.

## 3. Files requiring manual reconciliation

| Path | Why manual | Recommended handling (R4, human-approved) |
|---|---|---|
| `docs/engineering/HANDOFF.md` | Local master has 287+/1− real edits; branch appends Gate 0/R1/R3 sections | Merge both chronologically; do not drop local content; verify no duplicated headings. |
| `yarn.lock` | Local master lock differs from HEAD (4,180+/95−) and branch reconciled the HEAD lock | Regenerate from final manifests in the integration worktree; review material changes; never hand-merge. |
| `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` | Branch adds; main tree has a divergent untracked copy | Adopt the branch version after reviewing the local copy for unique content. |
| `docs/nectarine/reconciliation/README.md`, `03`, `04`, `05` | Branch adds; main tree has stale untracked copies | Compare; adopt branch versions. `01`/`02` are byte-identical and need no merge. |
| `libraries/nectarine/dist/**` | 56 EOL-only local modifications; branch changes 16 files | Preserve local state or accept a clean checkout after explicit approval; never assume EOL-only edits are disposable. |
| `libraries/dns/.env`, `packages/kiwipress/.env`, `libraries/grapevine/**/.env.local` | Untracked secrets-adjacent local files | Leave untouched; never stage or commit; exclude from any archive. |
| `AGENTS.md`, `libraries/sig/dist/juice.*`, `.opencode/**`, `docs/ai/**` | Unrelated local work | Preserve; the branch does not touch them. |

## 4. Sequencing recommendation

- **R4:** execute the isolated merge and acceptance checklist; stop before main-tree adoption.
- **R5 (or later):** human-approved main-tree adoption, after a decision on the local work and
  untracked copies.
- **B1:** only after integration acceptance and separate authorization.

## 5. What this strategy avoids

- No whole-branch merge of `chore/release-cut-2026-12-03`.
- No merge into a dirty tree.
- No destructive Git operations.
- No silent replacement of local records, `.env` files, or EOL-only state.
- No version bump, tag, publish, deploy, or B1 implementation.