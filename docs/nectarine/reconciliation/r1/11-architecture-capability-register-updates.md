# R1 Deliverable 11 — Architecture and Capability Register Updates

**Date:** 2026-12-17
**Status:** records updated; no core implementation authorized or performed.
**Rule:** proposed contracts are recorded, not implemented. B1 has not begun.

---

## 1. Updated documents

| Document | R1 change |
|---|---|
| [`../05-architecture-contracts.md`](../05-architecture-contracts.md) | R1 amendment to transaction outcome contract and failed-`BEGIN` handling; acceptance matrix rows 31/33 updated and rows 45–47 added; blocker list updated (B0-8 resolved in R1; B0-9/B0-10 resolved in the 2026-12-18 follow-up); §5.8 reviewer follow-up and §10 scope note added 2026-12-18 |
| [`../../engineering/decisions/NECTARINE-DECISION-REGISTER.md`](../../engineering/decisions/NECTARINE-DECISION-REGISTER.md) | Appended D-N31 (proposed outcome amendment), D-N32 (R1 selective recovery scope), D-N33 (release qualification restraint); Q9–Q14 remain open; D-N31 reviewer follow-up recorded 2026-12-18 (status remains proposed) |
| [`../03-capability-register.md`](../03-capability-register.md) | Appended findings P08–P11: R6 build match (comparison corrected 2026-12-18 to distinguish committed dist 29 byte-identical/58 EOL-only from fresh Windows build 87/87 byte-identical), lockfile drift (B0-9 resolved), clean-checkout test dependency (B0-10 resolved), post-release verification is not release qualification |
| [`../04-release-provenance-standard.md`](../04-release-provenance-standard.md) | Added R1 conformance addendum pointing to Deliverable 10; standard remains proposed |
| [`../README.md`](../README.md) | Updated status, R1 deliverable map, verification summary, blockers |
| `docs/engineering/HANDOFF.md` | Appended R1 handoff record |
| This record + Deliverables 1–13 | New R1 verification and review records under `docs/nectarine/reconciliation/r1/` |

---

## 2. Transaction outcome amendment recorded (D-N31, proposed)

The proposed contract now evaluates four outcomes:

```text
notStarted | committed | rolledBack | unknown
```

Key corrections:
1. `notStarted` is used only with proof no transaction began (validation/acquisition failure before
   `BEGIN`, or server/driver confirmation that `BEGIN` did not begin a transaction).
2. A failed `BEGIN` is never classified as `rolledBack`; ambiguous failure is `unknown` with `onUnknown`.
3. Uncertain database outcomes (failed/ambiguous `COMMIT` or `ROLLBACK`, connection loss) are never
   reported as `rolledBack`.
4. A failed `BEGIN` never proves connection health; the client is retired/destroyed unless a driver
   contract explicitly proves a clean idle session.
5. `onRollback` fires only for proven rollbacks; `onUnknown` for unknown; neither for `notStarted`.

D-N31 is **proposed** because it amends approved D-N09; a human must approve it before implementation.

**2026-12-18 reviewer follow-up (D-N31 remains proposed):** before approval/implementation, record
per-driver evidence for (a) proving `BEGIN` did not start a transaction (`notStarted` vs `unknown`) and
(b) proving a session is clean/idle for safe reuse after a failed `BEGIN`; resolve the §5.1
`afterRollback` row versus `TransactionOptions` callbacks/`TransactionPhase` naming; align roadmap B4
(Postgres-only wording) with the vendor matrix (PostgreSQL and MySQL both `Proposed` for managed
transaction ownership). See `05-architecture-contracts.md` §5.8 and Deliverables 12–13.

---

## 3. Recorded without implementing

The following remain design records only; no Nectarine core code was added beyond recovered `0.8.0`
source:

- Shape-first APIs (connection contracts, callbacks as top-level `on*`, named handler slots)
- Strict declarative validation (A1 / N07: reject unknown query properties)
- Managed transaction ownership (`transaction()` lifecycle, savepoints, expiry, pinned-scope rejection)
- Explicit outcomes `notStarted | committed | rolledBack | unknown` and no automatic retry
- Independent concurrency (per-adapter `AsyncLocalStorage` scopes)
- Structured diagnostics (`onDiagnostic`, redaction, handler isolation)
- Explicit seed atomicity (`"all" | "document" | "none"`, Mongo limits)
- Driver-independent resource runtime (`createNectarineRuntime`, `open()`, `withPinnedClient`)

No B1 contracts-only implementation, no managed transactions, no new query grammar, no strict compiler
validation change, no new schema constraints, no proposed runtime code, and no Corner Slice changes were
made.

---

## 4. Vendor capability matrix

Recorded separately as [`09-vendor-capability-matrix.md`](./09-vendor-capability-matrix.md), separating
PostgreSQL, MySQL and MongoDB with statuses Proposed / Implemented / Unit verified / Integration
verified / Consumer verified / Release qualified / Unsupported. No cell is `Release qualified`.
