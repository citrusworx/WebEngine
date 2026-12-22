# Nectarine 0.9.0 — release candidate setup

**Status:** candidate prepared; **not published, not tagged, not pushed**.
**Published baseline:** npm 0.8.0 (2026-12-03).
**Candidate:** workspace `libraries/nectarine/package.json` = 0.9.0.

---

## 1. What "setup" changed

| File | Change |
|---|---|
| `libraries/nectarine/package.json` | version 0.6.0 → **0.9.0** |
| `libraries/nectarine/CHANGELOG.md` | added 0.9.0; imported 0.8.0 from the release branch; reconstructed 0.5.0 and 0.4.0 from `nectarine-status.md` and the release checklist |
| `docs/nectarine/nectarine-status.md` | published 0.8.0, candidate 0.9.0, corrected the stale 0.5.0 narrative |
| `libraries/nectarine/README.md` | version claim updated |
| `docs/webengine/library-release-gates.md` | Nectarine baseline 0.4.0 → 0.8.0 (candidate 0.9.0) |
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
- Full suite: **286 pass / 24 fail** — see the blocker below.

## 5. Release blocker that must be resolved before publishing

`yarn workspace @citrusworx/nectarine verify` runs `test`, and **24 tests cannot pass in this checkout**:
the Blackwater suites resolve `apps/blackwatersound/...`, which has **zero tracked files at `HEAD`**. They
passed nowhere in this work; they were environmental from the first B-series phase.

Publishing requires one of:

1. a checkout where `apps/blackwatersound` exists, so the fixture suites run; or
2. the Blackwater fixture tests moved to the application repository (the correct long-term home); or
3. an explicit, recorded decision to publish on the current evidence.

## 6. Not done

No tag (Q14), no `npm publish`, no push, no version-bump commit beyond the candidate. PR-1, PR-6 and PR-7
are post-publish checks and cannot be run yet.
