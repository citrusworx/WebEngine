# R1 Deliverable 4 — Reproducible Build Comparison (Action R6)

**Date:** 2026-12-17 (evidence corrected 2026-12-18)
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

Two comparisons must be kept distinct: the **committed** `dist` recovered from the release branch, and
a **fresh build** of the recovered `src` on Windows.

| Check | Result |
|---|---|
| `typecheck` | exit 0 |
| `build` | exit 0; generated 87 `dist` files |
| Committed `libraries/nectarine/dist` vs published tarball | **29 byte-identical, 58 EOL-only**; 0 content differences after LF normalization, 0 source-map/functional differences, 0 missing, 0 extra |
| Fresh Windows `tsc` build vs published tarball | **87/87 byte-identical** (no EOL normalization needed in this environment) |
| Root `README.md`, `LICENSE` | byte-identical (committed) |
| Root `package.json` | EOL-normalized equal only (3633 vs 3508 bytes); version `0.8.0`, `files: ["dist"]` |
| `pack:check` | exit 0; reported 90 packed files (`dist` 87 + `README.md` + `LICENSE` + `package.json`) |
| Source maps | all recovered and matching; no source-map diffs |

The committed `dist` came from the release branch and differs from the published tarball only by line
endings in 58 files. Rebuilding `src` with `tsc` on Windows produces a `dist` whose 87 files are
byte-identical to the published tarball; the 58 committed EOL-only files were not rewritten, so the
recovered snapshot is preserved. The independent reviewer reproduced the fresh build byte-identically.

Diff classification requested for R6:

| Class | Committed `dist` vs tarball | Fresh Windows build vs tarball |
|---|---:|---:|
| Byte-identical | 29 | 87 |
| EOL-only content match | 58 | 0 |
| Source-map mismatch | 0 | 0 |
| Functional mismatch | 0 | 0 |
| Missing file | 0 | 0 |
| Extra file | 0 | 0 |

The apparent diffs seen during Gate 0 archive extraction were CRLF from `git archive` on Windows;
they are line-ending differences, not content differences. No exactness was fabricated: equality is
reported after explicit normalization where relevant, and raw byte identity is reported separately from
content equality.

### 2.1 Git provenance (separate from artifact equivalence)

Artifact equivalence does not establish Git commit provenance. The published `0.8.0` tarball names
`gitHead` `d710fe005defc9c6b93132b80f579ce8ff616c6e`, which is permanently unreachable in this
repository after the post-publication history rewrite (D-N29, B0-2). Recovery cannot repair that
exception; it remains recorded separately from the build comparison above.

---

## 3. Unit and consumer test results in the clean worktree

| Suite | Command | Result |
|---|---|---|
| Nectarine full unit suite | `yarn workspace @citrusworx/nectarine test` | **16/17 files passed, 214/215 tests passed**; 1 failure |
| Failure detail | `src/compiler/no-hardcoded-sql.test.ts` | `ENOENT` scanning `apps/miamakes/back/src/store` — app is untracked in main tree and absent from clean checkout (B0-10). Not waived in R1; fixed in the 2026-12-18 follow-up with a tracked fixture (§6). |
| Targeted export/compiler/migration/PG/MySQL/Mongo unit subset | `yarn workspace @citrusworx/nectarine exec vitest run src/package-exports.test.ts src/compiler/compiler.ops.test.ts src/migrate/runner.test.ts src/adapters/pg/pgz.test.ts src/adapters/ms/placeholders.test.ts src/adapters/mg/mgz.test.ts` | **6 files passed, 113 tests passed** |
| WebEngine typecheck | `yarn workspace @citrusworx/webengine typecheck` | exit 0 |
| WebEngine tests | `yarn workspace @citrusworx/webengine test` | **6 files passed, 60 tests passed** |

The full unit-suite failure is reported as a real clean-checkout failure; it is not counted as passed.

---

## 4. Worktree hygiene

Running `build` in the isolated worktree produced EOL-only differences in tracked `libraries/nectarine/dist`
files and modified `engines/webengine/tsconfig.tsbuildinfo`. These were restored from the index and not
committed. The locked dependency tree was reconciled with tracked workspace manifests and committed in
the 2026-12-18 follow-up (§6, B0-9); build EOL noise remains intentionally uncommitted.

---

## 5. Conclusion

R6 is satisfied for the recovered `0.8.0` baseline: a fresh Windows build reproduces every published
`dist` file byte-for-byte (87/87), and the committed `dist` matches all 87 files by content after line
ending normalization (29 byte-identical, 58 EOL-only), with no functional, source-map, missing or extra
differences. This closes B0-8 but does not advance the published `0.8.0` release gate to `Release
qualified` (D-N33). The unreachable published `gitHead` remains a separate provenance exception.

---

## 6. 2026-12-18 reproducibility follow-up

Commands rerun in the isolated checkout after the follow-up changes:

| Check | Command | Result |
|---|---|---|
| Lockfile immutable install | `yarn install --immutable` | exit 0 (peer warnings only) |
| Fresh-checkout immutable install | `yarn install --immutable` in a new worktree with no `node_modules` | exit 0 (see Deliverable 13) |
| Nectarine `typecheck` | `yarn workspace @citrusworx/nectarine typecheck` | exit 0 |
| Nectarine `build` | `yarn workspace @citrusworx/nectarine build` | exit 0; fresh `dist` 87/87 byte-identical to published tarball; restored to committed EOL state |
| Nectarine full unit suite | `yarn workspace @citrusworx/nectarine test` | **17/17 files, 215/215 tests passed** (MiaMakes absent) |
| `pack:check` | `yarn workspace @citrusworx/nectarine pack:check` | exit 0; 90 packed files |
| WebEngine `typecheck` | `yarn workspace @citrusworx/webengine typecheck` | exit 0 |
| WebEngine tests | `yarn workspace @citrusworx/webengine test` | **6/6 files, 60/60 tests passed** |

The `no-hardcoded-sql` guard now reads the tracked fixture
`libraries/nectarine/src/compiler/__fixtures__/miamakes-store/` instead of the untracked app path, so the
full suite passes without a MiaMakes checkout (B0-10 resolved).
