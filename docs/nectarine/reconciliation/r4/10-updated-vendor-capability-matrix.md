# R4 Deliverable 10 — Updated Vendor Capability Matrix

**Date:** 2026-12-18
**Candidate commit:** `0f05bed7a3f04448128d9c30b26aa253bdfc6ed3`
**Supersedes for Gate 0-R4 status:** `r3/09-vendor-qualification-matrix.md` (which remains a historical
record; R3 had no live reruns). R4 **did rerun** disposable live checks for all three vendors and keeps
their classification separate from independent reproduction and release qualification.

**Decision D-N33 remains in force:** no cell is `Release qualified`. Published `0.8.0` is not
retroactively qualified by R1 or R4 evidence.

---

## 1. Evidence tiers (do not conflate)

| Tier | R4 meaning |
|---|---|
| `Proposed` | Specified in contracts/roadmap only; not implemented or authorized |
| `Implemented` | Source exists in the recovered baseline; no listed live run claimed for that cell |
| `Unit verified` | Relevant unit tests pass in the candidate worktree |
| `Integration verified` | Exercised directly against a disposable live database server |
| `Consumer verified` | Exercised through the WebEngine kernel lifecycle and Seltzer HTTP consumer path |
| `Independent reproduction` | A second party reran the verification and recorded its own result — **none for R4 live DB checks** |
| `Release qualified` | Approved release gate for a publishable version — **none** |

All `Integration verified` and `Consumer verified` cells below are **R4 executor reruns** on disposable
servers at the candidate commit unless explicitly cited as earlier R1 evidence. R4 reruns are not
independent reproduction.

## 2. Updated matrix

| Capability | PostgreSQL | MySQL | MongoDB |
|---|---|---|---|
| Config load, adapter connection lifecycle (`connect`/`disconnect`) | Consumer verified (R4 executor) | Consumer verified (R4 executor) | Consumer verified (R4 executor) |
| Named-resource CRUD | Consumer verified (R4 executor) | Consumer verified (R4 executor) | Consumer verified (R4 executor; collection semantics) |
| Schema bootstrap / SQL migrations + ledger (`applyMigrations`) | Consumer verified (R4 executor: transactional rollback on simulated ledger failure, retry, skip) | Consumer verified (R4 executor: direct DDL path, retry, skip; **no transactional DDL rollback claim**) | Unsupported |
| Vendor-aware SQL compilation (`CompileQueryOptions.vendor`) | Consumer verified (R4 executor; double-quoted identifiers, JSON path preserved) | Consumer verified (R4 executor; backtick-aware identifiers, JSON path preserved) | Unsupported |
| JSON/JSONB binding, casts and operator rewriting | Consumer verified (R4 executor; JSONB bind and `->>'tag'` path) | Consumer verified (R4 executor; JSON path and backtick-aware queries) | Unsupported |
| MySQL named upserts (`onDuplicateKeyUpdate`) | Unsupported | Consumer verified (R4 executor) | Unsupported |
| MongoDB collection/index setup (`ensureResource`) | Unsupported | Unsupported | Integration verified (R4 executor: collection setup, unique index, idempotent second call) |
| MongoDB named query execution (`executeMongoQuery` / `runNamedQuery`) | Unsupported | Unsupported | Consumer verified (R4 executor) |
| Pinned client execution (`withTransaction`, legacy pin-and-release semantics; issues no BEGIN/COMMIT) | Integration verified (R4 executor: used by migration rollback check) | Unsupported | Unsupported |
| Managed transaction ownership (`transaction()` with shape-first options) | Proposed | Proposed | Unsupported (absent by design; D-N14/D-N26) |
| Transaction outcome enum `notStarted \| committed \| rolledBack \| unknown` | Proposed (D-N31) | Proposed (D-N31) | Unsupported |
| Independent concurrent transaction scopes (per-adapter ALS) | Proposed | Proposed | Unsupported (no transaction owner) |
| Savepoints | Proposed | Proposed | Unsupported |
| Strict declarative query validation (reject unknown keys, N07/A1) | Proposed | Proposed | Proposed |
| Structured diagnostics (`onDiagnostic`, redaction) + `inspect()` | Proposed | Proposed | Proposed |
| Explicit seed atomicity API (`"all" \| "document" \| "none"`) | Proposed | Proposed | Proposed (non-`"all"` explicit) |
| Seed atomicity `"all"` (multi-document all-or-nothing) | Proposed | Proposed (InnoDB caveat to verify) | Unsupported |
| Driver-independent resource runtime (`createNectarineRuntime`, `open()`, `withPinnedClient`) | Proposed | Proposed | Proposed |
| Release qualification of published `0.8.0` | **Not release qualified** (published gate record open; D-N33) | **Not release qualified** (published gate record open; D-N33) | **Not release qualified** (published gate record open; D-N33) |

## 3. Vendor-specific qualifications (R4 notes)

### PostgreSQL 17

- R4 disposable direct script passed migrations rollback/retry/skip, vendor-aware compilation, and
  named CRUD; temporary host script passed kernel lifecycle and Seltzer HTTP named CRUD. Unique tables
  were dropped.
- No new capability was added; `withTransaction` retains its historical pinned-client semantics (no
  `BEGIN`/`COMMIT` itself); managed transactions remain Proposed (D-N31).
- Live evidence is R4 executor evidence, not independent reproduction.

### MySQL 8.4

- R4 recovered harness passed migrations/ledger/retry/skip, named upserts, JSON path and backtick
  rewriting, named CRUD, and kernel/Seltzer HTTP path.
- MySQL DDL implicit-commits: migrations execute operations directly and remain **non-transactional**;
  no rollback atomicity is claimed.
- `withTransaction` is PostgreSQL-only; managed transactions remain Proposed.

### MongoDB 8.0

- R4 recovered harness passed `ensureResource` idempotency, unique-index enforcement (duplicate code
  `11000`), named CRUD, and kernel/Seltzer HTTP path.
- SQL compiler/migrations, JSONB rewriting, upserts, savepoints, and transactions remain Unsupported.
- `transaction()` is absent by design; no cross-document atomicity is claimed.

## 4. Release qualification statement

Published `0.8.0` remains **not release-qualified**. R4's live reruns are post-release, executor-level
evidence; they do not create an approved release gate, do not retroactively qualify `0.8.0`, and do not
authorize a version bump, tag, or publish.
