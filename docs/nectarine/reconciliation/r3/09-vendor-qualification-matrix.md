# R3 Deliverable 9 — Vendor Qualification Matrix

**Date:** 2026-12-18
**Sources reviewed:** `r1/06` (PostgreSQL), `r1/07` (MySQL), `r1/08` (MongoDB), `r1/09` (matrix),
independent review of `486da09b`. **No live database test was rerun in R3.**
**Decision:** D-N33 remains in force. No cell becomes `Release qualified`.

---

## 1. Evidence tiers (do not conflate)

| Tier | Meaning |
|---|---|
| Implementation evidence | Source exists in the recovered baseline; static inspection only |
| Unit verification | Package tests pass on the branch (17 files / 215 tests, independently rerun) |
| Live integration verification | Exercised against a disposable live server (R1 evidence; not independently rerun) |
| Independent reproduction | A second party reran the live verification and recorded its own result (none for live DB) |
| Consumer verification | Exercised through the WebEngine kernel lifecycle and Seltzer HTTP path (R1 evidence) |
| Release qualification | Approved release gate for a publishable version (**none**) |

## 2. Matrix

| Capability | PostgreSQL | MySQL | MongoDB |
|---|---|---|---|
| Config + adapter connection lifecycle | Implementation + live + consumer (R1) | Implementation + live + consumer (R1) | Implementation + live + consumer (R1) |
| Named-resource CRUD | Live + consumer (R1) | Live + consumer (R1) | Live + consumer, collection semantics (R1) |
| Schema/migrations + ledger | Live; transactional rollback verified (R1) | Live; direct DDL path, no rollback claim (R1) | Unsupported |
| Vendor-aware SQL compilation | Live + consumer (R1) | Live + consumer (R1) | Unsupported |
| JSON/JSONB binding and rewriting | Live (R1) | Live, backtick-aware (R1) | Unsupported |
| MySQL named upserts | Unsupported | Live (R1) | Unsupported |
| Mongo collection/index setup (`ensureResource`) | Unsupported | Unsupported | Live; idempotency + unique index verified (R1) |
| Mongo named query execution | Unsupported | Unsupported | Live + consumer (R1) |
| Pinned client (`withTransaction`, no BEGIN/COMMIT) | Live integration (R1) | Unsupported | Unsupported |
| Managed transactions (`transaction()`) | Proposed (D-N31) | Proposed (D-N31) | Unsupported by design |
| Four-outcome enum | Proposed | Proposed | Unsupported |
| Concurrent ALS scopes | Proposed | Proposed | Unsupported |
| Savepoints | Proposed | Proposed | Unsupported |
| Strict declarative validation | Proposed | Proposed | Proposed |
| Diagnostics + `inspect()` | Proposed | Proposed | Proposed |
| Seed atomicity | Proposed | Proposed (InnoDB caveat) | Proposed (explicit non-`"all"`) |
| Runtime (`createNectarineRuntime`, `open`, `withPinnedClient`) | Proposed | Proposed | Proposed |
| Release qualification of published `0.8.0` | **Not qualified** | **Not qualified** | **Not qualified** |

## 3. Evidence classification

| Claim | Classification | Basis |
|---|---|---|
| PostgreSQL 17 disposable checks passed | R1 evidence, **not independently rerun** | Temporary scripts and container removed after R1 (`r1/06`) |
| MySQL 8.4 smoke passed | R1 evidence, **not independently rerun** | Recovered `test:databases` harness (`r1/07`) |
| MongoDB 8.0 smoke passed | R1 evidence, **not independently rerun** | Recovered harness (`r1/08`) |
| Consumer path passed on all three | R1 consumer verification, **not independently rerun** | Kernel lifecycle + Seltzer HTTP (`r1/06`–`08`) |
| Unit suite passes | **Independently rerun** at `486da09b` | 17 files / 215 tests |
| Artifact reproduction | **Independently rerun** | Fresh 87/87 byte-identical build |
| Immutable install | **Independently rerun** | Fresh no-`node_modules` checkout |
| Release qualification | **None** | No approved gate; D-N33 |

## 4. Must be repeated after canonical integration

1. `yarn install --immutable` on the integrated commit.
2. Nectarine typecheck, build, full unit suite, pack check.
3. Committed-vs-build distribution comparison and API/export checks.
4. WebEngine typecheck and tests (consumer contract).
5. PostgreSQL 17 live: migrations transactional rollback/retry/skip, vendor compile, named CRUD,
   kernel + Seltzer HTTP.
6. MySQL 8.4 live: direct migration path, upserts, JSON/backtick path, named CRUD, consumer path.
7. MongoDB 8.0 live: `ensureResource` idempotency, unique index, named CRUD, consumer path.
8. Independent reproduction of the live runs before any release qualification claim.

## 5. No new capabilities

R3 adds no vendor capability, changes no adapter behavior, and does not reinterpret R1 evidence as
release qualification. The matrix is a qualification ledger, not a roadmap change.