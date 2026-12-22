# Gate 0 — Human review, errata and approval

**Date:** 2026-12-20
**Reviewer:** repository owner (human), with an agent performing independent reproduction.
**Scope:** the six Gate 0 documents and `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md`.
**Outcome:** record accepted; six proposed decisions approved with two amendments (D-N31, D-N32).
**Not authorized by this review:** B2 and later, Track A implementation, any merge, tag, publish or deploy.

This document records the review. The six Gate 0 documents are left byte-for-byte as written, in keeping
with the register's rule that a changed decision is a new entry rather than an edit to an old one.

---

## 1. Independent verification performed

Claims were reproduced against the registry, the repository, and the installed 0.6.0 `dist`. Nothing
below is accepted on the strength of the Gate 0 narrative alone.

| Claim | Method | Result |
|---|---|---|
| Published tarball equals the release branch | Downloaded `nectarine-0.8.0.tgz` (85,635 bytes), extracted; compared every file against `chore/release-cut-2026-12-03:libraries/nectarine/dist` after CRLF→LF normalization | 87/87 `dist` files equal, 0 missing, 0 branch-only. The three root files (`package.json`, `README.md`, `LICENSE`) are also equal. **90/90** |
| Version timeline | `registry.npmjs.org/@citrusworx%2Fnectarine` | 8 versions, `0.7.0` absent, `latest` 0.8.0, all eight publish times match to the second |
| `gitHead` unreachable | `git cat-file -t d710fe0…` | fatal: could not get object info |
| `master` vs branch | `git ls-tree`, `package.json` | `master` 0.6.0 / 84 `dist`; branch 0.8.0 / 87 `dist` |
| Tags | `git tag -l` | 19 tags repository-wide; exactly one nectarine (`0.1.0`) |
| Release commits touched metadata only | `git show --name-only` | `be59d1bb` and `054799d7` each name only `CHANGELOG.md` and `package.json` |
| Delta size | `git diff --shortstat master chore/release-cut-2026-12-03 -- libraries/nectarine` | 65 files, +2050/−115 — exact |
| C5 MySQL migration behaviour | source of both sides | `master` emits `START TRANSACTION`; branch returns `work(...)` directly |
| N01/N02/N07 silent acceptance | compiler probe with `limit`, `offset`, `join`, `groupBy` | `SELECT * FROM products` — no error |
| N04 composite keys | compiler probe, two `primaryKey` fields | `a TEXT PRIMARY KEY, b TEXT PRIMARY KEY` |
| N05 enum CHECK | compiler probe, `enum(a, b)` | `status TEXT CHECK (status IN ('a', 'b'))` |
| N06 referential actions | compiler probe, `ON DELETE CASCADE` | `SchemaCompileError: Unknown field constraint: ON DELETE CASCADE` — exact message |
| N03 COUNT rejection | Blackwater and canonical probes | Blackwater rejects; **canonical silently drops the count** (see N11) |

**Harness disclosure.** The first tarball comparison produced a false pass: the helper was named `H`,
which PowerShell resolves to the `Get-History` alias, so every comparison threw and the counter never
incremented. The result was discarded. The rerun used a distinct function name, `Stop` error preference,
and a mutation control that proved the harness detects a difference.

**Not verified.** Live MySQL and MongoDB behaviour (no servers were started); `src → dist` rebuild
equality for 0.8.0 (R6); anything requiring npm credentials.

---

## 2. Errata

Recorded here; not applied to the source documents.

| ID | Document | Issue | Disposition |
|---|---|---|---|
| E-1 | 01 §Scope, §1; 05 §12 | "74 working-tree entries" | At review the tree held 75 entries, of which **three** carry content changes (`AGENTS.md`, `HANDOFF.md`, `yarn.lock`). The remainder is line-ending noise from `core.autocrlf`. B0-1's premise overstates the exposure; B1 restates it |
| E-2 | 01 §1 | `docs/nectarine` 62 tracked files; `docs/ai` and the register untracked | 68 after `8c71a608`; `docs/ai` tracked by `7cddf481`; `CURRENT-STATE.md`, `KNOWN-ISSUES.md`, `RELEASE-GATES.md`, `ROADMAP.md` and `ADR-TEMPLATE.md` remain untracked |
| E-3 | 01 §1 | `HEAD` `dd8c12de` | `7cddf481` at review, three commits later |
| E-4 | 02 §3; 04 §3, P07 | "57 modified `dist` files" | 56 |
| E-5 | 04 PR-6 | "87/87 files equal" | 90/90 files in the tarball; 87 of them under `dist` |
| E-6 | 05 §4 vs §5.4 | §4 says `onRollback` fires only for a proven rollback; §5.4 fires it with `outcome: "unknown"` | Internal contradiction. D-N18 and Q3 decide it: a failed rollback is unproven, so it routes to `onUnknown`. B1 corrects §5.4 |
| E-7 | 05 §5.1 vs §4 | `TransactionPhase` lacks `validate`, `acquire`, `afterRollback` that the guarantees table uses; acquire failure is labelled `phase: "begin"` | B1 completes the union and assigns phases consistently |
| E-8 | 05 §2 | `createPgAdapter(credentials, options?)` marked `PRESERVED` | Today it takes one argument (`pgz.ts:160`) and `AdapterOptions` does not exist. The second parameter is additive, not preserved. B1 labels it |
| E-9 | 05 §2 | Module path for `create*Connection` unstated | `package-exports.test.ts` asserts `createPgAdapter` is `undefined` at the root and that `index.js` does not reference adapter modules. The new factories therefore belong on adapter subpaths. B1 states this |
| E-10 | 05 §2, §4 | `statementTimeoutMs` presented as an ordinary field | D-N19 keeps timeouts gated. B1 defines the type; implementation waits for vendor verification |
| E-11 | Register Part 3 heading | "Gate 0 decisions (D-N22 … D-N28)" while the table contains D-N29 and D-N30 | Heading corrected to D-N22 … D-N32; the entries themselves are untouched |
| E-12 | README.md line 3 | "Awaiting human approval" | Superseded by this record. Left unedited; this document is the authority for review status |
| E-13 | 05 §5.7 | The error-code union omits `NECTARINE_TX_UNSUPPORTED_VENDOR`, which §7.1 requires for Mongo transaction attempts | Added to the union in B1; see `docs/nectarine/b1-contracts.md` §2 |
| E-14 | 05 §5.7 | The error-code union has no code for refusing a runtime capability by vendor; B6 needs one for MongoDB-shaped resources before C-recovery lands | `NECTARINE_RUNTIME_UNSUPPORTED` added in B6 (`docs/nectarine/b6-resource-runtime.md` §1); temporary guard, deleted when A7 lands |

