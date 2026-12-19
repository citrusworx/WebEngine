# R4 Deliverable 2 — Full Integration Inventory

**Date:** 2026-12-18
**Candidate commit:** `0f05bed7a3f04448128d9c30b26aa253bdfc6ed3`
**Base:** `dd8c12de93970e9bb27838a94e8a81a137d44931`
**Command:** `git diff --name-status dd8c12de 0f05bed7`
**Totals:** **125 files — 48 modified (M), 77 added (A), 0 deleted (D)**

The subsequent R4 documentation-correction and records commits are listed in
[11-documentation-correction-inventory.md](./11-documentation-correction-inventory.md) and are not
part of this 125-file integration diff.

---

## 1. Summary by area

| Area | Files | Notes |
|---|---:|---|
| `libraries/nectarine` | 72 | Recovered `0.8.0` source, tests, tracked fixtures, compiled `dist` (16 files), package manifest/changelog, `examples/database-smoke.ts` |
| `engines/webengine` | 10 | Nectarine kernel module/routes source + built dist + test + manifest range `^0.8.0` |
| `docs` | 40 | Status/guide updates, Nectarine reconciliation R1/R3 records, decision register, `HANDOFF.md` (pre-R4) |
| `packages/kiwipress/package.json` | 1 | Nectarine range `^0.6.0` → `^0.8.0` only |
| `yarn.lock` | 1 | Reconciled workspace dependency lockfile from `486da09b` |
| `.github/workflows/nectarine-package.yml` | 1 | Nectarine package workflow content recovered |

No `apps/*` manifest or source file was changed. No file was deleted.

## 2. Complete file list

