# Nectarine Evolution Program — Gate 0-R1 Reconciliation

**Status:** Gate 0 investigation plus R1 controlled source recovery and verification complete on isolated
branch `nectarine/reconcile-0.8.0`; 2026-12-18 reproducibility follow-up resolved B0-9 and B0-10 and
corrected the build-comparison evidence. Awaiting **independent engineering review**; no self-approval.
**Core implementation:** not authorized and not started. **B1 not begun.**
**Corner Slice Phase 2A:** paused.
**Package versions:** not bumped. **Nothing published or deployed.** No Git tags created. No history
rewritten. No merge to `master`.

---

## The finding, in one paragraph

`master` records Nectarine `0.6.0`, but npm `latest` is `0.8.0`. The published source was not lost: it
exists on the unmerged branch `chore/release-cut-2026-12-03`, and its committed `dist/` matches the
published tarball across all 87 files by content after line-ending normalization (29 byte-identical, 58
EOL-only). R1 recovered the Nectarine-relevant content selectively onto an isolated branch, verified a
fresh Windows build reproduces the published `dist` 87/87 byte-identically, ran unit, consumer and
disposable PostgreSQL/MySQL/MongoDB checks, and recorded all results. The
published `gitHead` is permanently unreachable because history was rewritten after publication; 0.8.0
had entered git as a single WIP snapshot and shipped with its live database gates open. R1 evidence does
not retroactively release-qualify it.

---

## Gate 0 records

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
| 9 | Revised public shape contracts | [05-architecture-contracts.md](./05-architecture-contracts.md) §§2–9 |
| 10 | Revised transaction lifecycle specification | [05-architecture-contracts.md](./05-architecture-contracts.md) §5 |
| 11 | Unified implementation roadmap | [05-architecture-contracts.md](./05-architecture-contracts.md) §10 |
| 12 | Remaining blockers and human decisions | [05-architecture-contracts.md](./05-architecture-contracts.md) §12 and decision register Part 4 |

## R1 deliverables 1–13

| # | R1 deliverable | Record |
|---|---|---|
| 1 | Worktree and branch inventory | [r1/01-worktree-branch-inventory.md](./r1/01-worktree-branch-inventory.md) |
| 2 | Recovered source provenance | [r1/02-recovered-source-provenance.md](./r1/02-recovered-source-provenance.md) |
| 3 | File-level integration inventory | [r1/03-file-integration-inventory.md](./r1/03-file-integration-inventory.md) |
| 4 | Reproducible build comparison (R6) | [r1/04-reproducible-build-comparison.md](./r1/04-reproducible-build-comparison.md) |
| 5 | Published API compatibility | [r1/05-published-api-compatibility.md](./r1/05-published-api-compatibility.md) |
| 6 | Live database verification — PostgreSQL | [r1/06-database-verification-postgresql.md](./r1/06-database-verification-postgresql.md) |
| 7 | Live database verification — MySQL | [r1/07-database-verification-mysql.md](./r1/07-database-verification-mysql.md) |
| 8 | Live database verification — MongoDB | [r1/08-database-verification-mongodb.md](./r1/08-database-verification-mongodb.md) |
| 9 | Vendor-specific capability matrix | [r1/09-vendor-capability-matrix.md](./r1/09-vendor-capability-matrix.md) |
| 10 | Provenance conformance evaluation | [r1/10-provenance-conformance.md](./r1/10-provenance-conformance.md) |
| 11 | Architecture and capability register updates | [r1/11-architecture-capability-register-updates.md](./r1/11-architecture-capability-register-updates.md) |
| 12 | Remaining blockers and human decisions | [r1/12-remaining-blockers.md](./r1/12-remaining-blockers.md) |
| 13 | Independent reviewer handoff | [r1/13-independent-reviewer-handoff.md](./r1/13-independent-reviewer-handoff.md) |

---

## R1 verification summary

