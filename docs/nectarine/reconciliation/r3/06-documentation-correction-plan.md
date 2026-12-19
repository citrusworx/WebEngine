# R3 Deliverable 6 — Documentation Correction Plan

**Date:** 2026-12-18
**Scope:** identify inaccurate Nectarine version/capability claims and bound their correction. No doc is
edited in the main tree in this gate; corrections are planned for the integration branch.

---

## 1. Version concepts (keep separate)

| Concept | Current value / status | Source |
|---|---|---|
| Published package version | **0.8.0** (npm `latest`) | registry; `libraries/nectarine/package.json` |
| Recovered source baseline | **0.8.0** on `nectarine/reconcile-0.8.0` | `486da09b` |
| Specification version | **unversioned proposed contracts** (D-N31 etc.); no 1.0 spec | `05-architecture-contracts.md` |
| Documentation version | **mixed** — status page 0.8.0; README 0.5.0; API doc includes nonexistent APIs; release gates 0.4.0 | see §2 |
| Target release version | **undecided** (Q10: 0.8.1 provenance-only vs 0.9.0) | decision register |
| Release qualification status | **not qualified** for published 0.8.0 (D-N33) | vendor matrix, `r1/09` |

## 2. Findings and bounded corrections

| File | Current claim | Problem | Planned correction | Priority |
|---|---|---|---|---|
| `libraries/nectarine/README.md` | "npm **0.5.0** is published… workspace manifest is **0.5.0**" | Stale by three releases | Set published and workspace to **0.8.0**; maturity "hostable alpha"; link `docs/nectarine/nectarine-status.md` | High |
| `docs/nectarine/nectarine-api.md` | Documents `extendSchema()` and `validateData()` | APIs do not exist in source or `dist` (verified by grep) | Remove the sections or mark them clearly **not implemented / not exported**; do not imply future API as current | High |
| `docs/webengine/library-release-gates.md` (master) | Nectarine baseline "published **0.4.0**", "hostable alpha", open CI box; cites `no-hardcoded-sql.test.ts` as Nectarine evidence | Stale baseline; mixes application evidence into library gate | Correct baseline to **0.8.0**; record open live gates and post-release evidence; move app-SQL evidence to application-conformance language (F-R3-01). Do **not** mark release-qualified | High |
| `docs/nectarine/nectarine-status.md` (branch) | 0.8.0 baseline; "live MySQL and MongoDB gates still open" | Accurate baseline; gate wording must stay aligned after R1 evidence | Keep 0.8.0; state that R1 live evidence is post-release and does not retroactively qualify 0.8.0 | Medium |
| `docs/nectarine/release-checklist.md`, `production.md` (branch) | 0.8.0 published and workspace | Accurate | Verify after integration; no version bump | Low |
| `docs/nectarine/README.md` (branch) | 0.8.0; hostable alpha | Accurate | Keep; ensure it does not imply 1.0 | Low |
| `v1/libraries` docs (unmerged) | Claim workspace **1.0.0** "API freeze" (cut, not published) | Not a published version and not this baseline | If referenced anywhere, label as **abandoned/exploratory unmerged line**; do not claim 1.0.0 achieved. Disposition is Q11 | Medium |
| `docs/nectarine/nectarine-status.md` version history | No 0.7.0 entry except disclosure; 0.8.0 present | Correct | Keep; ensure 0.7.0 "cut, never published" disclosure remains | Low |
| `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` | D-N31 proposed; Q9–Q14 open | Correct, but readers may treat recommendations as decisions | Keep statuses; add R3 note that Q9–Q14 remain undecided | Medium |

## 3. Explicit non-claims

- Nectarine has **not** achieved version `1.0.0`. `v1/libraries` is a cut-only exploratory line.
- Published `0.8.0` is **not** retroactively release-qualified by R1 live evidence.
- The proposed contracts (managed transactions, `notStarted`, strict validation, seeds, diagnostics,
  runtime) are **not** implemented.
- `extendSchema()` and `validateData()` are **not** part of the package.
- No tag exists for `0.2.0`–`0.8.0`; `0.8.0`'s `gitHead` is permanently unreachable.

## 4. Execution plan (bounded)

1. Correct `libraries/nectarine/README.md` and `docs/nectarine/nectarine-api.md` on the integration
   branch (or a small docs-only commit after integration).
2. Correct `docs/webengine/library-release-gates.md` separately, because it is a `master` file with
   unrelated content; do not bundle it with Nectarine source (B0-7).
3. Re-run a documentation-accuracy check (grep for `0.4.0`, `0.5.0`, `1.0.0`, `extendSchema`,
   `validateData`) and record remaining intentional historical references.
4. Do not bump any version, create tags, or change release qualification as part of the correction.
5. Keep historical sections historical; do not rewrite them as current claims.

## 5. Acceptance for the correction

- A reader can distinguish published `0.8.0`, recovered `0.8.0`, unversioned proposed contracts,
  target release TBD, and release qualification = none.
- No current-facing doc claims `1.0.0`, a nonexistent API, or release qualification.
- Historical/version-history text is labeled as historical.