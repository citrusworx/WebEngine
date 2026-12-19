# R4 Deliverable 9 — Live Database Verification Report

**Date:** 2026-12-18
**Candidate commit verified:** `0f05bed7a3f04448128d9c30b26aa253bdfc6ed3`
**Environment:** Windows Docker Engine (`29.10.2`); disposable local containers only; no production
databases, no real data, no credentials recorded.
**Result:** disposable live checks passed for PostgreSQL 17, MySQL 8.4, and MongoDB 8.0, including the
WebEngine kernel lifecycle and Seltzer HTTP path.

**Classification:** these are **R4 executor reruns** of disposable checks at the integrated candidate.
They are not independent reproduction, do not retroactively release-qualify published `0.8.0`
(D-N33), and do not prove application conformance (F-R3-01 open).

---

## 1. Disposable topology and versions

| Vendor | Container | Image | Host address | Reported server version | Database / user |
|---|---|---|---|---|---|
| PostgreSQL | `nectarine-r4-pg` | `postgres:17-alpine` | `127.0.0.1:55433 → 5432` | PostgreSQL **17.12** | disposable test DB `nectarine_test` / user `nectarine`; PG-specific disposable password via env |
| MySQL | `nectarine-r4-mysql` | `mysql:8.4` | `127.0.0.1:33307 → 3306` | MySQL **8.4.13** | disposable test DB `nectarine_test` / user `nectarine`; harness password via env |
| MongoDB | `nectarine-r4-mongo` | `mongo:8.0` | `127.0.0.1:27018 → 27017` | MongoDB **8.0.40** | disposable test DB `nectarine_test` / user `nectarine`; password aligned to the single MySQL/MongoDB harness variable |

Credential values were supplied only through environment variables (`NECTARINE_SMOKE_*`) from a
temporary file outside the repository and were **not recorded** in any record or log. Tables and
collections used unique `nectarine_items_<uuid>` names per run.

## 2. PostgreSQL 17 (temporary direct and host scripts)

The recovered `examples/database-smoke.ts` harness does not cover PostgreSQL, so two temporary
TypeScript scripts were created in the isolated worktree, run with `tsx`, and deleted afterward
(not committed; no permanent harness added):

```powershell
$env:NECTARINE_SMOKE_HOST = "127.0.0.1"
$env:NECTARINE_SMOKE_PG_PORT = "55433"
$env:NECTARINE_SMOKE_DATABASE = "nectarine_test"
$env:NECTARINE_SMOKE_USER = "nectarine"
$env:NECTARINE_SMOKE_PASSWORD = "<disposable-value-not-recorded>"
yarn workspace @citrusworx/nectarine exec tsx examples/__r4-pg-smoke.ts
yarn workspace @citrusworx/nectarine exec tsx examples/__r4-pg-host-smoke.ts
```

| Script | Exit | Output / verified behavior |
|---|---|---|
| `__r4-pg-smoke.ts` (direct) | 0 | `PostgreSQL 17 migrations rollback/retry/skip, vendor compile, and named CRUD passed` |
| `__r4-pg-host-smoke.ts` (consumer) | 0 | `PostgreSQL kernel lifecycle and Seltzer HTTP named CRUD passed` |

Direct checks exercised `loadNectarineConfig` + `createPgAdapterFromConfig` + `connect`,
`applyMigrations` schema bootstrap/ledger, transactional migration rollback on simulated
`ledgerInsertSql` failure, retry/apply once, skip on subsequent run, vendor-aware compilation
(PostgreSQL `"displayName"` double quotes vs MySQL `` `displayName` `` backticks while preserving
`payload->>'tag'`), and named CRUD with JSONB bind through the adapter. Cleanup removed the unique
table.

The consumer script exercised the kernel lifecycle (`healthSummary.allOk`) and Seltzer HTTP named CRUD
(`POST`/`GET`/`PATCH`/`DELETE`) against PostgreSQL, asserting HTTP 200 and expected JSON, then closed
the server and shut down the kernel lifecycle. Cleanup removed the unique table. Full detail matches
the recovered R1 method in
[`../r1/06-database-verification-postgresql.md`](../r1/06-database-verification-postgresql.md);
this R4 run is a fresh executor execution, not an independent reproduction.

## 3. MySQL 8.4 and MongoDB 8.0 (recovered harness)

```powershell
$env:NECTARINE_SMOKE_HOST = "127.0.0.1"
$env:NECTARINE_SMOKE_MYSQL_PORT = "33307"
$env:NECTARINE_SMOKE_MONGO_PORT = "27018"
$env:NECTARINE_SMOKE_DATABASE = "nectarine_test"
$env:NECTARINE_SMOKE_USER = "nectarine"
$env:NECTARINE_SMOKE_PASSWORD = "<single-disposable-value-not-recorded>"
yarn workspace @citrusworx/nectarine test:databases
```

Exit **0**; output:

```text
MySQL migrations and named CRUD passed
MongoDB collection, indexes, and named CRUD passed
```

| Vendor | Verified behavior (recovered harness) |
|---|---|
| MySQL 8.4 | migration ledger/direct DDL path, simulated ledger failure retry then skip, MySQL named upsert (`onDuplicateKeyUpdate`) insert/update semantics, JSON path `payload->>'tag'` and backtick-aware query compilation, named select/update/delete, kernel lifecycle (`healthSummary.allOk`) + Seltzer HTTP `POST`/`PATCH`/`GET`/`DELETE` with HTTP 200 expected JSON, unique table cleanup. **No transactional DDL rollback claim**; MySQL DDL implicit-commits. |
| MongoDB 8.0 | `ensureResource` collection + `id` unique index creation and idempotent second call, duplicate-key rejection code `11000`, named create/update/read/delete via `runNamedQuery`, kernel lifecycle + Seltzer HTTP `POST`/`PATCH`/`GET`/`DELETE` with HTTP 200 expected JSON, unique collection cleanup. `transaction()` absent; no transaction or multi-document atomicity claim. |

## 4. Cleanup and secret handling

| Item | Result |
|---|---|
| Temporary PostgreSQL scripts | deleted from worktree; no leftover untracked files |
| Disposable containers | `docker rm -f nectarine-r4-pg nectarine-r4-mysql nectarine-r4-mongo`; `docker ps -a --filter name=nectarine-r4-` empty |
| Published test ports | `55433`, `33307`, `27018` no longer listening |
| Temporary env file | removed after runs; no credential values copied into repository, logs, or records |
| Table/collection names | per-run `nectarine_items_<uuid>`; removed with cleanup/container disposal |

## 5. Interpretation and limits

- R4 establishes disposable live integration and consumer-path evidence on the **integrated candidate**
  for PostgreSQL 17, MySQL 8.4, and MongoDB 8.0 at the executor level.
- It is **not** independent reproduction; a second party has not rerun these live checks and recorded
  its own result.
- It does **not** change published `0.8.0`'s release-gate record (D-N33). Published `0.8.0` remains
  **not release-qualified**.
- Live Mia Makes/application behavior and SQL hygiene remain unverified (F-R3-01).
- `test:databases` requires a single `NECTARINE_SMOKE_PASSWORD` for both MySQL and MongoDB; that
  disposable harness detail does not change product behavior.

Evidence logs: `db-smoke-pg-direct.log`, `db-smoke-pg-host.log`, `db-smoke-mysql-mongo.log` in the
external R4 evidence directory. None contains passwords.
