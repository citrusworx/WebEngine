# R4 Deliverable 6 — Distribution Reproducibility Report

**Date:** 2026-12-18
**Candidate commit verified:** `0f05bed7a3f04448128d9c30b26aa253bdfc6ed3`
**Environment:** Windows; Node `v24.11.1`; Yarn `4.13.0`
**Comparison target:** extracted published `@citrusworx/nectarine@0.8.0` tarball
(`.../nectarine-0.8.0/package/dist`, 87 files)
**Result:** fresh Windows build reproduces all 87 published `dist` files byte-for-byte; committed
`dist` remains content-equal after line-ending normalization only.

---

## 1. Commands

```powershell
yarn workspace @citrusworx/nectarine build
yarn workspace @citrusworx/nectarine pack:check
```

| Check | Exit | Result |
|---|---|---|
| `build` | 0 | generated fresh `dist` (87 files) |
| `pack:check` | 0 | `@citrusworx/nectarine@0.8.0`, **90 files** (87 `dist` + `README.md` + `LICENSE` + `package.json`) |
| Build-tool artifact hygiene | — | `libraries/nectarine/dist` restored to committed state with `git restore libraries/nectarine/dist`; generated `engines/webengine` artifacts/`tsconfig.tsbuildinfo` noise restored. Final worktree had no build-artifact changes |

## 2. Three-way comparison

The committed `dist` is the recovered release-branch snapshot. The fresh build is the candidate
`src` compiled on Windows in the isolated worktree.

| Class | Committed `dist` vs published tarball | Fresh build vs published tarball | Committed `dist` vs fresh build |
|---|---:|---:|---:|
| Files (each side) | 87 / 87 | 87 / 87 | 87 / 87 |
| Byte-identical | 29 | **87** | 29 |
| EOL-only content match | 58 | 0 | 58 |
| Functional difference | 0 | 0 | 0 |
| Source-map difference | 0 | 0 | 0 |
| Missing in candidate | 0 | 0 | 0 |
| Additional in candidate | 0 | 0 | 0 |

The 58 committed files differ from the published tarball only by CRLF/LF line endings. No source
content, source map, missing file, or extra file differs. No normalization was applied to the fresh
build result; all 87 files matched raw bytes on Windows.

## 3. Restoration and cleanliness

After the comparison, the generated `dist` was restored to the committed snapshot. The restored
worktree showed only intended documentation changes (and later the R4 records). Build and test noise
from `engines/webengine` was likewise restored and not committed.

## 4. Artifact provenance distinction

- Artifact byte/content equivalence **does not** establish Git commit provenance. Published `0.8.0`
  records `gitHead` `d710fe005defc9c6b93132b80f579ce8ff616c6e`, permanently unreachable after the
  post-publication history rewrite (D-N29, B0-2). See
  [12-release-provenance-evidence.md](./12-release-provenance-evidence.md).
- This is R4 executor verification of the integrated candidate; it is not independent reproduction
  and does not release-qualify published `0.8.0` (D-N33).

Evidence: `dist-comparison.json`, `pack-check.log`, and `compare-dist.cjs` in the R4 execution
evidence directory (not committed; no secrets).
