# Gate 0 — Repository Reconciliation and Source Recovery

**Status:** investigation complete; awaiting human approval.
**Scope:** read-only Git and registry inspection. No history rewrite, reset, force-push, publish, or
core implementation. The 74 pre-existing working-tree changes were not touched.
**Date:** 2026-12-17.
**Author role:** `webengine-architect` (planning and documentation only).

This record answers one question: **which source produced the package published as
`@citrusworx/nectarine@0.8.0`, and is it recoverable?**

The answer is yes. It is recoverable from this repository, on a release branch that was never
merged into `master`.

---

## 1. Repository state at investigation time

| Item | Value |
|---|---|
| `HEAD` | `dd8c12de` — `feat(citrusworx): markdown journal`, 2026-12-16 23:27:52 -0600 |
| Branch | `master` |
| Working tree | 74 changed entries (pre-existing, preserved, untouched) |
| Remote | `origin` = `https://github.com/citrusworx/WebEngine.git` |
| Nectarine manifest on `master` | `0.6.0` |
| Nectarine `dist` on `master` | 84 files |
| `docs/nectarine/*` on `master` | no reconciliation directory before this record |

### Branches present (local and remote)

`master`, `chore/release-cut-2026-12-03`, `chore/grapevine-live-snapshot`,
`chore/seltzer-release-prep`, `codex/verified-change-pilot`, `codex/juice-sheet-accessibility`,
`codex/kiwipress-package-ci`, `feat/grapevine-create-only-guards`, `feat/miamakes-rebuild`,
`sugar-upgrades`, `v1/libraries`. All except `v1/libraries` and the two `codex/*` branches also
exist on `origin`.

`v1/libraries` records `libraries/nectarine/package.json` as **`1.0.0`**. It is an unmerged,
unpublished claim and is unresolved by this investigation (see §6, blocker B0-5).

### Worktrees and other local clones

`git worktree list` reports six worktrees, including `G:/citrusworx-grapevine-live` and three under
`%LOCALAPPDATA%/../.local/share/opencode/worktree/`. Two are marked `prunable`. No worktree is
checked out on the release branch, so no working copy was disturbed by this investigation.

### Documentation tracking

`docs/` is only partially tracked: 326 files are in Git, but `docs/ai/`, `docs/engineering/CURRENT-STATE.md`,
`KNOWN-ISSUES.md`, `RELEASE-GATES.md`, `ROADMAP.md`, and `docs/engineering/decisions/` are untracked (not
ignored - simply never added). `docs/nectarine/` is tracked (62 files). This matters for the provenance
standard: a release record that lives only on one disk is not a record. The Gate 0 documents in
`docs/nectarine/reconciliation/` are likewise untracked until a commit is authorized.

### Tags

Only `@citrusworx/nectarine@0.1.0` exists. There are **no tags for 0.2.0 through 0.8.0**, although
all six were published to npm. Tag coverage is a confirmed release-provenance gap.

---

## 2. Published version timeline (registry, verified)

| Version | Published (UTC) | In git |
|---|---|---|
| 0.0.2 | 2026-05-16T15:01:39Z | not tagged |
| 0.1.0 | 2026-05-16T21:53:12Z | tag `@citrusworx/nectarine@0.1.0` |
| 0.2.0 | 2026-09-14T18:21:06Z | not tagged |
| 0.3.0 | 2026-09-15T00:45:35Z | not tagged |
| 0.4.0 | 2026-09-15T04:11:54Z | not tagged |
| 0.5.0 | 2026-10-04T16:50:14Z | not tagged |
| 0.6.0 | 2026-11-04T00:48:47Z | not tagged; `master` manifest |
| **0.8.0** | **2026-12-03T23:38:06Z** | not tagged; source on `chore/release-cut-2026-12-03` |

`0.7.0` was **cut in git but never published**. `npm view` reports eight versions; `0.7.0` is not
among them. The release branch changelog states this explicitly:

> Published as **0.8.0**. The 0.7.0 version was cut but never published; 0.8.0 is the registry version.

