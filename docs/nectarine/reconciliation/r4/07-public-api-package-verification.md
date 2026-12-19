# R4 Deliverable 7 — Public API and Package Verification Report

**Date:** 2026-12-18
**Candidate commit verified:** `0f05bed7a3f04448128d9c30b26aa253bdfc6ed3`
**Method:** inspection of integrated `libraries/nectarine/package.json`, built/committed `dist`
declarations, `package-exports.test.ts`, and consumer manifest diffs. No public API was added or
redefined by R4 itself; this verifies the recovered `0.8.0` surface at the candidate.

---

## 1. Package identity and exports

| Check | Result |
|---|---|
| Package name / version | `@citrusworx/nectarine` `0.8.0` |
| Export subpaths | 9: `.`, `./config`, `./api`, `./compiler`, `./migrate`, `./adapters/mg`, `./adapters/ms`, `./adapters/pg`, `./util` |
| Root export surface | `dist/index.d.ts` content-equal to published `0.8.0` tarball (EOL-only byte difference); adapters remain subpath-only |
| Peer ranges | unchanged: `mongodb ^7.0.0`, `mysql2 ^3.0.0`, `pg ^8.0.0` |
| `package-exports.test.ts` | passed (5/5 tests); included in the full 17/17 file suite |
| Root `package.json` metadata | `files: ["dist"]`; version `0.8.0`; no new dependency |

## 2. Declaration changes vs `master` `0.6.0`

Only four declaration files changed; all changes are additive or non-breaking documentation:

| Declaration file | Change | Classification |
|---|---|---|
| `dist/adapters/mg/mgz.d.ts` | adds `ensureResource(resource)`, `runNamedQuery(resource, method, name, params?)`, re-exports `MongoQueryParams` | Additive |
| `dist/adapters/mg/resources.d.ts` | new module exporting `MongoQueryParams`, `mongoCollectionName`, `mongoIndexes`, `executeMongoQuery` | Additive new file |
| `dist/compiler/sql.d.ts` | `CompileQueryOptions` gains optional `vendor?: "postgres" \| "mysql"` | Additive optional property |
| `dist/migrate/runner.d.ts` | comment updated for MySQL behavior; exported signatures unchanged | Non-breaking documentation |

No published export was removed or renamed.

## 3. Named contract checks

| Check | Result |
|---|---|
| `withTransaction` on PostgreSQL adapter | present with preserved name and pinned-client semantics |
| `transaction` on MongoDB adapter | absent (0 declaration/runtime references); no transaction owner claimed |
| `extendSchema` / `validateData` | 0 matches in `libraries/nectarine/src` and `dist`; absent from package (documentation corrected in R4) |
| `schemaJsonColumns`, `listApiOperations`, `applyMigrations`, `compileMigration` | present as in recovered baseline |
| `test:databases` script | present; live run reported in Deliverable 9 |

## 4. Consumer manifests

- `engines/webengine/package.json` and `packages/kiwipress/package.json` change only
  `@citrusworx/nectarine` from `^0.6.0` to `^0.8.0`.
- No consumer package version changed; no `apps/*` manifest changed.
- `apps/juice` exact `@citrusworx/juiceui@1.0.0` pin remains; F-R3-04 stays open for human owner
  disposition.

## 5. Remaining limitations

- There is still no repository-wide exported-name snapshot/deprecation test; PR-8 remains partial
  (manual/package-exports checks only).
- R4 did not add new exported names or deprecations.
- This verification is executor evidence at the integration candidate, not independent review and not
  release qualification. Published `0.8.0` remains **not release-qualified** (D-N33).
