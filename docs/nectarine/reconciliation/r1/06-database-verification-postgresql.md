# R1 Deliverable 6 — Live Database Verification: PostgreSQL

**Date:** 2026-12-17
**Status:** disposable live verification passed; awaiting independent review.
**Not claimed:** release qualification.

---

## 1. Disposable environment

| Item | Value |
|---|---|
| Container | `nectarine-r1-pg` (`postgres:17-alpine`) |
| Address | `127.0.0.1:55433` → container `5432` |
| Database/user | disposable test database/user configured for this run; credentials supplied only through `NECTARINE_SMOKE_*` environment variables and not recorded here |
| Tables | Uniquely suffixed per run (`nectarine_items_<uuid>`); dropped after each check |
| Cleanup | Temporary verification scripts deleted; container removed after R1 |

The recovered `examples/database-smoke.ts` harness covers MySQL and MongoDB only, not PostgreSQL.
Therefore temporary TypeScript verification scripts were created in the isolated worktree, run with
`tsx`, and removed. No permanent harness file was added in R1.

---

## 2. Direct adapter, migration and compiler verification

Command shape (run in isolated worktree with throwaway env values):

```powershell
yarn workspace @citrusworx/nectarine exec tsx examples/__r1-pg-smoke.ts
```

Verified behavior (exit 0):

| Check | Result |
|---|---|
| `loadNectarineConfig` + `createPgAdapterFromConfig` + `connect` | Passed |
| Schema bootstrap through `applyMigrations` | Created ledger, table, index |
| Transactional migration rollback on simulated ledger-insert failure | Passed: rename temporarily applied, failure caused `ROLLBACK`; columns remained `oldName`/`id`/`payload`, `displayName` absent |
| Retry after failure | Applied migration version once |
| Second run | Reported version in `skipped`, not reapplied |
| Vendor-aware SQL compilation | Passed: same query compiled with MySQL backticks (`SELECT \`displayName\` ...`) and PostgreSQL double quotes (`SELECT "displayName" ...`), preserving `payload->>'tag'` JSON operator |
| Named CRUD through adapter | Insert with JSONB bind, select by JSON path, update, read, delete; final row set empty; passed |
| Cleanup | Unique table dropped after run |

---

## 3. Consumer path (WebEngine kernel + Seltzer HTTP)

Second temporary script ran the recovered consumer integration against PostgreSQL:

```powershell
yarn workspace @citrusworx/nectarine exec tsx examples/__r1-pg-host-smoke.ts
```

Verified behavior (exit 0; output `PostgreSQL kernel lifecycle and Seltzer HTTP named CRUD passed`):

1. Loaded config and applied schema bootstrap through PostgreSQL adapter.
2. Executed `runKernelLifecycle(folder)`; `healthSummary.allOk` asserted true.
3. Started Seltzer HTTP with `startSeltzerFromKernel(host, { port: 0 })`.
4. Live HTTP operations all returned HTTP 200 with expected JSON:
   - `POST /items` with JSON payload → `{ ok: true, rowCount: 1 }`
   - `PATCH /items/web` → `{ ok: true, rowCount: 1 }`
   - `GET /items/web` returned renamed row
   - `DELETE /items/web` → `{ ok: true, rowCount: 1 }`
5. Closed HTTP server and shut down kernel lifecycle modules; dropped unique table.

---

## 4. Interpretation

PostgreSQL is **Integration verified** and **Consumer verified** for recovered `0.8.0` capabilities on a
disposable live server (PostgreSQL 17). It is **not Release qualified**: no new release gate was approved,
and the published `0.8.0` record remains historically open (D-N33). The temporary verification scripts
were not retained; adding a durable PostgreSQL live harness is a future scope decision.
