# R1 Deliverable 9 — Vendor-Specific Capability Matrix

**Date:** 2026-12-17
**Status:** R1 evidence record; awaiting independent review.
**Decision D-N33:** no cell is `Release qualified`; live R1 verification is post-release evidence and
does not retroactively qualify published `0.8.0`.

---

## 1. Status vocabulary

A cell reports the **highest independently established status** for that capability and vendor in R1;
earlier tiers are implied. Evidence is in Deliverables 4–8.

| Status | Meaning in this matrix |
|---|---|
| `Proposed` | Specified in contracts/roadmap only; not implemented or authorized |
| `Implemented` | Source exists in the recovered baseline (not yet verified by a listed check) |
| `Unit verified` | Relevant unit tests pass in the isolated worktree |
| `Integration verified` | Exercised against a disposable live database server |
| `Consumer verified` | Exercised through the WebEngine kernel lifecycle and Seltzer HTTP consumer path |
| `Release qualified` | Approved release gate for a publishable version — **not achieved for any cell in R1** |
| `Unsupported` | Deliberately absent, rejected by compiler/vendor grammar, or unsupported by the database model |

`Not release qualified` is also shown in the release-gate row for clarity; it is a gate result, not a
capability tier.

---

## 2. Matrix

| Capability | PostgreSQL | MySQL | MongoDB |
|---|---|---|---|
| Config load, adapter connection lifecycle (`connect`/`disconnect`) | Consumer verified | Consumer verified | Consumer verified |
| Named-resource CRUD | Consumer verified | Consumer verified | Consumer verified (collection semantics) |
| Schema bootstrap / SQL migrations + ledger (`applyMigrations`) | Consumer verified | Consumer verified (DDL implicit-commits; no transactional rollback claim) | Unsupported |
| Vendor-aware SQL compilation (`CompileQueryOptions.vendor`) | Consumer verified | Consumer verified | Unsupported |
| JSON/JSONB binding, casts and operator rewriting | Consumer verified | Consumer verified | Unsupported |
| MySQL named upserts (`onDuplicateKeyUpdate`) | Unsupported | Consumer verified | Unsupported |
| MongoDB collection/index setup (`ensureResource`) | Unsupported | Unsupported | Integration verified |
| MongoDB named query execution (`executeMongoQuery` / `runNamedQuery`) | Unsupported | Unsupported | Consumer verified |
| Pinned client execution (`withTransaction`, legacy pin-and-release semantics; issues no BEGIN/COMMIT) | Integration verified | Unsupported | Unsupported |
| Managed transaction ownership (`transaction()` with shape-first options) | Proposed | Proposed | Unsupported (absent by design; D-N14/D-N26) |
| Transaction outcome enum `notStarted \| committed \| rolledBack \| unknown` | Proposed (D-N31) | Proposed (D-N31) | Unsupported |
| Independent concurrent transaction scopes (per-adapter ALS) | Proposed | Proposed | Unsupported (no transaction owner) |
| Savepoints | Proposed | Proposed | Unsupported |
| Strict declarative query validation (reject unknown keys, N07/A1) | Proposed | Proposed | Proposed |
| Structured diagnostics (`onDiagnostic`, redaction) + `inspect()` | Proposed | Proposed | Proposed |
| Explicit seed atomicity API (`"all" \| "document" \| "none"`) | Proposed | Proposed | Proposed (non-`"all"` explicit) |
| Seed atomicity `"all"` (multi-document all-or-nothing) | Proposed | Proposed (InnoDB caveat to verify) | Unsupported |
| Driver-independent resource runtime (`createNectarineRuntime`, `open()`, `withPinnedClient`) | Proposed | Proposed | Proposed |
| Release qualification of published `0.8.0` | Not release qualified (published gate record open) | Not release qualified (published gate record open) | Not release qualified (published gate record open) |

---

## 3. Vendor-specific qualifications

### PostgreSQL

- Strongest baseline: schema/migrations ledger verified with live transactional DDL rollback on simulated
  failure, retry, and skip; vendor-aware compilation; named CRUD; kernel/Seltzer HTTP path; pinned-client
  path used by migration rollback verification.
- Unsupported/proposed items are the future shape-first contracts (managed transactions, ALS, diagnostics,
  strict validation, seeds, runtime) — recorded, not implemented in B1/R1.

### MySQL

- Recovered `0.8.0` capabilities are integration and consumer verified live: direct migration path,
  named upserts, backtick-aware JSON rewriting, kernel/Seltzer HTTP path.
- DDL implicit-commits: migrations cannot claim atomic rollback; runner executes operations directly and
  relies on operation guards for retry. Future managed transactions must not claim transactional DDL.
- `withTransaction` is PostgreSQL-only in the recovered source; `transaction()` remains proposed.

### MongoDB

- Collection/index setup and named CRUD work live and through the consumer path; duplicate-key
  enforcement verified; `transaction()` is absent by design.
- SQL compiler, SQL migrations, JSONB rewriting, upserts, savepoints and transactions are unsupported.
- Named query execution is independent of transactions; no cross-document atomicity is claimed.

---

## 4. Release qualification is deliberately blank

Published `0.8.0` shipped with the MySQL and MongoDB live gates recorded open in its own status/release
records. R1's passing disposable checks are new evidence on the recovered source; they do not rewrite
history or satisfy an approved release gate. No cell is `Release qualified` until a human approves a
release gate and a new release is authorized.
