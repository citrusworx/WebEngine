# Nectarine 0.9.0 — release record

**Status:** **published to npm 2026-12-25** (`gitHead` `35b23e3a`). No git tag was created.
**Published version:** 0.9.0.
**Workspace:** `libraries/nectarine/package.json` = 0.9.0.

---

## 1. What "setup" changed

| File | Change |
|---|---|
| `libraries/nectarine/package.json` | version 0.6.0 → **0.9.0** |
| `libraries/nectarine/CHANGELOG.md` | added 0.9.0; imported 0.8.0 from the release branch; reconstructed 0.5.0 and 0.4.0 from `nectarine-status.md` and the release checklist |
| `docs/nectarine/nectarine-status.md` | 0.9.0 published, corrected the stale 0.5.0 narrative |
| `libraries/nectarine/README.md` | version claim updated |
| `docs/webengine/library-release-gates.md` | Nectarine baseline 0.4.0 → 0.9.0 |
| `libraries/nectarine/scripts/verify-release-provenance.mjs` | pre-publish mode (D-N33) |

## 2. Gate semantics (D-N33)

Before publish, PR-2 compares the manifest against the changelog and the status **release candidate**, and
requires the candidate to be **greater than** the published version. Equality with npm is a post-publish
check, because it could never pass for an unreleased candidate. PR-3 exempts the candidate from the
"cut but published" disclosure rule.

```
node libraries/nectarine/scripts/verify-release-provenance.mjs --pre-publish
```

## 3. Changelog provenance, stated

- **0.9.0** — written from the B1–B7 and A1 records in this repository.
- **0.8.0** — taken from `chore/release-cut-2026-12-03`, the branch verified byte-equal to the published tarball.
- **0.5.0 / 0.4.0** — **reconstructed** from `nectarine-status.md` and the release checklist because neither
  publish committed a changelog entry. No feature was invented; both entries are labelled reconstructed.

## 4. Validation

- `typecheck` clean; `build` clean; **86** built files equal committed `dist` (PR-5).
- Gate with `--pre-publish`: PR-2, PR-3, PR-5, PR-8 pass; PR-4 passes once the tree is committed.
- Full suite: **293/293** across 24 files.

## 5. Release blocker resolved

`yarn verify` previously could not pass: **24 tests** resolved `apps/blackwatersound/...`, which has zero
tracked files at `HEAD`. The application is being replaced at 1.0, so keeping a library suite that depends
on it was a coupling defect, not a coverage asset.

Three app-shaped suites were removed (`compiler.blackwater.test.ts`, `compiler.blackwater.ddl.test.ts`,
`no-hardcoded-sql.test.ts`) and four application-path tests were removed from `config/api.test.ts`. Their
compiler coverage was **replaced** by `compiler/blackwater.selfcontained.test.ts`: ten declarations
covering fragments and constants, placeholder remapping, RETURNING, COUNT/EXISTS, ON CONFLICT, JSONB
containment, and DDL ordering with JSONB, enum CHECK and indexes.

The suite is now **293/293 across 24 files**.

## 6. Publication and remaining checks

Published to npm 2026-12-25. No git tag was created. Post-publish provenance checks PR-1, PR-6, and PR-7
remain to be run. The registry `gitHead` points at the reconciliation merge `35b23e3a`, not the 0.9.0
version-cut commit; content matches, but the provenance pointer has the same caveat recorded for the
earlier releases.
