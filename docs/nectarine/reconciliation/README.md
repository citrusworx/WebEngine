# Nectarine Evolution Program — Gate 0

**Status:** Gate 0 investigation and documentation complete. Awaiting human approval.
**Core implementation:** not authorized and not started. **B1 not begun.**
**Corner Slice Phase 2A:** paused.
**Package versions:** not bumped. **Nothing published or deployed.** No Git history modified.

> **Historical record.** This folder audits the 0.6.0 → 0.8.0 reconciliation. Current npm publish is `@citrusworx/nectarine@0.9.0` (2026-12-25); do not read the version claims below as current status.

---

## The finding, in one paragraph

`master` records Nectarine `0.6.0`, but npm `latest` is `0.8.0`. The published source is **not lost**: it
exists on the unmerged branch `chore/release-cut-2026-12-03`, and that branch's committed `dist/` is
content-identical to the published tarball across all 87 files. The published `gitHead` is unreachable
because history was rewritten by a security scrub **after** the publication. The reason `master` is behind
is simpler and worse: the 0.8.0 capabilities entered git as a single unreviewed WIP snapshot commit, and
both release commits changed only `CHANGELOG.md` and `package.json`. The package also shipped with its two
live database gates explicitly open.

---

## Deliverable map

| # | Deliverable | Record |
|---|---|---|
| 1 | Repository reconciliation report | [01-provenance-and-recovery.md](./01-provenance-and-recovery.md) |
| 2 | Published package capability comparison | [02-capability-comparison.md](./02-capability-comparison.md) |
| 3 | Source recovery inventory | [01-provenance-and-recovery.md](./01-provenance-and-recovery.md) §4 |
| 4 | Unrecoverable source inventory | [01-provenance-and-recovery.md](./01-provenance-and-recovery.md) §5 |
| 5 | Canonical baseline recommendation | [01-provenance-and-recovery.md](./01-provenance-and-recovery.md) §6 |
| 6 | Reconciled capability register | [03-capability-register.md](./03-capability-register.md) |
| 7 | Historical architectural decision register | [../../engineering/decisions/NECTARINE-DECISION-REGISTER.md](../../engineering/decisions/NECTARINE-DECISION-REGISTER.md) |
| 8 | Release provenance standard proposal | [04-release-provenance-standard.md](./04-release-provenance-standard.md) |
| 9 | Revised public shape contracts | [05-architecture-contracts.md](./05-architecture-contracts.md) §2–§9 |
| 10 | Revised transaction lifecycle specification | [05-architecture-contracts.md](./05-architecture-contracts.md) §5 |
| 11 | Unified implementation roadmap | [05-architecture-contracts.md](./05-architecture-contracts.md) §10 |
| 12 | Remaining blockers and human decisions | [05-architecture-contracts.md](./05-architecture-contracts.md) §12 and the decision register Part 4 |

---

## What changed in the architecture because of Gate 0

1. **Baseline is content, not a branch** (D-N23). The release branch carries unrelated work, so it cannot
   be merged wholesale.
2. **Recovered source is not new design** (D-N27). C1–C6 are reviewed on their merits, not re-presented.
3. **`onUnknown` exists** (D-N22, Q3). A failed `COMMIT` proves no acknowledgement, not a rollback.
4. **`withPinnedClient` is the name** (D-N05), and pinned scopes reject transactions by default (Q5).
5. **One acquisition timeout** (D-N25). The earlier proposal's duplicate knob is withdrawn.
6. **Mongo named queries do not depend on transactions** (D-N26). Published behaviour already works
   without sessions; `transaction()` stays absent.
7. **Compiler correctness comes first** (D-N28). Unknown YAML keys must not silently compile away before
   any runtime work expands the surface that trusts them.
8. **A provenance standard exists** (D-N30). The incidents that produced this gate are now checkable.

---

## Blockers that require a human

| ID | Blocker |
|---|---|
| B0-1 | How release-branch content reaches `master` without disturbing 74 working-tree entries (Q9) |
| B0-2 | 0.8.0 `gitHead` permanently unreachable — recorded exception (D-N29) |
| B0-3 | `N09`/`N10` original text exists nowhere in this environment; descriptions are corroborated, not recovered |
| B0-4 | Published 0.8.0 has open live MySQL and MongoDB gates |
| B0-5 | `v1/libraries` asserts nectarine `1.0.0`; disposition unknown (Q11) |
| B0-6 | No Git tags for 0.2.0–0.8.0 (Q14) |
| B0-7 | `master` release-gate documentation still cites published `0.4.0` |
| B0-8 | Rebuild equality `src → dist` for 0.8.0 not verified (action R6) |

---

## Next authorized action

Human review of this documentation set. If approved, the next step is **B1 (contracts only)**, and no
earlier. No code was written for Gate 0 beyond these documents.
