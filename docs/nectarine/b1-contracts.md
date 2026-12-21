# B1 — Contracts only

**Status:** implemented, validated, not published.
**Scope:** B1 of the unified roadmap (`05-architecture-contracts.md` §10): error taxonomy, diagnostic
types, exported aliases. No behaviour change, no adapter work, no driver imports.
**Authority:** D-N23, D-N24, D-N25, D-N26, D-N28/D-N31 and D-N30/D-N32 approved 2026-12-20; review record
`reconciliation/06-gate-0-human-review.md`.

---

## 1. What was added

| File | Content |
|---|---|
| `src/contracts/errors.ts` | `NectarineErrorCode`, `TransactionOutcome`, `TransactionPhase`, `TransactionFailure`, `TransactionContext`, `IsolationLevel`, `NectarineError`, `TransactionError` |
| `src/contracts/diagnostics.ts` | `DiagnosticSeverity`, `DiagnosticOperation`, `NectarineDiagnosticCode`, `DiagnosticEvent`, `DiagnosticHandler` |
| `src/contracts/index.ts` | Re-export of the two modules |
| `src/index.ts` | Root export of `./contracts/index.js` |
| `package.json` | Additive `"./contracts"` export target |
| `src/contracts/contracts.test.ts` | Runtime contract tests for the two error classes |
| `src/package-exports.test.ts` | Asserts the contracts reach the built root entry and stay driver-free |

The module imports nothing from `adapters/`, so it is safe at the package root. This matters: the
existing export test forbids the root entry from referencing adapter modules, which is also why the
`create*Connection` factories belong on adapter subpaths (review errata E-9).

## 2. Corrections applied in code

- **E-7 — `TransactionPhase` completed.** `validate`, `acquire` and `afterRollback` are now members,
  matching the guarantees table, instead of the earlier union that could not express its own rows.
- **E-13 — `NECTARINE_TX_UNSUPPORTED_VENDOR` added.** §7.1 requires the code for Mongo transaction
  attempts; §5.7's list omitted it. Recorded here as a thirteenth errata.
- **`committed` is derived, never supplied.** `TransactionError` computes it from `outcome`, so the two
  cannot disagree.

## 3. Constraint mapping from the review record §5

| # | Constraint | B1 disposition |
|---|---|---|
| 1 | §5.4 routes a failed rollback to `onUnknown` | The callback set itself is B4 work. The decision is recorded here and in the register; no callback was introduced in B1 |
| 2 | Complete `TransactionPhase` | Done (E-7) |
| 3 | State the module path of `create*Connection` | `./contracts` is driver-free and root-exported; factories remain on adapter subpaths (E-9) |
| 4 | Describe `createPgAdapter`'s second parameter as additive | No signature was changed in B1. Labelling is B3 work |
| 5 | Keep `statementTimeoutMs` gated per D-N19 | Connection option types are B3 scope; not introduced here, so nothing is presented as available |
| 6 | Scope validation to schema and query YAML | D-N31 recorded; A1 is Track A and not authorized |
| 7 | PR-5/PR-1 corrections, Nectarine-first scope | D-N32 recorded. **The `verify:release-provenance` script was not written** — see §5 |
| 8 | No behaviour change | No existing file's runtime behaviour changed; existing error classes still extend `Error` directly |

## 4. Validation

- `yarn workspace @citrusworx/nectarine typecheck` — clean.
- `yarn workspace @citrusworx/nectarine build` — clean; `dist/contracts/*` emitted.
- `vitest run src/contracts/contracts.test.ts src/package-exports.test.ts` — **10/10 pass**, including
  the manifest check that every declared export target exists.
- Full suite: **192 pass, 24 fail**. All 24 failures are Blackwater app-fixture tests resolving
  `apps/blackwatersound/...`; that directory has **zero tracked files at `HEAD`**, so the failures are
  environmental and pre-date this change. Reported rather than worked around.
- Content diff under `dist`: `index.js`, `index.d.ts`, `index.js.map`, plus the new `dist/contracts/`.
  Every other `dist` entry that `git status` lists is line-ending-only (`core.autocrlf`), consistent
  with E-4.

## 5. Deviations and open items

1. **The provenance script is not implemented.** Q13 recommends implementing it in B1, but the approval
   scoped B1 to contracts only with no behaviour change. This needs an explicit decision: fold
   `verify:release-provenance` into B2, or authorize it as its own step.
2. **`NectarineDiagnosticCode` is an open alias (`string`).** Narrowing it to a literal union belongs to
   B2, when each code gets a producer and an allowlisted detail set. B1 deliberately invents no
   vocabulary.
3. **Existing error classes are not yet rebased** onto `NectarineError`. That is B2, and it must preserve
   `instanceof` for `catch` blocks.
4. **No live database was used.** Nothing in B1 executes SQL.

**Next action.** B2 (diagnostics + `inspect()`, adapter errors gain `code`) after a decision on §5.1.
