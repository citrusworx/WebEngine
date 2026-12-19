# R3 Deliverable 4 — Conflict and Compatibility Assessment

**Date:** 2026-12-18
**Compared:** branch `nectarine/reconcile-0.8.0` (`486da09b`) vs `master` (`dd8c12de`) and vs the dirty
master working tree.

---

## 1. Commit-level integration conflicts

**None.** The branch is a direct two-commit descendant of `dd8c12de`; `master` has not advanced. Git
history merges cleanly. Conflict risk is entirely in the working tree and in locally maintained records.

## 2. Working-tree conflicts (must be preserved)

| Path | Local state | Branch state | Risk | Classification |
|---|---|---|---|---|
| `docs/engineering/HANDOFF.md` | M, 287 insertions / 1 deletion | M (Gate 0 + R1 + R3 appendices) | Text conflict if local work is committed later; losing local content | Manual merge, append-only |
| `yarn.lock` | M, 4,180 insertions / 95 deletions | M (reconciled lock, 9,444-line rewrite) | Conflicting lockfiles; hand-merge would be wrong | Regenerate from final manifests |
| `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` | Untracked, divergent | A (canonical) | Overwrite of local copy; unique local content could be lost | Compare then adopt branch version |
| `docs/nectarine/reconciliation/README.md`, `03`, `04`, `05` | Untracked, stale | A (newer) | Same path, different content | Compare then adopt branch versions |
| `docs/nectarine/reconciliation/01`, `02` | Untracked, byte-identical | A (identical) | None | Adopt branch version |
| `libraries/nectarine/dist/**` | 56 EOL-only modified files | 16 real content changes (13 M, 3 A) | Local EOL-only state may be overwritten; no semantic loss expected | Human-approved clean checkout or preserve |
| `libraries/dns/.env`, `packages/kiwipress/.env`, `libraries/grapevine/**/.env.local` | Untracked | Untouched | Accidental staging/commit | Preserve; never stage |
| `AGENTS.md`, `libraries/sig/dist/juice.*`, `.opencode/**`, `docs/ai/**` | M/untracked | Untouched | None from this branch | Preserve |
| `docs/webengine/library-release-gates.md` | Tracked, unchanged locally | Untouched by branch | B0-7 doc drift remains | Separate correction |

**Evidence note:** the `libraries/nectarine/dist/**` local modifications are EOL-only —
`git diff --ignore-cr-at-eol --name-only -- libraries/nectarine/dist` returns 0 paths. They are still
preserved because the human disposition requires it.

## 3. Public API and consumer compatibility

| Surface | Result | Evidence |
|---|---|---|
| Package name/version | `@citrusworx/nectarine` `0.8.0` | `libraries/nectarine/package.json` |
| Export subpaths | Nine subpaths unchanged (`.`, `./config`, `./api`, `./compiler`, `./migrate`, `./adapters/{mg,ms,pg}`, `./util`) | `r1/05`, `package-exports.test.ts` |
| Root declarations | `dist/index.d.ts` identical; adapters remain subpath-only | `r1/05` |
| Declaration changes | 4 files, additive/non-breaking (Mongo `ensureResource`/`runNamedQuery`, `resources` module, `vendor` option, runner comment) | `r1/05` |
| Peer dependencies | `mongodb ^7`, `mysql2 ^3`, `pg ^8` unchanged | `package.json` |
| `withTransaction` | Name and PostgreSQL pin/release semantics preserved; no BEGIN/COMMIT ownership | `r1/05`, source |
| `transaction()` | Absent on Mongo, proposed for relational; not implemented | `r1/09` |
| Consumer ranges | `engines/webengine` and `packages/kiwipress` only `^0.6.0 → ^0.8.0`; versions unchanged | manifests, `r1/03` |
| Consumer tests | WebEngine 6 files / 60 tests passed at R1/review; not rerun at R3 | `r1/04`, independent review |
| Lockfile material change | `apps/juice` exact `juiceui@1.0.0` → published Juice 1.0.0 + Sig.js 1.1.2 | `r3/02`, independent review |

No published export was removed or renamed. No runtime behavior changed beyond the recovered `0.8.0`
source. There is no evidence of a consumer-breaking change, but post-integration reruns are required
(Deliverable 10).

## 4. Compatibility implications for master development work

- `yarn.lock` is the main integration hazard: the local lock and the branch lock are both real edits.
  The only correct resolution is regeneration from the final manifest set, with a reviewed diff.
- `HANDOFF.md` requires a content merge, not a checkout.
- The untracked reconciliation/decision copies are documentation, so they can be reconciled by
  comparison; they must not be overwritten without authorization.
- EOL-only `dist` state is not a semantic conflict but is a preservation obligation.
- `v1/libraries` (1.0.0 cut) is not in this branch and does not conflict at the file level; it remains
  a separate disposition (Q11).

## 5. Residual risk

Moderate: the integration is mechanically simple at the Git level but sensitive at the working-tree
level. The primary risk is losing user work through an unapproved checkout/reset/clean, not a code
merge conflict. The isolated-worktree strategy removes that risk from the main tree.