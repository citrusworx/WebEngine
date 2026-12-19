# R3 Deliverable 2 — Complete Reconciliation Branch Inventory

**Date:** 2026-12-18
**Branch:** `nectarine/reconcile-0.8.0` at `486da09b`; base `master` `dd8c12de`.
**Intended canonical integration target:** `master` (`dd8c12de` at review time).
**Range reviewed:** `dd8c12de..486da09b` (both commits: `030c18b3` recovery, `486da09b` remediation).

---

## 1. Scope totals

| Metric | Value |
|---|---|
| Files changed vs `master` | **114** (48 modified, 66 added; 0 deleted, 0 renamed) |
| Line stat | 6,842 insertions, 9,173 deletions (dominated by the stale-lockfile removal) |
| Commits | 2 (`030c18b3`, `486da09b`) |
| Branch divergence from `master` | none in commit graph: the branch is a direct descendant of `dd8c12de` |

## 2. Inventory by area

| Area | Count | Contents |
|---|---:|---|
| Nectarine recovered source (non-test) | 6 | `src/adapters/mg/mgz.ts`, `src/adapters/mg/resources.ts` (new), `src/adapters/ms/placeholders.ts`, `src/compiler/normalize.ts`, `src/compiler/sql.ts`, `src/migrate/runner.ts` |
| Nectarine tests | 6 | `mgz.test.ts`, `placeholders.test.ts`, `compiler.blackwater.test.ts`, `compiler.blackwater.ddl.test.ts`, `no-hardcoded-sql.test.ts`, `config/api.test.ts` |
| Nectarine fixtures | 41 | 34 Blackwater schema/SQL fixtures + 7 `miamakes-store` snapshot fixtures added in `486da09b` |
| Nectarine generated distribution | 16 | 13 modified + 3 added files under `dist/adapters/mg`, `dist/adapters/ms`, `dist/compiler`, `dist/migrate` |
| Nectarine examples | 1 | `examples/database-smoke.ts` (live MySQL/Mongo harness) |
| Nectarine package config | 2 | `package.json` (0.6.0 → 0.8.0, adds `test:databases`), `CHANGELOG.md` (0.8.0, 0.7.0 disclosure) |
| Engine host integration | 10 | 3 `engines/webengine/src/kernel/modules/*` + 6 compiled counterparts + `engines/webengine/package.json` |
| Documentation | 29 | `docs/nectarine/**` 26 (7 recovered/corrected + 6 Gate 0 records + 13 R1 records), `docs/webengine/nectarine-kernel-contract.md` 1, `docs/engineering/**` 2 (HANDOFF, decision register) |
| CI | 1 | `.github/workflows/nectarine-package.yml` (MySQL 8.4 / MongoDB 8.0 services + smoke) |
| Consumer manifest | 1 | `packages/kiwipress/package.json` (`@citrusworx/nectarine` ^0.6.0 → ^0.8.0 only) |
| Workspace lockfile | 1 | `yarn.lock` (reconciled with tracked workspace manifests; R3 B0-9) |

## 3. Recovered Nectarine source and behavior surface

| File | Change | Purpose |
|---|---|---|
| `src/adapters/mg/mgz.ts` | M | Mongo resource setup and named-query entry points |
| `src/adapters/mg/resources.ts` | A | Collection/index setup and named-query execution |
| `src/adapters/ms/placeholders.ts` | M | Backtick-aware JSON operator rewriting |
| `src/compiler/normalize.ts` | M | MySQL `onDuplicateKeyUpdate` normalization |
| `src/compiler/sql.ts` | M | Vendor-aware quoting; MySQL upserts |
| `src/migrate/runner.ts` | M | MySQL executes directly (DDL implicit-commits); PostgreSQL keeps transactional path |

No new capability was introduced in R1/R3 beyond the recovered published `0.8.0` behavior. Managed
transactions, strict validation, seeds, diagnostics, runtime, and `notStarted` outcomes remain proposed.

## 4. Test infrastructure

- Blackwater corpus: `src/compiler/__fixtures__/blackwater/` — `init.sql` plus 3 YAML files
  (`*API.yml`, `*Queries.yml`, `*Schema.yml`) for 11 resources (34 files).
- Mia Makes snapshot: `src/compiler/__fixtures__/miamakes-store/` — 7 tracked non-test `.ts` files
  mirrored from `apps/miamakes/back/src/store` for the `no-hardcoded-sql` guard (B0-10 remediation).
- Suite result on the branch (independently rerun at `486da09b`): **17 files / 215 tests passed** with
  Mia Makes absent.

## 5. Workspace and dependency changes

- `yarn.lock`: stale snapshot replaced with a lock generated from tracked manifests. 7 missing
  workspace entries added; 9 stale workspace dirs removed (drewwinkles, kiwipress apps, five mia makes
  apps, old `tooling/Sugar` casing). 792 distinct dead npm resolutions removed.
- Material additions: `@citrusworx/juiceui@npm:1.0.0` and transitive `@citrusworx/sigjs@npm:1.1.2`,
  explained by the tracked `apps/juice` exact pin. Flagged as F-R3-04; no app manifest changed.
- Consumer ranges: `engines/webengine/package.json` and `packages/kiwipress/package.json` change only
  `@citrusworx/nectarine` from `^0.6.0` to `^0.8.0`. Versions stay `0.3.0` and `0.5.0`.

## 6. Documentation and records

- Recovered/corrected: `docs/nectarine/{README, nectarine-status, nectarine-mysql, nectarine-mongodb,
  production, release-checklist, database-course/lab/README}.md`, `docs/webengine/nectarine-kernel-contract.md`.
- Gate 0 records: `docs/nectarine/reconciliation/{01..05,README}.md`.
- R1 records: `docs/nectarine/reconciliation/r1/01..13`.
- R3 records: `docs/nectarine/reconciliation/r3/01..11` (this gate).
- Decision register: `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` (D-N31 proposed,
  D-N32/D-N33 approved direction, Q9–Q14 open).
- Handoff: `docs/engineering/HANDOFF.md` (Gate 0, R1, remediation, R3 appendices).

## 7. Unrelated or non-library content

- No application, Juice UI, or unrelated release-branch changes were recovered.
- Process records (HANDOFF, reconciliation records, decision register) are intentional but are not
  published package content.
- The Mia Makes snapshot fixture is consumer-specific test data, not library source; it is excluded
  from the build and the published package. It is the subject of F-R3-01.
- `yarn.lock` cleanup is repository-wide even though it is required for reproducibility; it is part of
  the integration scope, not a Nectarine runtime change.

## 8. What the branch does not contain

- No B1 implementation, no managed transactions, no new query grammar, no strict-validation behavior,
  no schema constraints, no runtime code, no Corner Slice changes, no version bump, no tag, no publish,
  no merge into `master`.
- No change to `docs/webengine/library-release-gates.md` (B0-7 remains open).
- No `v1/libraries` content (1.0.0 cut remains unmerged and exploratory).