| Check | Result |
|---|---|
| Nectarine `typecheck` / `build` | exit 0; 87 `dist` files generated |
| Committed `dist` vs published `0.8.0` | 29 byte-identical, 58 EOL-only; 87/87 content-equal after normalization; 0 source-map/functional/missing/extra diffs |
| Fresh Windows `tsc` build vs published `0.8.0` | 87/87 byte-identical |
| `yarn install --immutable` (fresh checkout) | exit 0 (follow-up; B0-9 resolved) |
| `pack:check` | exit 0; 90 packed files |
| Nectarine full unit suite | follow-up: 17/17 files, 215/215 tests (R1: 16/17 files, 214/215 tests — B0-10 resolved via tracked fixture) |
| Targeted export/compiler/migration/PG/MySQL/Mongo tests | 6 files / 113 tests passed |
| WebEngine `typecheck` / tests | exit 0; 6 files / 60 tests passed |
| Disposable live PostgreSQL 17 | migrations rollback/retry/skip, named CRUD, vendor-aware compile, kernel + Seltzer HTTP — passed |
| Disposable live MySQL 8.4 | migrations, upserts, JSON path, named CRUD, kernel + Seltzer HTTP — passed |
| Disposable live MongoDB 8.0 | collection/index setup, unique index, named CRUD, kernel + Seltzer HTTP — passed |
| Release qualification | **None** — published 0.8.0 retained with gates recorded open (D-N33) |

---

## What changed because of Gate 0-R1

1. **Baseline is content, not a branch** (D-N23). The release branch carries unrelated work and was not
   merged.
2. **Recovered source is reviewed, not re-presented as new design** (D-N27, D-N32).
3. **Four transaction outcomes** (proposed D-N31): `notStarted | committed | rolledBack | unknown`;
   uncertain outcomes never called `rolledBack`; failed `BEGIN` never assumed to leave a healthy
   connection.
4. **`onUnknown` exists** (D-N22, Q3) and is distinct from `onRollback`; neither fires for proven
   `notStarted`.
5. **`withPinnedClient` is the name** (D-N05); pinned scopes reject transactions by default (Q5).
6. **One acquisition timeout** (D-N25); duplicate knob withdrawn.
7. **Mongo named queries do not depend on transactions** (D-N26); `transaction()` stays absent.
8. **Compiler correctness comes first** (D-N28).
9. **A provenance standard exists** (D-N30) and R1 evaluated conformance against it (Deliverable 10).

---

## Blockers requiring a human / review

| ID | Blocker |
|---|---|
| B0-1 | Landing mechanism for recovered content on `master` without disturbing 75 working-tree entries (Q9) |
| B0-2 | 0.8.0 `gitHead` permanently unreachable — recorded exception (D-N29) |
| B0-3 | `N09`/`N10` original text unavailable; descriptions corroborated only |
| B0-4 | Published 0.8.0 shipped with live gates open; R1 disposable checks pass but post-release evidence does not release-qualify (D-N33) |
| B0-5 | `v1/libraries` asserts Nectarine `1.0.0` (Q11) |
| B0-6 | No Git tags for 0.2.0–0.8.0 (Q14); none created |
| B0-7 | `master` release-gate documentation cites 0.4.0; drift remains |
| B0-8 | **Resolved in R1** — fresh Windows build matches published 0.8.0 `dist` 87/87 byte-identical; committed `dist` matches content after EOL normalization (29 byte-identical, 58 EOL-only) |
| B0-9 | **Resolved in 2026-12-18 follow-up** — `yarn.lock` reconciled with tracked workspace manifests; fresh-checkout `yarn install --immutable` passes |
| B0-10 | **Resolved in 2026-12-18 follow-up** — no-hardcoded-SQL test scans tracked fixture; full suite 17/17 files, 215/215 tests without MiaMakes |

---

## Next authorized action

Independent engineering review of the branch and deliverables 1–13, then resolution of Q9–Q14 and D-N31.
No B1 implementation, publish, deploy, tag, or merge occurs before that review and explicit human
approval.