---

## 3. Findings raised by the review

New capability gaps append as `N*`; release-engineering findings append as `P*`. The two probes below
are capability defects, so they are numbered N11 and N12 rather than `P*`, contrary to the suggestion in
conversation.

### N11 — Canonical-shape `count: true` is silently discarded

- **Evidence.** `{ select: ['*'], from: 'products', count: true }` compiles to `SELECT * FROM products`.
  With `orderBy` added it compiles to `SELECT * FROM products ORDER BY id ASC`.
- **Cause.** The `COUNT` rules at `normalize.ts:202-215` are inside the Blackwater branch, gated on
  `type: SELECT`. The canonical path never reads `count`.
- **Why it matters.** N03 records an explicit rejection; in the canonical dialect there is no rejection
  and no count. This is the N07 hazard — a declaration that looks correct and runs a different statement.
- **Disposition.** B1 records it; A1 covers it.

### N12 — Unknown schema keys are silently ignored

- **Evidence.** A schema document with an unrecognised top-level key (`constraints: [...]`) and a field
  with an unrecognised option both compile to clean DDL with no error. A stray `constraints` array
  produces no `CHECK` and no rejection.
- **Cause.** `parseObjectField` reads a fixed set of keys and validates nothing else.
- **Why it matters.** D-N28's wording covers query YAML only. The DDL path has the same defect, and a
  schema that silently loses a constraint is worse than one that fails.
- **Disposition.** D-N31 widens D-N28's scope to schema YAML; A1 implements both.

### P08 — A shipped model example does not compile

`libraries/nectarine/models/blog/post/schema.yml` throws `SchemaCompileError: Unsupported
object-field default: {"fn":"uuid_v4"}`. It also declares `type: enum` with `values:`, which the compiler
rejects as `Unknown field type: enum`; `docs/nectarine/nectarine-api.md:43, 94-96, 106` teaches the
supported `enum(...)` token form. The documentation is right and the sample is wrong.

---

## 4. Decisions approved

| Decision | Status after review | Amendment |
|---|---|---|
| D-N23 baseline is content, not a branch | approved | — |
| D-N24 seed atomicity defaults | approved as direction; behaviour tested at B4 | — |
| D-N25 exactly one acquisition timeout | approved | — |
| D-N26 Mongo named queries independent of transactions | approved | — |
| D-N28 compiler correctness precedes runtime work | approved | widened by D-N31 to schema YAML |
| D-N30 adopt the release provenance standard | approved | amended by D-N32 |

Unchanged: D-N29 remains `exception`. D-N06, D-N19 and D-N20 remain `proposed`. Open questions Q9–Q14
remain open; Q10, Q12 and Q13 were named in the handoff only incompletely and are now listed in the
register's Part 4.

---

## 5. Constraints carried into B1

1. Correct §5.4 so a failed rollback routes to `onUnknown`, matching D-N18 and Q3 (E-6).
2. Complete `TransactionPhase` and assign phases consistently (E-7).
3. State the module path of `create*Connection`; they must not appear at the package root (E-9).
4. Describe `createPgAdapter`'s second parameter as additive (E-8).
5. Keep `statementTimeoutMs` gated per D-N19 (E-10).
6. Scope strict declarative validation to schema and query YAML (D-N31).
7. PR-5 compares normalized content, never `git diff`; PR-1 checks ancestry of the ref named in the
   release note; the standard is adopted for Nectarine first (D-N32).
8. No behaviour change in B1: types, aliases and error taxonomy only.

---

## 6. What this review does not authorize

No core implementation beyond B1. No Track A work (A1 and later). No merge of
`chore/release-cut-2026-12-03`. No version bump, tag, publish or deploy. R6 is still not performed. The
live MySQL and MongoDB gates remain open, and nothing in this review claims those capabilities work.
