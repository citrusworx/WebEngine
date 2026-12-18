# R1 Deliverable 4 — Reproducible Build Comparison (Action R6)

**Date:** 2026-12-17
**Status:** verification complete; resolves B0-8 / action R6. Awaiting independent review.
**Not claimed:** release qualification or cross-platform byte identity.

---

## 1. Environment and method

| Item | Value |
|---|---|
| OS / shell | Windows, PowerShell |
| Node | `v24.11.1` |
| Yarn | `4.13.0` |
| Git | `2.56.0` |
| Worktree | isolated `nectarine/reconcile-0.8.0` based on `dd8c12de` |
| Comparison target | Extracted published `@citrusworx/nectarine@0.8.0` tarball (`nectarine-0.8.0.tgz`) |
| Normalization | Line-ending normalization only where noted; no content rewriting |

Commands run in the isolated worktree:

```powershell
yarn workspace @citrusworx/nectarine typecheck
yarn workspace @citrusworx/nectarine build
yarn workspace @citrusworx/nectarine pack:check
yarn workspace @citrusworx/nectarine test
yarn workspace @citrusworx/webengine typecheck
yarn workspace @citrusworx/webengine test
```

---

## 2. Build result and published tarball comparison

| Check | Result |
|---|---|
| `typecheck` | exit 0 |
| `build` | exit 0; generated 87 `dist` files |
| Generated `dist` vs published tarball, content-normalized | **87 exact, 0 EOL-only in `dist`, 0 differing, 0 missing, 0 extra** |
| Root `README.md`, `LICENSE` | exact match |
| Root `package.json` | EOL-normalized equal only (3633 vs 3508 bytes); version `0.8.0`, `files: ["dist"]` |
| `pack:check` | reported 90 packed files (`dist` 87 + `README.md` + `LICENSE` + `package.json`) |
| Source maps | all recovered and matching; no source-map diffs |

Diff classification requested for R6:

| Class | Count |
|---|---:|
| Exact content match | 87 |
| EOL-only mismatch in published package | 0 in `dist` (root `package.json` is EOL-normalized equal) |
| Source-map mismatch | 0 |
| Functional mismatch | 0 |
| Missing file | 0 |
| Extra file | 0 |

The apparent diffs seen during Gate 0 archive extraction were CRLF from `git archive` on Windows;
they are line-ending differences, not content differences. No exactness was fabricated: equality is
reported after explicit normalization and the raw difference category is recorded.

---

## 3. Unit and consumer test results in the clean worktree

| Suite | Command | Result |
|---|---|---|
| Nectarine full unit suite | `yarn workspace @citrusworx/nectarine test` | **16/17 files passed, 214/215 tests passed**; 1 failure |
| Failure detail | `src/compiler/no-hardcoded-sql.test.ts` | `ENOENT` scanning `apps/miamakes/back/src/store` — app is untracked in main tree and absent from clean checkout (B0-10). Not waived or edited. |
| Targeted export/compiler/migration/PG/MySQL/Mongo unit subset | `yarn workspace @citrusworx/nectarine exec vitest run src/package-exports.test.ts src/compiler/compiler.ops.test.ts src/migrate/runner.test.ts src/adapters/pg/pgz.test.ts src/adapters/ms/placeholders.test.ts src/adapters/mg/mgz.test.ts` | **6 files passed, 113 tests passed** |
| WebEngine typecheck | `yarn workspace @citrusworx/webengine typecheck` | exit 0 |
| WebEngine tests | `yarn workspace @citrusworx/webengine test` | **6 files passed, 60 tests passed** |

The full unit-suite failure is reported as a real clean-checkout failure; it is not counted as passed.

---

## 4. Worktree hygiene

Running `build` in the isolated worktree produced EOL-only differences in tracked `libraries/nectarine/dist`
files and modified `engines/webengine/tsconfig.tsbuildinfo`. These were restored from the index and not
committed. Lockfile churn from installing dependencies is separately recorded as B0-9 and not committed.

---

## 5. Conclusion

R6 is satisfied for the recovered `0.8.0` baseline: a fresh build reproduces every published `dist`
file content-for-content (87/87) after line-ending normalization, with no functional, source-map,
missing or extra differences. This closes B0-8 but does not advance the published `0.8.0` release gate
to `Release qualified` (D-N33).