Source: `chore/release-cut-2026-12-03:libraries/nectarine/CHANGELOG.md`.

---

## 3. The `gitHead` discrepancy

The published `0.8.0` packument records `gitHead: d710fe005defc9c6b93132b80f579ce8ff616c6e`.
That object **does not exist** in this repository (`git cat-file -t` → "could not get object info").

This is not evidence of lost source. The release branch contains the complete source and a committed
`dist` that is **content-identical to the published tarball**.

### Evidence of identity

All 87 files in the published tarball were compared, after line-ending normalization, against
`chore/release-cut-2026-12-03:libraries/nectarine/dist`:

```
files=87  realDiffs=0
```

(`git archive` on this Windows checkout applies CRLF to text files; 58 files differed only by line
endings. Normalized comparison is exact for all 87.)

### Reconstructed chronology (inference, high confidence)

| Time (CST) | Event | Evidence |
|---|---|---|
| 2026-12-03 16:08 | `be59d1bb` cuts nectarine 0.7.0 among other packages | commit subject |
| 2026-12-03 17:38 | 0.8.0 published to npm | registry `time` (23:38:06Z) |
| 2026-12-03 17:45 | `054799d7` "reconcile published versions and cut corrective patches" records 0.8.0 | commit subject, changelog |
| 2026-12-03 19:36 | `24cb2278` "chore(security): stop tracking local .env files" rewrites history | commit subject |
| 2026-12-05 | `5897f138`, `3d9cfe6b` add unrelated work on the branch | branch log |

The .env scrub rewrote commit hashes after publication, which is why the published `gitHead` is
unreachable. The alternative explanation — that the publish came from a different clone — is weaker,
because the tarball's bytes match this branch's committed `dist` exactly.

**Consequence:** the missing `gitHead` is a permanent historical fact, not a recoverable defect.
It must be recorded as an exception rather than "fixed". Future releases must satisfy the standard in
`04-release-provenance-standard.md` so this cannot recur.

---

## 4. Source recovery inventory

Classification is deliberate and must not be blurred in later work.

| Class | Meaning |
|---|---|
| **Verified published behaviour** | The published bytes are available and inspected |
| **Recoverable distribution artifact** | `dist` only; no source |
| **Reconstructed source** | Source rebuilt from artefacts or evidence; **not original** |
| **Missing implementation evidence** | No source and no artefact |
| **Required reimplementation** | Source is lost and must be written again |

| Capability | Source | Class |
|---|---|---|
| `adapters/mg/resources.ts` (Mongo named CRUD, collection/index setup) | `chore/release-cut-2026-12-03` | **Recovered source**, verified against published `dist` |
| `Mngz.ensureResource` / `Mngz.runNamedQuery` | same branch, `src/adapters/mg/mgz.ts` | **Recovered source** |
| `CompileQueryOptions.vendor` + vendor-aware identifier quoting | same branch, `src/compiler/sql.ts` | **Recovered source** |
| MySQL `onDuplicateKeyUpdate` (named upserts) | same branch, `src/compiler/{normalize,sql}.ts` | **Recovered source** |
| MySQL backtick identifier handling in JSONB rewriting | same branch, `src/adapters/ms/placeholders.ts` | **Recovered source** |
| MySQL migration path (ops executed directly, no no-op transaction) | same branch, `src/migrate/runner.ts` | **Recovered source** |
| Live database smoke harness | same branch, `examples/database-smoke.ts` (217 lines) | **Recovered source** |
| CI live services (MySQL 8.4, MongoDB 8.0) + smoke step | same branch, `.github/workflows/nectarine-package.yml` (+36 lines) | **Recovered source** |
| Capability docs for MySQL/MongoDB | same branch, `docs/nectarine/nectarine-{mysql,mongodb}.md` | **Recovered source** |
| Status and release-gate records at 0.8.0 | same branch, `docs/nectarine/nectarine-status.md`, `docs/webengine/library-release-gates.md` | **Recovered source** |
| The capability evolution audit `N09`, `N10` | none in this repository | **Missing implementation evidence** (see §6, B0-3) |

