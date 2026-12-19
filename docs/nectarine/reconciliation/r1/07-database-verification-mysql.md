# R1 Deliverable 7 — Live Database Verification: MySQL

**Date:** 2026-12-17
**Status:** disposable live verification passed (recovered smoke harness); awaiting independent review.
**Not claimed:** transactional DDL rollback or release qualification.

---

## 1. Disposable environment

| Item | Value |
|---|---|
| Container | `nectarine-r1-mysql` (`mysql:8.4`) |
| Address | `127.0.0.1:33307` → container `3306` |
| Credentials | Disposable test values supplied through `NECTARINE_SMOKE_*` environment variables; not recorded here |
| Tables/collections | Uniquely suffixed `nectarine_items_<uuid>`; cleaned up by run |
| Harness | Recovered `libraries/nectarine/examples/database-smoke.ts` via package script `test:databases` |

Command shape:

```powershell
$env:NECTARINE_SMOKE_HOST = "127.0.0.1"
$env:NECTARINE_SMOKE_MYSQL_PORT = "33307"
$env:NECTARINE_SMOKE_MONGO_PORT = "27018"
$env:NECTARINE_SMOKE_DATABASE = "<disposable-db>"
$env:NECTARINE_SMOKE_USER = "<disposable-user>"
$env:NECTARINE_SMOKE_PASSWORD = "<disposable-password>"
yarn workspace @citrusworx/nectarine test:databases
```

Result: exit 0; output included:

```text
MySQL migrations and named CRUD passed
MongoDB collection, indexes, and named CRUD passed
```

---

## 2. What the MySQL smoke verifies

Recovered harness behavior, executed against live MySQL 8.4:

| Check | Result / detail |
|---|---|
| Config load and adapter connect | `loadNectarineConfig` + `createMysqlAdapterFromConfig`; passed |
| Schema bootstrap and migrations | `applyMigrations` creates ledger/table; recovered runner executes MySQL operations directly without misleading `START TRANSACTION`/`COMMIT` |
| Ledger failure/retry/skip | Simulated failure before ledger insert rejects; subsequent run applies version; third run reports it skipped |
| Migration transactional limit | MySQL DDL implicit-commits; runner does not claim transactional DDL rollback. Retry relies on operation guards. This limit is recorded, not hidden. |
| MySQL named upsert (`onDuplicateKeyUpdate`) | Insert `one/Original/tag old`, then upsert `one/Updated/tag new`; old tag lookup empty; new tag lookup returns `Updated` |
| JSON path query and backtick identifiers | `payload->>'tag'` query with vendor-aware compilation works live; query bind values and backtick rewrite behave correctly |
| Named update and delete | Rename updates row; delete removes it; follow-up lookup empty |
| Consumer path | Kernel lifecycle (`healthSummary.allOk`) + Seltzer HTTP: `POST /items` upsert, `PATCH /items/web`, `GET /items/tag/live`, `DELETE /items/web`, all HTTP 200 with expected JSON; lifecycle shut down |
| Cleanup | Unique table removed after run |

---

## 3. Interpretation

MySQL is **Integration verified** and **Consumer verified** for recovered `0.8.0` capabilities on a
disposable live server (MySQL 8.4). This clears the practical gap noted in Gate 0 for the recovered
source, but does not retroactively release-qualify published `0.8.0` (D-N33). MySQL remains subject to
its documented non-transactional DDL behavior; migration atomicity must not be overclaimed.
