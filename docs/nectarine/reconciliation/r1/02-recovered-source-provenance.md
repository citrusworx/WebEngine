# R1 Deliverable 2 — Recovered Source Provenance

**Date:** 2026-12-17
**Status:** verification record; awaiting independent review.
**Rule:** recovered source is reviewed as recovered source, never presented as new design (D-N27).

---

## 1. What was recovered and from where

The canonical baseline is the Nectarine-relevant content on `chore/release-cut-2026-12-03`, not the
branch wholesale (D-N23). The branch carries unrelated application, Juice, changeset, workflow and
workspace changes, so it was not merged.

Selective recovery from the release branch into isolated branch `nectarine/reconcile-0.8.0`:

| Path group | Files | Purpose |
|---|---|---|
| `libraries/nectarine/src/**` | 46 (12 non-fixture, 34 Blackwater fixtures) | Recovered `0.8.0` source and tests |
| `libraries/nectarine/dist/**` | 16 | Rebuilt committed declarations, JS and source maps |
| `libraries/nectarine/examples/database-smoke.ts` | 1 | Recovered live MySQL/MongoDB smoke harness |
| `libraries/nectarine/{package.json,CHANGELOG.md}` | 2 | Recovered `0.8.0` manifest and changelog |
| `engines/webengine/src/kernel/modules/**` | 3 | Recovered Nectarine host integration and test adjustments |
| `engines/webengine/dist/kernel/modules/**` | 6 | Matching compiled host integration |
| `.github/workflows/nectarine-package.yml` | 1 | Recovered CI service/smoke configuration |
| `docs/nectarine/**`, `docs/webengine/nectarine-kernel-contract.md` | 8 | Recovered capability and contract docs |

Total recovered baseline: **83 files** (see [Deliverable 3](./03-file-integration-inventory.md) for
the file-level list).

---

## 2. Content identity and chronology

| Fact | Evidence |
|---|---|
| Published version | `@citrusworx/nectarine@0.8.0` (registry `dist.integrity` `sha512-+HJbCUtyEROZMUcvvw6JwFN9yfjwIr6rjTHQDa+lNKK6B+ZtouUkLgxk95TibCo81HRgoPxFDeicet3Dae6hKg==`; shasum `d1f01977e96a73cbc2e8f30c5e1b6f89c072ea7c`) |
| Published `gitHead` | `d710fe005defc9c6b93132b80f579ce8ff616c6e` — object absent; permanent exception (D-N29) |
| Release branch committed `dist` vs published tarball | 29 byte-identical, 58 EOL-only; 87/87 content-equal after line-ending normalization; 0 differing, 0 missing, 0 extra |
| Fresh R1 build vs published tarball | Fresh Windows `tsc` build: 87/87 byte-identical to published tarball (independent review reproduced 87/87 byte-identical) (Deliverable 4) |
| How capabilities entered git | `bed3b15e` WIP snapshot introduced source, tests, harness, CI and rebuilt `dist`; release commits `be59d1bb` and `054799d7` changed only `CHANGELOG.md` and `package.json` |
| Why `gitHead` is unreachable | History rewrite commit `24cb2278` ("chore(security): stop tracking local .env files") after publication; source bytes still match the branch |
| Later unrelated commits | `5897f138`, `3d9cfe6b`; excluded from recovery |

No history rewrite, tag creation, or retroactive reconstruction was attempted.

---

## 3. Consumer integration changes (R1 decision D-N32)

To make consumers resolve the workspace `0.8.0` package on the isolated branch, only the dependency
range changed:

| Manifest | Change | Package version |
|---|---|---|
| `engines/webengine/package.json` | `@citrusworx/nectarine`: `^0.6.0` → `^0.8.0` | `webengine` stays `0.3.0` |
| `packages/kiwipress/package.json` | `@citrusworx/nectarine`: `^0.6.0` → `^0.8.0` | `kiwipress` stays `0.5.0` |

Seltzer remains `^0.11.0`. No other dependency ranges, versions, or workspace manifests were changed.
The locked dependency tree was reconciled with tracked workspace manifests and committed in the
2026-12-18 follow-up (B0-9 resolved; see Deliverable 12).

---

## 4. Unrecoverable and explicitly out-of-scope source

| Item | Status |
|---|---|
| Commit `d710fe0` and pre-scrub hashes | Permanently unreachable; recorded exception |
| Removed `.env` contents | Out of scope; must stay unavailable |
| Original `N09`/`N10` wording | Not found in Git objects, tracked files, docs, clones or worktrees; descriptions remain corroborated, not recovered (B0-3) |
| Unpublished `0.7.0` package | Cut in git only, never published; no tarball exists |
| Tags `0.2.0`–`0.8.0` | Absent; no approval to create (B0-6 / Q14) |
| `v1/libraries` `1.0.0` claim | Unpublished/exploratory; not used as baseline (B0-5 / Q11) |
| Release branch unrelated work | Excluded from R1 |

---

## 5. Provenance conclusion

The recovered branch contains the source and built artefact corresponding to published `0.8.0`:
committed `dist` matches published `dist` 87/87 by content after EOL normalization (29 byte-identical,
58 EOL-only), and a fresh Windows build of recovered source reproduces that `dist` 87/87 byte-identically.
The historical `gitHead` remains unreachable and is a permanent exception, reported separately from
artifact equivalence. This establishes recovered-baseline identity; it does **not** retroactively
release-qualify `0.8.0` (D-N33).
