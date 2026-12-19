# R4 Deliverable 8 — WebEngine Consumer Verification Report

**Date:** 2026-12-18
**Candidate commit verified:** `0f05bed7a3f04448128d9c30b26aa253bdfc6ed3`
**Scope:** WebEngine consumer contract against the integrated Nectarine `0.8.0` workspace package.
**Result:** WebEngine typecheck and tests passed; no consumer package version changed.

---

## 1. Commands and results

| Check | Command | Exit | Result |
|---|---|---|---|
| WebEngine typecheck | `yarn workspace @citrusworx/webengine typecheck` | 0 | passed |
| WebEngine tests | `yarn workspace @citrusworx/webengine test` | 0 | **6/6 test files, 60/60 tests passed** |

Per-file test visibility from the log:

- `src/WebEngine.test.ts` — 2 tests
- `src/kernel/kernel.test.ts` — 7 tests
- `src/kernel/modules/generate-routes.recipe.test.ts` — 5 tests
- `src/kernel/modules/nectarine-module.test.ts` — 10 tests
- `src/kernel/modules/nectarine-routes.test.ts` — 26 tests
- `src/kernel/modules/seltzer-http.test.ts` — 10 tests

## 2. Consumer manifest check

| Manifest | Integration change | Version change |
|---|---|---|
| `engines/webengine/package.json` | `@citrusworx/nectarine`: `^0.6.0` → `^0.8.0` | none |
| `packages/kiwipress/package.json` | `@citrusworx/nectarine`: `^0.6.0` → `^0.8.0` | none |

No other manifest changed in the integration diff. `apps/juice` was not modified and keeps its exact
`@citrusworx/juiceui@1.0.0` pin (F-R3-04 open).

## 3. Live consumer path

The R4 live database runs also exercised the WebEngine kernel lifecycle (`runKernelLifecycle`,
`healthSummary.allOk`) and Seltzer HTTP named CRUD through `startSeltzerFromKernel` for PostgreSQL 17,
MySQL 8.4, and MongoDB 8.0. Both the recovered MySQL/MongoDB harness and the temporary PostgreSQL host
script asserted kernel health and live HTTP responses. See
[09-live-database-verification.md](./09-live-database-verification.md).

## 4. Scope distinction (required)

- **Consumer contract verification:** WebEngine package typecheck/tests plus kernel/Seltzer HTTP path
  against the integrated workspace package are covered by the evidence above.
- **Application conformance:** whether live application source (for example Mia Makes) embeds SQL or
  follows the named-query boundary is **not** verified by these checks. F-R3-01 remains open as an
  application-ownership/engineering-assurance finding; the Nectarine SQL guard scans only tracked
  fixtures.
- **Independent reproduction:** none. R4 results are executor reruns at the candidate commit, not a
  second-party reproduction.
- **Release qualification:** **none**. WebEngine consumer checks do not release-qualify published
  `0.8.0` (D-N33).

Evidence logs: `webengine-test.log` and the live smoke logs in the R4 evidence directory (not
committed; no secret values).