| Status | Path |
|---|---|
| M | `.github/workflows/nectarine-package.yml` |
| M | `docs/engineering/HANDOFF.md` |
| A | `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` |
| M | `docs/nectarine/README.md` |
| M | `docs/nectarine/database-course/lab/README.md` |
| M | `docs/nectarine/nectarine-mongodb.md` |
| M | `docs/nectarine/nectarine-mysql.md` |
| M | `docs/nectarine/nectarine-status.md` |
| M | `docs/nectarine/production.md` |
| A | `docs/nectarine/reconciliation/01-provenance-and-recovery.md` |
| A | `docs/nectarine/reconciliation/02-capability-comparison.md` |
| A | `docs/nectarine/reconciliation/03-capability-register.md` |
| A | `docs/nectarine/reconciliation/04-release-provenance-standard.md` |
| A | `docs/nectarine/reconciliation/05-architecture-contracts.md` |
| A | `docs/nectarine/reconciliation/README.md` |
| A | `docs/nectarine/reconciliation/r1/01-worktree-branch-inventory.md` |
| A | `docs/nectarine/reconciliation/r1/02-recovered-source-provenance.md` |
| A | `docs/nectarine/reconciliation/r1/03-file-integration-inventory.md` |
| A | `docs/nectarine/reconciliation/r1/04-reproducible-build-comparison.md` |
| A | `docs/nectarine/reconciliation/r1/05-published-api-compatibility.md` |
| A | `docs/nectarine/reconciliation/r1/06-database-verification-postgresql.md` |
| A | `docs/nectarine/reconciliation/r1/07-database-verification-mysql.md` |
| A | `docs/nectarine/reconciliation/r1/08-database-verification-mongodb.md` |
| A | `docs/nectarine/reconciliation/r1/09-vendor-capability-matrix.md` |
| A | `docs/nectarine/reconciliation/r1/10-provenance-conformance.md` |
| A | `docs/nectarine/reconciliation/r1/11-architecture-capability-register-updates.md` |
| A | `docs/nectarine/reconciliation/r1/12-remaining-blockers.md` |
| A | `docs/nectarine/reconciliation/r1/13-independent-reviewer-handoff.md` |
| A | `docs/nectarine/reconciliation/r3/01-updated-blocker-register.md` |
| A | `docs/nectarine/reconciliation/r3/02-complete-branch-inventory.md` |
| A | `docs/nectarine/reconciliation/r3/03-canonical-integration-strategy.md` |
| A | `docs/nectarine/reconciliation/r3/04-conflict-and-compatibility-assessment.md` |
| A | `docs/nectarine/reconciliation/r3/05-consumer-conformance-finding.md` |
| A | `docs/nectarine/reconciliation/r3/06-documentation-correction-plan.md` |
| A | `docs/nectarine/reconciliation/r3/07-d-n31-decision-review.md` |
| A | `docs/nectarine/reconciliation/r3/08-q9-q14-decision-review.md` |
| A | `docs/nectarine/reconciliation/r3/09-vendor-qualification-matrix.md` |
| A | `docs/nectarine/reconciliation/r3/10-canonical-integration-acceptance-checklist.md` |
| A | `docs/nectarine/reconciliation/r3/11-recommended-r4-execution-prompt.md` |
| M | `docs/nectarine/release-checklist.md` |
| M | `docs/webengine/nectarine-kernel-contract.md` |
| M | `engines/webengine/dist/kernel/modules/nectarine-module.d.ts` |
| M | `engines/webengine/dist/kernel/modules/nectarine-module.js` |
| M | `engines/webengine/dist/kernel/modules/nectarine-module.js.map` |
| M | `engines/webengine/dist/kernel/modules/nectarine-routes.d.ts` |
| M | `engines/webengine/dist/kernel/modules/nectarine-routes.js` |
| M | `engines/webengine/dist/kernel/modules/nectarine-routes.js.map` |
| M | `engines/webengine/package.json` |
| M | `engines/webengine/src/kernel/modules/nectarine-module.ts` |
| M | `engines/webengine/src/kernel/modules/nectarine-routes.ts` |
| M | `engines/webengine/src/kernel/modules/seltzer-http.test.ts` |
| M | `libraries/nectarine/CHANGELOG.md` |
| M | `libraries/nectarine/dist/adapters/mg/mgz.d.ts` |
| M | `libraries/nectarine/dist/adapters/mg/mgz.js` |
| M | `libraries/nectarine/dist/adapters/mg/mgz.js.map` |
| A | `libraries/nectarine/dist/adapters/mg/resources.d.ts` |
| A | `libraries/nectarine/dist/adapters/mg/resources.js` |
| A | `libraries/nectarine/dist/adapters/mg/resources.js.map` |
| M | `libraries/nectarine/dist/adapters/ms/placeholders.js` |
| M | `libraries/nectarine/dist/adapters/ms/placeholders.js.map` |
| M | `libraries/nectarine/dist/compiler/normalize.js` |
| M | `libraries/nectarine/dist/compiler/normalize.js.map` |
| M | `libraries/nectarine/dist/compiler/sql.d.ts` |
| M | `libraries/nectarine/dist/compiler/sql.js` |
| M | `libraries/nectarine/dist/compiler/sql.js.map` |
| M | `libraries/nectarine/dist/migrate/runner.d.ts` |
| M | `libraries/nectarine/dist/migrate/runner.js` |
| M | `libraries/nectarine/dist/migrate/runner.js.map` |
| A | `libraries/nectarine/examples/database-smoke.ts` |
| M | `libraries/nectarine/package.json` |
| M | `libraries/nectarine/src/adapters/mg/mgz.test.ts` |
| M | `libraries/nectarine/src/adapters/mg/mgz.ts` |
| A | `libraries/nectarine/src/adapters/mg/resources.ts` |
| M | `libraries/nectarine/src/adapters/ms/placeholders.test.ts` |
| M | `libraries/nectarine/src/adapters/ms/placeholders.ts` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/init.sql` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/booking/bookingAPI.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/booking/bookingQueries.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/booking/bookingSchema.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/client/clientAPI.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/client/clientQueries.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/client/clientSchema.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/coach/coachAPI.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/coach/coachQueries.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/coach/coachSchema.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/course/courseAPI.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/course/courseQueries.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/course/courseSchema.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/enrollment/enrollmentAPI.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/enrollment/enrollmentQueries.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/enrollment/enrollmentSchema.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/lesson/lessonAPI.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/lesson/lessonQueries.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/lesson/lessonSchema.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/mix_review/mixReviewAPI.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/mix_review/mixReviewQueries.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/mix_review/mixReviewSchema.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/order/orderAPI.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/order/orderQueries.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/order/orderSchema.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/product/productAPI.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/product/productQueries.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/product/productSchema.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/session/sessionAPI.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/session/sessionQueries.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/session/sessionSchema.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/waitlist/waitlistAPI.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/waitlist/waitlistQueries.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/blackwater/schemas/waitlist/waitlistSchema.yml` |
| A | `libraries/nectarine/src/compiler/__fixtures__/miamakes-store/errors.ts` |
| A | `libraries/nectarine/src/compiler/__fixtures__/miamakes-store/index.ts` |
| A | `libraries/nectarine/src/compiler/__fixtures__/miamakes-store/memory.ts` |
| A | `libraries/nectarine/src/compiler/__fixtures__/miamakes-store/named-ddl.ts` |
| A | `libraries/nectarine/src/compiler/__fixtures__/miamakes-store/named-queries.ts` |
| A | `libraries/nectarine/src/compiler/__fixtures__/miamakes-store/postgres.ts` |
| A | `libraries/nectarine/src/compiler/__fixtures__/miamakes-store/types.ts` |
| M | `libraries/nectarine/src/compiler/compiler.blackwater.ddl.test.ts` |
| M | `libraries/nectarine/src/compiler/compiler.blackwater.test.ts` |
| M | `libraries/nectarine/src/compiler/no-hardcoded-sql.test.ts` |
| M | `libraries/nectarine/src/compiler/normalize.ts` |
| M | `libraries/nectarine/src/compiler/sql.ts` |
| M | `libraries/nectarine/src/config/api.test.ts` |
| M | `libraries/nectarine/src/migrate/runner.ts` |
| M | `packages/kiwipress/package.json` |
| M | `yarn.lock` |
