# B2 — Diagnostics, `inspect()`, coded adapter errors and the provenance gate

> **Historical record.** B2 shipped in `@citrusworx/nectarine@0.9.0` (published 2026-12-25). The "not published" status below is the pre-release audit state.

**Status:** implemented and validated; shipped in `@citrusworx/nectarine@0.9.0` (published 2026-12-25).
**Scope:** B2 of the unified roadmap (`reconciliation/05-architecture-contracts.md` §10), plus
`verify:release-provenance`, which the Gate 0 review moved here from B1
(`reconciliation/06-gate-0-human-review.md` §5.1).
**Authority:** D-N28/D-N31, D-N30/D-N32; review constraints §5 items 4, 5 and 7.

---

## 1. What was added

| Area | Change |
|---|---|
| Diagnostics | `src/diagnostics/emitter.ts`: `createDiagnosticEmitter`, `redactDetails`; per-code detail allowlists; handler isolation; default sink |
| Contracts | `NectarineDiagnosticCode` narrowed from `string` to the five codes that have producers; `AdapterOptions` and `DatabaseDiagnostics` in `src/contracts/connection.ts` |
| Adapters | All three adapters throw `NectarineError` with stable codes instead of bare `Error`; all three expose `inspect()`; the Postgres adapter emits connect, disconnect, query-failed and idle-client events |
| Provenance | `scripts/verify-release-provenance.mjs`, `export-surface.json`, and the `verify:release-provenance` script |

## 2. Behaviour, precisely

- **Codes:** `NECTARINE_NOT_CONNECTED`, `NECTARINE_QUERY_INVALID`, `NECTARINE_QUERY_FAILED`,
  `NECTARINE_CREDENTIALS_INCOMPLETE`, `NECTARINE_CONFIG_INVALID`. Message text is unchanged, so existing
  `catch` blocks and message assertions still work; the addition is the `code` property.
- **Query failures wrap, they do not replace:** the thrown `NectarineError` keeps the driver's message
  and carries the original error as `cause`.
- **`connect()` failures are rethrown unchanged.** `pgz.test.ts` asserts object identity on that path,
  and a wrapped error would break a real contract for callers retrying the same failure.
- **Diagnostic details are allowlisted, not denylisted.** Keys absent from the code's list are dropped
  before the handler sees them. Credentials, connection strings, binds, rows and SQL have no key.
- **A throwing handler cannot change an outcome.** It produces one `Nectarine diagnostic handler failed:`
  line on the writer and nothing else. With a handler present the default sink is silent; without one,
  `warn`/`error` reach `console.error` and `info`/`debug` are dropped unless `debug` is on.
- **`inspect()` issues no query.** Postgres reports pool totals; MySQL and MongoDB report vendor and
  connection state only, because their pools do not expose comparable counters.

## 3. The provenance gate

`yarn workspace @citrusworx/nectarine verify:release-provenance` runs five pre-publish checks and exits
non-zero on any failure. Flags: `--offline` (skip registry), `--skip-build` (skip PR-5's rebuild),
`--update-exports` (rewrite the snapshot).

| Check | What it does |
|---|---|
| PR-2 | manifest version = changelog heading = status-document baseline = published version |
| PR-3 | every published version has a changelog entry; unlisted entries must be marked cut-but-unpublished |
| PR-4 | `git -c core.autocrlf=false status --porcelain` is empty for the package (E-4: never `git diff`) |
| PR-5 | compiles `src` to a temporary directory and compares normalized `.js`/`.d.ts` content against committed `dist`; then checks the pack list is `dist/` plus always-included files |
| PR-8 | compares the built export surface, per subpath, against the committed snapshot; a removed name fails, an added name is reported |

The snapshot combines runtime names (`require`) with names declared or re-exported in the corresponding
`.d.ts`, so type-only exports are covered.

### Observed output at HEAD after this change

```
FAIL  PR-2  manifest 0.6.0 | changelog 0.6.0 | status 0.5.0 | published 0.8.0
FAIL  PR-3  published but not in changelog: 0.4.0, 0.5.0, 0.8.0
FAIL  PR-4  28 uncommitted entries under libraries/nectarine
PASS  PR-5  compared 68 built files against 68 committed; 105 packed files
PASS  PR-8  export surface unchanged
```

**PR-5 passing is new evidence.** The committed `dist` is byte-identical to a fresh build of the
committed `src` (68 `.js`/`.d.ts` files, normalized). That is the R6 technique applied to `master`;
it does not close R6 for 0.8.0, which lives on the release branch.

PR-2, PR-3 and PR-4 failing is the gate reporting genuine repository defects, not a B2 defect. They
clear when the versions are reconciled and the tree is committed.

## 4. Validation

- `typecheck` clean; `build` clean; `dist/contracts` and `dist/diagnostics` emitted.
- Targeted suites (`diagnostics`, `contracts`, `adapters`, `package-exports`, `provenance`) — **99/99**.
- Full suite — **201 pass / 24 fail**. The 24 are the same Blackwater fixture tests as before B2, all
  resolving `apps/blackwatersound/...`, which has no tracked files at `HEAD`.
- The provenance gate was run three ways: `--update-exports --skip-build` (wrote the snapshot),
  full run (PR-5 compared 68 files), and inside the smoke test (`--offline --skip-build`).
- One existing test was updated: `pgz.test.ts` asserted the old `console.error` line for idle-client
  errors. It now asserts the diagnostic event, which is the intended behaviour change.

## 5. Limitations and open items

1. **Diagnostic events are wired for Postgres only.** MySQL and MongoDB got coded errors and `inspect()`
   but emit no events yet; B3 is the natural home, together with their `AdapterOptions`.
2. **PR-2's status-document check reads one line.** It parses `Current published version:` in
   `docs/nectarine/nectarine-status.md`; the file's other stale rows are PR-9's problem.
3. **PR-3 cannot see cut-but-unpublished versions offline.** With `--offline` it skips rather than
   guesses.
4. **The gate is not part of `verify`.** It is a release step, not a per-commit step, because PR-4
   correctly fails on any working tree that has changes.
5. **R6 for 0.8.0 remains open.** PR-5 proves current `master`; it does not prove the release branch.

**Next action.** B3: `open()` plus unified `create*Connection` factories on adapter subpaths,
`withPinnedClient`, and the remaining adapter diagnostics.
