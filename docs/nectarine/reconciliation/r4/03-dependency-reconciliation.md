# R4 Deliverable 3 — Dependency Reconciliation Report

**Date:** 2026-12-18
**Scope:** dependency graph after integrating `b31d2b43` onto `dd8c12de` in the isolated worktree.
**Result:** `yarn.lock` required **no new reconciliation in R4**. The lockfile from commit `486da09b`
was merged unchanged, `yarn install --immutable` succeeded, and the lockfile hash was unchanged.

---

## 1. Lockfile status

| Check | Result |
|---|---|
| Integration handling | Merge of `nectarine/reconcile-0.8.0`; no lockfile conflict arose in the isolated worktree and no hand-edit was made |
| SHA-256 before install | `0B0A147F7185B2B469D23318B4B0DD2C3DD4631D72AE85B7228461DB9F984223` |
| SHA-256 after install | `0B0A147F7185B2B469D23318B4B0DD2C3DD4631D72AE85B7228461DB9F984223` |
| `git status` after install | clean (except later documentation work) |
| `yarn install --immutable` | exit 0; only peer-dependency warnings (`YN0002`, `YN0086`) |
| Lockfile diff scope | the reconciled lockfile from `486da09b`; no R4 modification |

Evidence: `yarn-install.log`, `lockfile-before.txt`, and `inventory-name-status.txt` in the R4
execution evidence directory (not committed; contains no secret values).

## 2. Manifest changes in the integration diff

Only dependency-relevant manifest changes are consumer range edits to the recovered Nectarine version:

| Manifest | Change | Assessment |
|---|---|---|
| `libraries/nectarine/package.json` | package version `0.6.0` → `0.8.0` | Matches published/recovered baseline; no new dependency or export |
| `engines/webengine/package.json` | `"@citrusworx/nectarine": "^0.6.0"` → `"^0.8.0"` | Consumer range only; consumer package version unchanged |
| `packages/kiwipress/package.json` | `"@citrusworx/nectarine": "^0.6.0"` → `"^0.8.0"` | Consumer range only; package version unchanged |
| `apps/juice/package.json` | unchanged | exact `@citrusworx/juiceui@1.0.0` pin preserved; F-R3-04 remains open for owner decision |

No `apps/*` manifest changed in the integration diff and no other consumer package version changed.

## 3. Resolutions that must not be misread

- `apps/juice` pins exact `@citrusworx/juiceui@1.0.0` while workspace `libraries/juice` is `2.0.0`.
  The lockfile therefore legitimately resolves published `@citrusworx/juiceui@npm:1.0.0` and its
  transitive `@citrusworx/sigjs` `1.1.2`. This is manifest-explained, not a lockfile defect
  (F-R3-04; see updated status in [13-updated-blocker-decision-registers.md](./13-updated-blocker-decision-registers.md)).
- No manual lockfile merge, prune, or regeneration was performed in R4.
- `yarn install --immutable` proves the committed lockfile matches the tracked workspace manifests at
  the candidate; it does not approve the `apps/juice` pin decision.

## 4. Verification classification

| Claim | Basis |
|---|---|
| Immutable install on clean worktree | R4 executor rerun at candidate commit; exit 0 |
| Lockfile stable under install | R4 executor hash comparison (unchanged) |
| Consumer range edits only | R4 executor diff inspection |
| Independent reproduction | **None** — R4 executor evidence is not independent review/reproduction |
| Release qualification | **None** — dependency state does not qualify `0.8.0` |
