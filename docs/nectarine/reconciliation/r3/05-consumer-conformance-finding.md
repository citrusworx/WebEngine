# R3 Deliverable 5 — Consumer Conformance Finding (F-R3-01)

**Date:** 2026-12-18
**Finding ID:** F-R3-01
**Status:** OPEN engineering-assurance finding. B0-10 remains closed only for clean-checkout
reproducibility.
**Constraint:** no new CLI, enforcement tool, or application verification system is implemented in this
gate.

---

## 1. What changed and what is no longer covered

`libraries/nectarine/src/compiler/no-hardcoded-sql.test.ts` now scans the tracked snapshot
`src/compiler/__fixtures__/miamakes-store/` (7 non-test `.ts` files). It no longer reads
`apps/miamakes/back/src/store`.

Verified behavior (independently rerun at `486da09b`):

- Guard passes with Mia Makes absent: 1/1 test.
- Full Nectarine suite passes: 17 files / 215 tests.
- Injecting `const leak = "SELECT * FROM recipes";` into a copied fixture makes the guard fail.
- The fixture is build-excluded (`tsconfig.json` excludes `src/**/__fixtures__/**`) and is not in
  `dist` or the published `0.8.0` package (`files: ["dist"]`).

**Gap:** the Nectarine package test now protects a snapshot, not the live application. If Mia Makes adds
hard-coded SQL, renames store modules, or otherwise drifts, the Nectarine suite still passes. The guard
also covers only the seven mirrored non-test files; app test files and new store modules are out of
scope until the snapshot is refreshed.

## 2. Four verification layers (must not be conflated)

| Layer | Question | Owner | Current evidence | Release weight |
|---|---|---|---|---|
| 1. Library verification | Does Nectarine's own source compile and pass its tests? | Nectarine | 17/17 files, 215/215 tests; typecheck/build | Necessary, not sufficient |
| 2. Consumer contract verification | Do WebEngine/KiwiPress consume the published surface correctly? | WebEngine / consumer package | 6 files / 60 tests at R1; export and declaration review | Necessary, not sufficient |
| 3. Application conformance | Does a specific app (e.g. Mia Makes) use declarative data access and avoid embedded SQL? | Application | Fixture snapshot guard only; no live-source check | Application-owned; not a Nectarine package claim |
| 4. Release verification | Is a version proven, tagged, reproducible, gated, and qualified? | Release engineering + human approver | Provenance evidence partial; no approved gate; 0.8.0 not qualified | Only this layer can support `Release qualified` |

## 3. Ownership evaluation

The repository already states the policy at the WebEngine release-gate level:
`docs/webengine/library-release-gates.md` §4 says "App/kernel code never embeds SQL" and cites
`compiler/no-hardcoded-sql.test.ts` as evidence. That is an **ownership mismatch**: a WebEngine gate
claims an application-conformance property, but the evidence is an application-specific test inside a
library package. It also couples library packaging to one local app path, which is what B0-10 exposed.

**Recommendation:** keep the policy in WebEngine engineering assurance, keep the enforcement evidence
with the application, and keep the library independent.

| Responsibility | Owner | Artifact |
|---|---|---|
| Declarative compiler, named-query API, library tests | Nectarine | Package source, fixtures, unit tests |
| Policy definition: "application data access uses declarative named queries; no embedded DML/DDL" | WebEngine engineering assurance | Policy text and review checklist (documentation) |
| Reusable check pattern/template (not a hard dependency) | WebEngine assurance, consumed by apps | Documented test pattern or optional utility |
| Live-source conformance evidence | Application (Mia Makes, Blackwater, etc.) | App-owned test in the app's CI |
| Snapshot/regression evidence for a specific consumer | Consumer package or app | Tracked fixture and refresh procedure |
| Release qualification | Release engineering + human approver | Gates, provenance records, tags |

Application conformance should **not** be enforced by the Nectarine package itself, and a library test
should not point at a local application checkout. A shared WebEngine assurance utility is acceptable
later, provided applications opt in and the library keeps no app dependency.

## 4. Bounded follow-up (not implemented here)

1. Add an application-owned `no-hardcoded-sql` check to Mia Makes (or its CI) that scans live
   `apps/miamakes/back/src/store`.
2. Keep the Nectarine fixture guard as a regression check for the documented pattern; add a refresh
   note or a test that fails when the snapshot and a checked-in manifest disagree.
3. Reword the WebEngine release gate so it cites the application check as application evidence, not as
   a Nectarine library guarantee.
4. Consider a shared assurance template in a later gate; do not add CLI/enforcement code in R3.

## 5. Disposition

F-R3-01 remains **open**. It does not reopen B0-10's clean-checkout closure. It does mean that any
claim that "Mia Makes has no hard-coded SQL" is currently **not** verified against live Mia Makes source
by this repository's Nectarine package test.