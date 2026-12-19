# R4 Deliverable 4 — Immutable Install Evidence

**Date:** 2026-12-18
**Candidate commit verified:** `0f05bed7a3f04448128d9c30b26aa253bdfc6ed3` (merge of
`nectarine/reconcile-0.8.0` into `dd8c12de`)
**Worktree:** `C:\Users\Stink\AppData\Local\Temp\opencode\worktrees\nectarine-integration-r4`

---

## 1. Preconditions

- The isolated worktree was freshly created from `dd8c12de` and had **no `node_modules`** before the
  install step.
- The existing main tree `G:\CitrusWorx` was not used for installation, build, or tests.
- The candidate branch had already merged the reconciled lockfile from `486da09b`.

## 2. Command and result

```powershell
yarn install --immutable
```

| Item | Result |
|---|---|
| Exit code | **0** |
| Lockfile SHA-256 before | `0B0A147F7185B2B469D23318B4B0DD2C3DD4631D72AE85B7228461DB9F984223` |
| Lockfile SHA-256 after | `0B0A147F7185B2B469D23318B4B0DD2C3DD4631D72AE85B7228461DB9F984223` |
| Lockfile modified | **No** |
| Post-install `git status` | clean before temporary verification edits |
| Warnings | peer-dependency warnings only (`YN0002`, `YN0086`); no error or `YN0028` lockfile mismatch |
| Duration | about 12 seconds (Fetch 0.6 s, Link 11.0 s) |

Install log tail recorded `Done with warnings in 11s 950ms`. No package script modified tracked files.

## 3. Toolchain

| Tool | Version |
|---|---|
| Node | `v24.11.1` |
| Yarn | `4.13.0` |
| Git | `2.56.0` |
| Docker | `29.10.2` (live database verification only) |

## 4. Hygiene

- No `node_modules` or install artifact was committed; the worktree remains clean apart from the
  intended documentation/record commits.
- Temporary PostgreSQL verification scripts were deleted before final status; disposable database
  environment values were held outside the repository and removed after the live runs.
- Evidence log is retained outside the repository at
  `C:\Users\Stink\AppData\Local\Temp\opencode\nectarine-r4-evidence\yarn-install.log` and contains no
  credentials.

## 5. Scope note

This is **R4 executor evidence** at the candidate commit. It is not an independent reproduction and
does not release-qualify published `0.8.0`. The accepted R1/R3 immutable-install evidence remains the
earlier reviewed baseline.