No file in this table was reconstructed from inference. Each was read from a Git object.

---

## 5. Unrecoverable inventory

| Item | Status | Consequence |
|---|---|---|
| Commit `d710fe0` and any pre-scrub hashes | Unrecoverable by design (history rewritten) | Historical exception; no action beyond recording |
| Any `.env` content removed by `24cb2278` | Out of scope and must stay unavailable | None; do not attempt recovery |
| Nectarine tags 0.2.0–0.8.0 | Absent; may be recreated against known commits | Needs approval (tags are writes) |
| Original `N09`/`N10` wording | Not in any git object or tracked file | Must come from the audit document itself |
| Published `0.7.0` artefacts | Never published | None — 0.7.0 is not a public version |
| Rebuild equality `src → dist` for 0.8.0 | **Not verified** — no build was run | Remaining action R6 (below) |

---

## 6. Canonical baseline recommendation

**Recommendation:** treat `chore/release-cut-2026-12-03` as the authoritative Nectarine source for
the published 0.8.0 baseline, and treat `master` as behind it for `libraries/nectarine` only.

Supporting facts:

1. `master` contains 0.6.0 source with 84 `dist` files and no live-database harness.
2. The release branch contains 0.8.0 source with 87 `dist` files whose contents equal the published tarball.
3. The release branch is published to `origin`, so it is not a local-only artefact.
4. The branch additionally carries unrelated work (`5897f138`, `3d9cfe6b`, juice protocols, app-workspace
   tracking changes). It is therefore **not** a drop-in replacement for `master`.

**Therefore the baseline is content, not a branch.** The nine Nectarine-relevant commits and file sets
listed in §4 should be brought forward deliberately, reviewed, and recorded — not by merging the branch
wholesale. The merge mechanism is a human decision (Q9); this investigation does not perform it.

### Remaining action R6 — rebuild equality (not performed)

To prove `src → dist` reproducibility for 0.8.0, in a scratch worktree created from the release branch:

```
yarn install --immutable
yarn workspace @citrusworx/nectarine build
git diff --stat -- libraries/nectarine/dist
```

Expected: no content diff. This was not run during Gate 0 because it requires a dependency install and
writes build output, which exceeds "investigation only" and would add noise to the preserved working tree.

---

## 7. Reproduction commands

All read-only:

```
git worktree list
git branch -a
git tag -l
git log chore/release-cut-2026-12-03 --format="%h %ad %s" --date=iso -12
git show "chore/release-cut-2026-12-03:libraries/nectarine/CHANGELOG.md"
git diff --stat master chore/release-cut-2026-12-03 -- libraries/nectarine
git archive -o <tmp>/branch.tar chore/release-cut-2026-12-03 libraries/nectarine
```

Registry evidence: `https://registry.npmjs.org/@citrusworx/nectarine` and
`https://registry.npmjs.org/@citrusworx/nectarine/-/nectarine-0.8.0.tgz`.

Local evidence artefacts used in this investigation:
`%LOCALAPPDATA%/Temp/opencode/nectarine-0.8.0` (tarball extraction) and
`%LOCALAPPDATA%/Temp/opencode/nect-arch` (`git archive` extraction).

---

## 8. Blockers raised by this report

| ID | Blocker | Owner |
|---|---|---|
| B0-1 | Release-branch content must be brought to `master` by a reviewed, approved mechanism without disturbing 74 working-tree entries | Human |
| B0-2 | `gitHead` of 0.8.0 is permanently unreachable; record as exception | Recorded here |
| B0-3 | `N09`/`N10` original text unavailable in git | Human (audit document) |
| B0-4 | Published 0.8.0 shipped with **open** live MySQL and MongoDB gates | Human / later gate |
| B0-5 | `v1/libraries` asserts nectarine `1.0.0`; disposition unknown | Human |
| B0-6 | No tags for 0.2.0–0.8.0 | Human (approval to tag) |
| B0-7 | `docs/webengine/library-release-gates.md` on `master` still cites published **0.4.0** | This program |

