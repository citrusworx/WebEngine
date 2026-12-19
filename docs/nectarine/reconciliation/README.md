# Nectarine Evolution Program — Gate 0-R1/R3 Reconciliation

**Status:** Gate 0 investigation, R1 controlled source recovery/verification, and Gate 0-R3 canonical
baseline preparation complete on isolated branch `nectarine/reconcile-0.8.0`. The independent review of
`486da09b` was accepted for its recovery/reproducibility scope; B0-8, B0-9, and B0-10 (clean-checkout)
are closed. F-R3-01 (consumer conformance coverage) and Q9–Q14 remain open for human disposition. No
self-approval of D-N31 or release qualification.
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

## R3 deliverables 1–11 (Gate 0-R3)

| # | R3 deliverable | Record |
|---|---|---|
| 1 | Updated blocker register | [r3/01-updated-blocker-register.md](./r3/01-updated-blocker-register.md) |
| 2 | Complete reconciliation branch inventory | [r3/02-complete-branch-inventory.md](./r3/02-complete-branch-inventory.md) |
| 3 | Canonical integration strategy | [r3/03-canonical-integration-strategy.md](./r3/03-canonical-integration-strategy.md) |
| 4 | Conflict and compatibility assessment | [r3/04-conflict-and-compatibility-assessment.md](./r3/04-conflict-and-compatibility-assessment.md) |
| 5 | Consumer conformance finding | [r3/05-consumer-conformance-finding.md](./r3/05-consumer-conformance-finding.md) |
| 6 | Documentation correction plan | [r3/06-documentation-correction-plan.md](./r3/06-documentation-correction-plan.md) |
| 7 | D-N31 decision review | [r3/07-d-n31-decision-review.md](./r3/07-d-n31-decision-review.md) |
| 8 | Q9–Q14 decision review | [r3/08-q9-q14-decision-review.md](./r3/08-q9-q14-decision-review.md) |
| 9 | Vendor qualification matrix | [r3/09-vendor-qualification-matrix.md](./r3/09-vendor-qualification-matrix.md) |
| 10 | Canonical integration acceptance checklist | [r3/10-canonical-integration-acceptance-checklist.md](./r3/10-canonical-integration-acceptance-checklist.md) |
| 11 | Recommended R4 execution prompt | [r3/11-recommended-r4-execution-prompt.md](./r3/11-recommended-r4-execution-prompt.md) |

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
| B0-8 | **CLOSED at Gate 0-R3** — fresh Windows build matches published 0.8.0 `dist` 87/87 byte-identical; committed `dist` matches content after EOL normalization (29 byte-identical, 58 EOL-only) |
| B0-9 | **CLOSED at Gate 0-R3** — `yarn.lock` reconciled with tracked workspace manifests; fresh-checkout `yarn install --immutable` passes |
| B0-10 | **CLOSED for clean-checkout reproducibility at Gate 0-R3** — no-hardcoded-SQL test scans tracked fixture; full suite 17/17 files, 215/215 tests without MiaMakes |
| F-R3-01 | **OPEN** — tracked-fixture guard does not cover live Mia Makes source; application conformance ownership is an engineering-assurance finding (see r3/05). |

---

## Next authorized action

Human dispositions on D-N31 and Q9–Q14, then Gate 0-R4 executes the isolated integration and the
acceptance checklist in r3/10. The independent review of 486da09b is accepted only for its stated
recovery/reproducibility scope. No B1 implementation, main-tree adoption, publish, deploy, tag, or merge
occurs before those dispositions and explicit human approval.