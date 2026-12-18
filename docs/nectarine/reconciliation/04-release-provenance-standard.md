# CitrusWorx Release Provenance Standard (proposal)

**Status:** proposed. Not adopted, not enforced, no CI changed.
**Scope:** every published CitrusWorx package; Nectarine is the worked example because it is the package
that failed.
**Authority:** this document proposes a standard. Repository files and approved decisions remain the
authority until a human adopts it.

---

## 1. Why a standard is needed

Four failures in this repository share one cause: the relationship between published bytes, committed
source, and release metadata was never enforced.

| Incident | Evidence |
|---|---|
| 0.4.0 was published without the version bump being committed; the manifest had to be restored by hand | `docs/nectarine/release-checklist.md` (release branch): "Publishing 0.4.0 without that commit is why this manifest had to be restored by hand." |
| 0.8.0 was published with a `gitHead` that this repository cannot resolve | [`01-provenance-and-recovery.md`](./01-provenance-and-recovery.md) §3 |
| 0.8.0 capabilities entered git as a WIP snapshot and the release commits changed metadata only | [`02-capability-comparison.md`](./02-capability-comparison.md) §1 |
| 0.2.0–0.8.0 were published with no Git tags, and `master` documentation still cites 0.4.0 | register findings P01, P04 |

The existing checklist already contains the right instincts — "Never publish a version that git does not
record", "Do not publish from a dirty worktree", "Publish is manual: `yarn version-packages`, then
`yarn workspace … npm publish`". Those are instructions, not gates. A standard adds the gates.

---

## 2. The ten requirements

Each requirement is stated as an invariant, then as the check that proves it.

### PR-1 — Identifiable source commit

**Invariant.** The published package names a commit that exists in the public repository history, and
that commit's tree contains the published source.

**Check.** After publish, resolve the registry's `gitHead` locally: `git cat-file -e <gitHead>^{commit}`
must succeed and `git merge-base --is-ancestor <gitHead> origin/master` must succeed. Record the commit
in the release note.

**Current state.** Failed for 0.8.0 (unreachable). The requirement must also state that a history rewrite
after publication permanently breaks this invariant; rewrites therefore require a release-notes exception
entry naming the affected versions.

### PR-2 — Package manifest consistency

**Invariant.** `package.json` `version` equals the changelog's newest entry, equals the declared baseline
in the status document, and equals the version actually published. `files`, `exports`, `dependencies`,
`peerDependencies`, and `peerDependenciesMeta` match the package's real shape.

**Check.** A script compares: manifest `version`; first `##` heading in `CHANGELOG.md`; any version string
in the status document's baseline table; and `npm view <name> version`. Mismatch fails.

**Current state.** Failed: `master` manifest 0.6.0 vs published 0.8.0 vs `README.md` claiming 0.5.0.

### PR-3 — Changelog consistency

**Invariant.** Every published version has a changelog entry; every changelog entry corresponds to a
published version or is explicitly marked as cut-but-unpublished.

**Check.** The 0.8.0 entry already models the disclosure ("The 0.7.0 version was cut but never published").
Make that mandatory form: a cut-but-unpublished version must appear in the changelog with that wording.

### PR-4 — Clean release builds

**Invariant.** The publish artefact is built from a committed tree with no uncommitted changes under the
package directory; `prepack` runs the same build as verification.

**Check.** `git status --porcelain <package-dir>` must be empty before `npm publish`; the build must be
invoked through the same script (`prepack` → `build`) that CI ran.

**Current state.** Partly present as checklist prose ("Do not publish from a dirty worktree"); not gated.

### PR-5 — Distribution artefact verification

**Invariant.** Committed `dist/` equals a fresh build of the committed `src/`, and the packed tarball
contains exactly that `dist/` plus the declared always-included files.

**Check.** In a clean worktree: build, then `git diff --stat -- <package-dir>/dist` must be empty;
then `npm pack --dry-run` and compare the file list against the `files` field.

**Current state.** Not verified for 0.8.0 (action R6). The committed-`dist` decision (register P07) makes
this check load-bearing.

### PR-6 — Published package integrity

**Invariant.** The published tarball's file list and per-file contents equal the locally built artefact;
the registry's integrity hash is recorded with the release.

**Check.** Download the published tarball, extract, compare normalized contents to the local build; record
`dist.integrity` (or the tarball SHA-512) in the release note.

**Current state.** This investigation performed exactly this comparison for 0.8.0 and found 87/87 files
equal. The technique works and should be automated.

### PR-7 — Git tags and release records

**Invariant.** Each published version has an annotated tag `@citrusworx/<pkg>@<version>` pointing at the
release commit, and a release-note record naming commit, version, integrity hash, and gate results.

**Check.** `git tag -l "@citrusworx/<pkg>@<version>"` resolves, and the tag's commit is the `gitHead`.

