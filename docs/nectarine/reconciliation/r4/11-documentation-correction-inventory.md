# R4 Deliverable 11 — Documentation Correction Inventory

**Date:** 2026-12-18
**Scope:** bounded corrections from `r3/06-documentation-correction-plan.md` applied on the isolated
integration candidate branch. No version bump, tag, release-qualification change, or main-tree edit.
**Result:** current-facing Nectarine docs no longer claim stale `0.5.0`/`0.4.0` as current, do not
present `extendSchema()`/`validateData()` as exported APIs, and distinguish published `0.8.0`,
recovered `0.8.0`, unversioned proposed contracts, target release TBD, and release qualification
**none**.

---

## 1. Corrected files

| File | Before | After |
|---|---|---|
| `libraries/nectarine/README.md` | npm/workspace **0.5.0**; onConflict "in git and npm 0.5.0 tarball" | npm/workspace **0.8.0** (recovered 0.8.0 source baseline), hostable alpha, **not release-qualified** |
| `docs/nectarine/nectarine-api.md` | documented nonexistent `extendSchema()` and `validateData()` as callable APIs | section retitled **Not implemented: extendSchema() and validateData()**; states neither is exported in `src` or published `dist`; points to versioned migrations / Seltzer `.required` validation |
| `docs/webengine/library-release-gates.md` | Nectarine baseline **0.4.0**; cited `no-hardcoded-sql.test.ts` as library evidence with no app-conformance boundary; no live gate rows for MySQL/Mongo | Nectarine baseline **0.8.0**; release qualification not claimed; live MySQL/Mongo gates explicitly remain open in published history and R1/R4 disposable verification is post-release evidence; app-SQL conformance is application-owned (F-R3-01) |
| `docs/nectarine/nectarine-status.md` | "live MySQL and MongoDB gates still open" without explicit post-release distinction; 0.4.0/0.5.0 features stated as current | 0.8.0 baseline retained; adds release qualification **none**; live verification described as post-release and not retroactively qualifying 0.8.0; version-origin statements now say "shipped in 0.4.0/0.5.0 and remain in 0.8.0" |
| `docs/nectarine/nectarine-getting-started.md` | npm/workspace **0.4.0**; "next publish 0.5.0" | npm/workspace **0.8.0** (recovered baseline), hostable alpha, **not release-qualified** |
| `docs/nectarine/README.md` | 0.8.0 baseline but no release-qualification line | adds release qualification **none** and target release undecided |
| `docs/nectarine/nectarine-roadmap.md` | header said npm/workspace **0.4.0** (current claim) | header says 0.8.0 and qualification none; essay labeled historical/superseded status |
| `docs/nectarine/database-course/README.md` | "Workspace manifest and npm are both **0.4.0**" as current | labels 0.4.0 as the historical authored baseline; current npm/workspace **0.8.0** (not release-qualified) |
| `docs/nectarine/database-course/source-map.md` | "manifest and npm are both **0.4.0**" as current | labels 0.4.0 historical (merge `d25673e`); current npm/workspace **0.8.0**, not release-qualified |

`docs/webengine/library-release-gates.md` is committed separately from Nectarine source/integration
content (B0-7 separation guidance). The remaining eight files are Nectarine docs corrections.

## 2. Accuracy grep result

Pattern: `0\.4\.0|0\.5\.0|1\.0\.0|extendSchema|validateData` over current-facing Nectarine docs
(`libraries/nectarine/README.md`, `docs/nectarine/{README,nectarine-status,nectarine-api,nectarine-getting-started,nectarine-mysql,nectarine-mongodb,production,release-checklist,nectarine-roadmap,nectarine-query-dsl,no-hardcoded-sql}.md`,
`docs/webengine/library-release-gates.md`, `docs/webengine/nectarine-kernel-contract.md`,
`docs/nectarine/database-course/{README,source-map}.md`).

Remaining matches are intentional historical/origin references only:

| Location | Classification |
|---|---|
| `docs/nectarine/nectarine-status.md` lines 35–36, 42, 44, 125 | Version-origin notes: features shipped in 0.4.0/0.5.0 and remain in 0.8.0 |
| `docs/nectarine/nectarine-status.md` lines 147–153, 178–179 | Version history and roadmap history for 0.4.0/0.5.0; historical, not current claims |
| `docs/nectarine/nectarine-api.md` line 544 | Explicit **Not implemented** heading for `extendSchema()`/`validateData()`; required to warn readers |
| `docs/nectarine/release-checklist.md` line 7 | Historical incident: publishing 0.4.0 without a git record |
| `docs/nectarine/database-course/{README,source-map}.md` | Course authored against historical 0.4.0; explicitly labeled; current 0.8.0 stated |
| `docs/webengine/library-release-gates.md` `1.0.0`/`0.4.0` outside the Nectarine section | Juice/Sig.js release records; unrelated to Nectarine version |
| `docs/webengine/nectarine-kernel-contract.md` line 140 | Feature-origin history ("in 0.4.0", "in 0.7.0/0.8.0") |
| `docs/nectarine/miamakes-gap-audit.md` | Historical audit pinned to `origin/master` `21a5773f` and npm 0.5.0; untouched historical snapshot |
| `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` | Q11 open decision references `v1/libraries` Nectarine 1.0.0 as exploratory, not achieved |
| `docs/nectarine/reconciliation/r1/**`, `r3/**` | Historical verification records quoting then-current versions |

`extendSchema` / `validateData` matches in `libraries/nectarine/src` and `libraries/nectarine/dist`:
**0**. No src or dist change was made for documentation correction.

## 3. Non-claims preserved

- Nectarine has **not** achieved `1.0.0`; `v1/libraries` is treated as an unmerged exploratory line
  (Q11/B0-5 open).
- Published `0.8.0` is **not** release-qualified; R1/R4 live evidence is post-release and does not
  retroactively qualify it (D-N33).
- Proposed contracts (managed transactions, `notStarted`, strict validation, seeds, diagnostics,
  runtime) remain **proposed** and unimplemented; D-N31 remains proposed.
- No tag exists for Nectarine `0.2.0`–`0.8.0`; `0.8.0` `gitHead` remains a permanent recorded
  exception (D-N29/B0-2).
- No version bump, publish, deploy, or main-tree doc edit occurred.
