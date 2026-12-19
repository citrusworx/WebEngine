# R1 Deliverable 10 — Provenance Standard Conformance Evaluation

**Date:** 2026-12-17
**Status:** evaluation of proposed standard (still **proposed**; adoption is Q13). Awaiting independent review.
**Baseline evaluated:** recovered `0.8.0` content on `nectarine/reconcile-0.8.0` plus published `0.8.0`
evidence and repository state. No history rewrite, no tags, no CI changes.

---

## 1. Requirement-by-requirement evaluation

| Req | Requirement (from [`04-release-provenance-standard.md`](../04-release-provenance-standard.md)) | R1 result | Status |
|---|---|---|---|
| PR-1 | Published package names an existing resolveable source commit containing published source | Published `0.8.0` `gitHead` `d710fe0` is unreachable after history rewrite; recovered source and published `dist` do match 87/87. Permanent exception D-N29. | **Fail — permanent exception** |
| PR-2 | Manifest `version` agrees with changelog, status baseline and published version; package metadata matches shape | Recovered `package.json` and `CHANGELOG.md` are `0.8.0`; consumer manifests link workspace `0.8.0`; however `libraries/nectarine/README.md` still says published/workspace `0.5.0` and `master` manifest/status docs lag. | **Fail (docs/README drift remains)** |
| PR-3 | Every published version has a changelog entry; cut-but-unpublished versions are disclosed | `0.8.0` entry exists and explicitly discloses that `0.7.0` was cut but never published. No automation enforces it. | **Pass for 0.8.0 (manual)** |
| PR-4 | Publish artefact is built from a clean committed tree; prepack uses same build as verification | Recovered tree builds cleanly in an isolated worktree; however original `0.8.0` capabilities entered as WIP snapshot `bed3b15e`, release commits changed metadata only, and no gate prevented publish from a dirty/partial process. | **Fail (process); Partial (tree builds cleanly)** |
| PR-5 | Committed `dist` equals fresh build of committed `src`; packed tarball equals that content | Committed `dist` vs published tarball: 29 byte-identical, 58 EOL-only, 87/87 content-equal after normalization. Fresh Windows build: **87/87 byte-identical**. 0 functional/source-map/missing/extra diffs; `pack:check` reports 90 packed files. | **Pass (R1 evidence; committed dist EOL-normalized, fresh build byte-identical)** |
| PR-6 | Published tarball contents and integrity match local build; integrity recorded | Published integrity recorded: `sha512-+HJbCUtyEROZMUcvvw6JwFN9yfjwIr6rjTHQDa+lNKK6B+ZtouUkLgxk95TibCo81HRgoPxFDeicet3Dae6hKg==`; shasum `d1f01977e96a73cbc2e8f30c5e1b6f89c072ea7c`; fresh Windows build matches 87/87 byte-identical; committed dist content-equal after EOL normalization. Not automated. | **Pass (manual evidence)** |
| PR-7 | Each published version has annotated tag + release record naming commit, version, integrity and gates | Only `@citrusworx/nectarine@0.1.0` tag exists; no tags for `0.2.0`–`0.8.0`; no tag authorized in R1. R1 records exist as untracked/branch docs; no release-note record with tag. | **Fail** |
| PR-8 | No published export removed/changed without deprecation and decision; export surface asserted by test | Root `index.d.ts` identical; nine export subpaths unchanged; peer ranges unchanged; 4 declaration files changed additively/non-breaking; `package-exports.test.ts` passes in targeted run. Missing: checked-in exported-name snapshot/deprecation assertion. | **Partial (verified manually/partially automated)** |
| PR-9 | Documentation stating version/capability/export is verified against source/manifest | Failures remain: `docs/nectarine/nectarine-api.md` documents nonexistent `extendSchema()`/`validateData()`; `libraries/nectarine/README.md` says `0.5.0`; `master` `docs/webengine/library-release-gates.md` cites `0.4.0`; no drift test. Recovered release-branch status page sets baseline `0.8.0`. | **Fail** |
| PR-10 | Two builds of same commit produce byte-identical published artefacts; evidence recorded | Fresh Windows build matches previously published build **87/87 byte-identical**; committed `dist` is content-equal after EOL normalization (29 byte-identical, 58 EOL-only). Cross-platform raw byte identity is not established and no automated two-build check exists. | **Partial (byte-identical on Windows; not automated/cross-platform)** |

---

## 2. Findings that changed since Gate 0

- **R6 / PR-5 closed for recovered baseline:** Gate 0 listed PR-5 as unknown/unverified; R1 fresh build
  and comparison now supply the evidence.
- **PR-6 integrity recorded:** registry `dist.integrity`/shasum captured above.
- **PR-1 remains a permanent exception:** source recovery cannot repair the published `gitHead`.
- **PR-7/PR-9 remain failing:** no tags were created; documentation drift was not silently fixed in R1.
- **PR-4/PR-8/PR-10 remain partial:** R1 is verification, not an approved release gate or CI enforcement.
- **Additional repository issue (B0-9, resolved 2026-12-18):** committed `yarn.lock` was stale relative to
  tracked workspaces; reconciled and committed with fresh-checkout `yarn install --immutable` passing.
- **Additional test issue (B0-10, resolved 2026-12-18):** clean-checkout unit suite had one failure due
  untracked local app; the guard now scans a tracked fixture and the full suite passes (17/17 files,
  215/215 tests).

---

## 3. Standard adoption status

The ten requirements remain a **proposal** (`04-release-provenance-standard.md`, Q13 open). No CI
workflow, pre-publish script, release script, tag, or publish action was added or changed in R1. The
evidence above is an honest conformance snapshot for independent review, not evidence that the standard
is enforced.