**Current state.** Failed: only `0.1.0` is tagged. Retroactive tags for 0.2.0–0.8.0 require approval
(Q14) and, for 0.8.0, cannot point at the published `gitHead`.

### PR-8 — Public export compatibility

**Invariant.** No published export is removed or changed without a deprecation window and a recorded
decision; the package's export surface is asserted by a test.

**Check.** `package-exports.test.ts` already enforces the manifest-to-artefact relationship and the
"adapters are not loaded from the root" rule. Extend it to assert every exported name and to fail when a
name disappears between releases; keep a checked-in export surface snapshot.

**Current state.** Strong: `libraries/nectarine/src/package-exports.test.ts` covers manifest, peers,
entrypoints, and root isolation. Missing: exported-name stability.

### PR-9 — Documentation drift detection

**Invariant.** Documentation that states a version, capability, or export is verified against source and
the published manifest; unverifiable claims are removed or marked.

**Check.** A drift test in the style of `libraries/seltzer/src/docs-drift.test.ts`, extended to the status
baseline table, the release-gate baseline, and the register.

**Current state.** Failed twice: `master` release gates cite 0.4.0; `docs/nectarine/nectarine-api.md`
documents `extendSchema()` and `validateData()`, which do not exist.

### PR-10 — Reproducible build evidence

**Invariant.** Two builds of the same commit produce byte-identical published artefacts, and the evidence
is recorded.

**Check.** Build twice in separate clean worktrees; compare `dist` hashes and the packed tarball. Record
the result. This repository has precedent for the technique in the website work (two builds, 2,037 files
byte-identical).

**Current state.** Not performed for Nectarine.

---

## 3. Conformance matrix at Gate 0

| Req | Nectarine today | Gate |
|---|---|---|
| PR-1 source commit | Fail (0.8.0 unreachable) | manual + post-publish check |
| PR-2 manifest consistency | Fail (0.6.0 vs 0.8.0 vs 0.5.0 in README) | automated |
| PR-3 changelog consistency | Partial (0.8.0 discloses 0.7.0) | automated |
| PR-4 clean release builds | Partial (prose only) | automated |
| PR-5 dist equals build | Unknown (R6) | automated |
| PR-6 artefact integrity | Verified once, manually | automated |
| PR-7 tags and records | Fail (only 0.1.0 tagged) | automated |
| PR-8 export compatibility | Partial (manifest + root only) | automated |
| PR-9 docs drift | Fail (0.4.0; `extendSchema`) | automated |
| PR-10 reproducible builds | Not performed | recorded evidence |

---

## 4. Proposed enforcement point

No CI credentials exist for publishing, and the checklist says so explicitly ("There is no Changesets
GitHub Action and no `NPM_TOKEN` in this repo … Do not invent CI credentials"). The standard therefore
splits into two halves:

1. **Pre-publish gate (local, blocking):** a script — proposed name `verify:release-provenance` — that runs
   PR-2 through PR-5 and PR-8 and exits non-zero. It requires no credentials.
2. **Post-publish verification (read-only, non-blocking):** a script that resolves `gitHead`, compares the
   published tarball to the local build, and writes the release record (PR-1, PR-6, PR-7).

Wiring the pre-publish gate into `.github/workflows/nectarine-package.yml` as an additional step is a
change to CI configuration and is **not** made by this proposal.

---

## 5. Incident procedure (publish before commit)

When a release is published and the commit does not follow, or history is rewritten afterwards:

1. Do not rewrite history again to "fix" it. Publish a corrective patch if content must change.
2. Record the affected versions and the reason in the release notes and in the package status document.
3. Verify the published bytes against the best available local tree (PR-6) and record the result.
4. If the source cannot be reconciled, mark the version as provenance-deficient for consumers.

The 0.8.0 case is resolved under step 3: the bytes were verified against the release branch, and the
`gitHead` exception is recorded in `01-provenance-and-recovery.md`.

---

## 6. Adoption

Adopting this standard is a human decision. It does not publish, deploy, or change any package. The
script names and CI wiring above are proposals; the requirements PR-1…PR-10 are the substance and can be
adopted or amended independently of them.

---

## 7. R1 conformance evaluation addendum (2026-12-17)

R1 verified the recovered 0.8.0 baseline against this proposed standard; full evidence and per-requirement
results are in [`r1/10-provenance-conformance.md`](./r1/10-provenance-conformance.md). The standard remains
**proposed** (Q13 open). Notable R1 changes from the Gate 0 matrix: PR-5 is now verified for 0.8.0
(generated `dist` matches published 87/87 after EOL normalization), PR-6 integrity is recorded, and
PR-8 export compatibility was checked additively; no requirement is enforced in CI. PR-1 remains a
permanent exception for 0.8.0, and tags/docs drift/lockfile issues remain open.
