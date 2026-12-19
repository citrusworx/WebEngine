# R4 Deliverable 5 — Nectarine Test Report

**Date:** 2026-12-18
**Candidate commit verified:** `0f05bed7a3f04448128d9c30b26aa253bdfc6ed3`
**Worktree:** isolated `nectarine-integration-candidate-0.8.0` worktree
**Result:** all executed Nectarine checks passed; none skipped. No app-level conformance claim is made
(F-R3-01 remains open).

---

## 1. Commands and results

| Check | Command | Exit | Result |
|---|---|---|---|
| Typecheck | `yarn workspace @citrusworx/nectarine typecheck` | 0 | passed |
| Full unit suite | `yarn workspace @citrusworx/nectarine test` | 0 | **17/17 test files, 215/215 tests passed** |
| SQL guard standalone | `yarn workspace @citrusworx/nectarine exec vitest run src/compiler/no-hardcoded-sql.test.ts` | 0 | 1/1 test passed with Mia Makes absent from worktree |
| Negative control | temporary `libraries/nectarine/src/compiler/__fixtures__/miamakes-store/__negative-control.ts` containing `"SELECT * FROM users"`, then the same guard command | 1 (expected) | guard failed on the prohibited SQL literal, confirming the guard is not vacuous; temporary file deleted afterward |
| Package exports | `yarn workspace @citrusworx/nectarine exec vitest run src/package-exports.test.ts` | 0 | 5/5 tests passed |
| Pack check | `yarn workspace @citrusworx/nectarine pack:check` | 0 | 90 packed files (also reported in Deliverable 6) |

## 2. SQL guard negative-control detail

- A temporary file was added only under the tracked fixture directory scanned by
  `no-hardcoded-sql.test.ts`.
- The test suite exited **1** and reported the injected `"SELECT * FROM users"` literal in that file,
  demonstrating the guard detects prohibited SQL in its fixture inputs.
- The temporary file was removed immediately; `git status --porcelain` showed no leftover untracked
  file.
- The guard scans the tracked Mia Makes fixture snapshot, not a live `apps/miamakes` tree. This closes
  the clean-checkout reproducibility issue (B0-10) but **does not** close live application conformance
  coverage (F-R3-01, open).

## 3. Test counts and expectations

- Expected from `r3/10`: 17 files / 215 tests. Actual: **17/17 files, 215/215 tests**.
- No test was waived, skipped, or filtered in the full suite.
- The recovered `test:databases` script was run separately for live MySQL/MongoDB checks; PostgreSQL
  live checks used temporary scripts. See [09-live-database-verification.md](./09-live-database-verification.md).

## 4. Evidence classification

| Claim | Classification |
|---|---|
| Unit suite, typecheck, pack check, SQL guard and negative control at candidate | **R4 executor rerun** |
| Live database checks | R4 executor rerun; see Deliverable 9; still not independent reproduction |
| Live application conformance (no SQL in Mia Makes app source) | **Not verified; F-R3-01 open** |
| Release qualification | **None** — passing tests do not qualify published `0.8.0` |

Evidence logs are retained outside the repository under
`C:\Users\Stink\AppData\Local\Temp\opencode\nectarine-r4-evidence\` (`nectarine-test.log`,
`sql-guard.log`, `sql-guard-negative.log`, `package-exports.log`, `pack-check.log`). No credentials or
secrets are in those logs.
