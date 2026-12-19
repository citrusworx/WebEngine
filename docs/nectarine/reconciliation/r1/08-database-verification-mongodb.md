# R1 Deliverable 8 — Live Database Verification: MongoDB

**Date:** 2026-12-17
**Status:** disposable live verification passed (recovered smoke harness); awaiting independent review.
**Not claimed:** transaction support or release qualification.

---

## 1. Disposable environment

| Item | Value |
|---|---|
| Container | `nectarine-r1-mongo` (`mongo:8.0`) |
| Address | `127.0.0.1:27018` → container `27017` |
| Credentials | Disposable test values supplied through `NECTARINE_SMOKE_*` environment variables; not recorded here |
| Collections | Uniquely suffixed `nectarine_items_<uuid>`; cleaned up by run |
| Harness | Recovered `libraries/nectarine/examples/database-smoke.ts` via package script `test:databases` |

Command shape:

```powershell
$env:NECTARINE_SMOKE_HOST = "127.0.0.1"
$env:NECTARINE_SMOKE_MONGO_PORT = "27018"
$env:NECTARINE_SMOKE_DATABASE = "<disposable-db>"
$env:NECTARINE_SMOKE_USER = "<disposable-user>"
$env:NECTARINE_SMOKE_PASSWORD = "<disposable-password>"
yarn workspace @citrusworx/nectarine test:databases
```

Result: exit 0; output included `MongoDB collection, indexes, and named CRUD passed`.

---

## 2. What the MongoDB smoke verifies

Recovered harness behavior, executed against live MongoDB 8.0:

| Check | Result / detail |
|---|---|
| Config load and adapter connect | `loadNectarineConfig` + `createMongoAdapterFromConfig`; passed |
| Resource setup (`ensureResource`) | Creates collection and declared `id` unique index; second call is idempotent (duplicate namespace handled); passed |
| Unique index enforcement | Duplicate `id` insert rejected with code `11000`; passed |
| Named create | `runNamedQuery(resource, "create", "add", { id, displayName })` inserts document |
| Named update | `runNamedQuery(resource, "update", "rename", ...)` updates document |
| Named read | `runNamedQuery(resource, "read", "byId", ...)` returns updated document |
| Named delete | `runNamedQuery(resource, "delete", "byId", ...)` removes document; subsequent lookup returns `null` |
| Consumer path | Kernel lifecycle (`healthSummary.allOk`) + Seltzer HTTP: `POST /items`, `PATCH /items/web`, `GET /items/web`, `DELETE /items/web`, all HTTP 200 with expected JSON; lifecycle shut down |
| Transaction boundary | `transaction()` is absent on `Mngz`; Mongo named queries run independently of transactions; no multi-document atomicity is claimed |
| Cleanup | Unique collection removed with test database/container cleanup |

---

## 3. Interpretation

MongoDB is **Integration verified** and **Consumer verified** for recovered `0.8.0` capabilities
(collection/index setup, named CRUD, consumer HTTP path) on a disposable live server (MongoDB 8.0).
MongoDB remains **Unsupported** for SQL migrations and transaction ownership. Published `0.8.0` is not
retroactively release-qualified (D-N33).
