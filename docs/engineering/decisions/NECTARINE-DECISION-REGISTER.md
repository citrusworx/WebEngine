# Nectarine Architectural Decision Register

**Purpose.** A single, append-only record of Nectarine architectural decisions, their status, and what
each one supersedes. Identifiers are permanent. A decided item is never renumbered; it is superseded by a
new entry that names the old one.

**Scope.** Nectarine only. Cross-library decisions belong in a future repository-wide register; the
existing `ADR-TEMPLATE.md` in this directory is a stub and is not used as a format authority.

**Status vocabulary**

| Status | Meaning |
|---|---|
| `proposed` | Written, not approved; implementation not authorized |
| `approved` | Direction approved by a human; implementation may be scheduled |
| `implemented` | Code and tests exist and pass |
| `superseded` | Replaced by a named later decision |
| `rejected` | Considered and declined, with the reason recorded |
| `exception` | A known deviation that cannot be repaired, recorded so it is not re-litigated |

---

## Part 1 — Program decisions (D-N01 … D-N21)

These were proposed in the shape-first amendment and revised under conditional approval. Statuses reflect
the Gate 0 authorization.

| ID | Decision | Status | Notes |
|---|---|---|---|
| D-N01 | Seltzer's shape conventions (object contracts, top-level `on*`, named handler slots, fail-closed defaults, typed errors) are the authority for Nectarine public APIs | approved | Seltzer 0.11.0 source reviewed |
| D-N02 | `applyMigrations(options)` is the internal exemplar of an existing shape-first Nectarine API | approved | preserves an existing pattern rather than importing one |
| D-N03 | Managed transactions are shape-first `{ name, isolation, handler, onCommit, onRollback }`; the earlier callback-first `repository.transaction(async tx => …)` proposal is **superseded** | approved | see D-N22 for the `onUnknown` addition |
| D-N04 | `connect()` is preserved; `open(): Promise<void>` is added as the driver-independent lifecycle call | approved | no breaking change |
| D-N05 | The honest pinned-client API is **`withPinnedClient`**; `withClient` rejected | approved | "client" already means an HTTP client in Seltzer and a driver object in Nectarine |
| D-N06 | The unified connection shape lands as **new factories** (`createPgConnection` etc.), never as constructor overload sniffing | proposed | avoids runtime shape detection |
| D-N07 | All callbacks are top-level `on*` properties; configuration objects group **values** only | approved | migrations and seeds revised accordingly |
| D-N08 | Concurrency ownership uses per-adapter `AsyncLocalStorage`; adapter-instance-wide nesting detection is **rejected** | approved | instance-wide detection breaks independent concurrency |
| D-N09 | Transaction outcomes are exactly `committed`, `rolledBack`, `unknown`; `unknown` is never retried automatically | approved | see §Transaction outcomes in the contracts doc |
| D-N10 | `onCommit`/`onRollback` fire after release and never receive the transaction client | approved | extended by client expiry |
| D-N11 | Seed atomicity is `"all" \| "document" \| "none"` | approved | default per D-N24 |
| D-N12 | Diagnostics are structured events delivered to `onDiagnostic`; redacted by default; handler failures isolated | approved | replaces a string-only `logger` |
| D-N13 | Errors carry `code` + `details` + `cause`; transaction errors also carry `outcome` | approved | existing classes extend the base to preserve `instanceof` |
| D-N14 | `transaction()` is absent on `Mngz`; published positional Mongo APIs are deprecated rather than redefined | approved | absence, not a throwing stub |
| D-N15 | Documentation and manifest drift is corrected in the same release as the API change | approved | Gate 0 provides the evidence |
| D-N16 | Deliverables are recorded as repository documents and this register before any code | approved | Gate 0 is this record |
| D-N17 | Resource execution lives on `NectarineRuntime`, not on adapter classes | approved | Q8 accepts the factory name |
| D-N18 | `onUnknown` is a distinct lifecycle callback; `onRollback` fires only for proven rollbacks | approved | Q3 |
| D-N19 | Transaction and statement timeouts stay gated until vendor behaviour is verified | proposed | see D-N25 for precedence |
| D-N20 | `transaction()` accepts no idempotency key; hosts own keys and replay | proposed | prevents implying deduplication the library does not perform |
| D-N21 | The capability register is re-homed into `docs/nectarine/` with N01–N10 preserved and new findings appended only | approved | see the register |

### Superseded and rejected items

| Item | Fate | Reason |
|---|---|---|
| `repository.transaction(async tx => …)` (database-course 13 §D) | **superseded** by D-N03 | unnamed, ownership-ambiguous, no post-commit distinction |
| Adapter-instance `WeakMap` nesting marker (earlier proposal) | **superseded** by D-N08 | cannot distinguish concurrent from nested |
| `AdapterOptions.logger: (line: string) => void` (earlier proposal) | **withdrawn** by D-N12 | string-only logging is what structured diagnostics replace |
| `policies.connectTimeoutMs` (earlier proposal) | **withdrawn** by D-N25 | duplicated `pool.connectionTimeoutMs` |
| Redefining `withTransaction` to own BEGIN/COMMIT | **rejected** by D-N05 | would create conflicting transaction owners |

---

## Part 2 — Human decisions recorded at Gate 0 (Q1 … Q8)

| ID | Decision |
|---|---|
| Q1 | Complete repository reconciliation before core implementation |
| Q2 | Treat 0.9.0 as a **candidate** release, not an authorized version bump |
| Q3 | Approve `onUnknown` as a distinct transaction lifecycle callback |
| Q4 | Prefer complete seed atomicity where verified database capabilities support it |
| Q5 | Reject transactions inside pinned scopes by default |
| Q6 | Recover and independently review published capabilities |
| Q7 | Preserve existing published APIs throughout this program |
| Q8 | Accept `createNectarineRuntime` as the proposed runtime factory; kernel adoption requires separate approval |

---

## Part 3 — Gate 0 decisions (D-N22 … D-N28)

| ID | Decision | Status | Rationale |
|---|---|---|---|
| D-N22 | Transaction lifecycle adds `onUnknown` alongside `onCommit`/`onRollback`, with `TransactionFailure.outcome` distinguishing `rolledBack` from `unknown` | approved (Q3) | a failed commit proves no acknowledgement, not a rollback |
| D-N23 | The canonical published baseline is **content, not a branch**: the Nectarine-relevant commits and file sets on `chore/release-cut-2026-12-03` are brought forward deliberately and reviewed; the branch is not merged wholesale | proposed | the branch also carries unrelated work; 0.8.0's `dist` is verified equal to the published tarball |
| D-N24 | Default seed atomicity is `"all"` on Postgres and MySQL/InnoDB; MongoDB requires an explicit non-`"all"` value and `"all"` there is an error | proposed | safe default for relational initialisation; no false guarantee on Mongo |
| D-N25 | Exactly one acquisition timeout (`pool.connectionTimeoutMs`); `policies.statementTimeoutMs` covers statements; `transaction({ timeoutMs })` overrides the policy for one transaction | proposed | removes a duplicate knob from the earlier proposal |
| D-N26 | MongoDB named-query execution is independent of transaction support: the runtime executes Mongo named queries through collection semantics, and `transaction()` is absent | proposed | published behaviour already works without sessions |
| D-N27 | Recovered 0.8.0 capabilities are recorded as **recovered source**, reviewed before re-landing, and never presented as new design | approved (Q6) | `bed3b15e` was an unreviewed WIP snapshot |
| D-N28 | Compiler correctness (strict declarative validation, N07) precedes substantial resource-runtime implementation | proposed | a declaration that silently compiles to different SQL invalidates every layer above it |
| D-N29 | The 0.8.0 `gitHead` is a permanent **exception**: unreachable because history was rewritten after publication; recorded rather than repaired | exception | see provenance report §3 |
| D-N30 | Release provenance follows the proposed ten requirements (PR-1…PR-10) once adopted | proposed | see the provenance standard |

---

## Part 3a — R1 reconciliation decisions (D-N31 … D-N33)

These are appended after the Gate 0 decisions. D-N31 is a proposed amendment to an approved decision and
does not change D-N09's status until a human approves it.

| ID | Decision | Status | Rationale |
|---|---|---|---|
| D-N31 | Transaction outcomes are `notStarted \| committed \| rolledBack \| unknown`. `notStarted` requires proof BEGIN was never sent (validation/acquisition failure) or a server/driver confirmation proving no transaction began; an ambiguous failed BEGIN is `unknown`. Uncertain database outcomes are never `rolledBack`. `onRollback` fires only for proven rollbacks, `onUnknown` for `unknown`, and neither for `notStarted`. A failed BEGIN never proves connection health: the client is retired/destroyed by default unless the driver contract explicitly proves a clean idle session. | proposed (supersedes D-N09 upon approval; refines D-N22) | the earlier three-value enum classified failed BEGIN as `rolledBack` and assumed a clean idle session |
| D-N32 | R1 recovers the Nectarine-relevant 0.8.0 content onto isolated branch `nectarine/reconcile-0.8.0` based on `master` `dd8c12de`. Engine and KiwiPress consumer manifests change only their `@citrusworx/nectarine` range from `^0.6.0` to `^0.8.0` to link the workspace package; no package versions are bumped, the release branch is not merged, and `master` working-tree entries are not disturbed. | approved (R1 direction) | selective recovery keeps unrelated release-branch and local changes out of scope |
| D-N33 | R1 live verification evidence (disposable PostgreSQL 17, MySQL 8.4, MongoDB 8.0) is recorded as post-release integration evidence and does not retroactively release-qualify published 0.8.0. Published 0.8.0 remains recorded with open gates; no capability or vendor is marked `Release qualified` in R1. | approved (R1 direction) | qualification requires an approved release gate decision and a new release, neither of which R1 has |

**D-N31 reviewer follow-up (2026-12-18; D-N31 remains `proposed`).** Before approval or B1
implementation, D-N31 must specify:

1. Per-driver evidence that a failed `BEGIN` did not start a transaction (`notStarted`) versus ambiguous
   failure (`unknown`), defaulting to `unknown` when evidence is absent.
2. Per-driver evidence that a connection/session is clean and idle and safe to reuse after a failed
   `BEGIN`, defaulting to retiring/destroying the client.
3. Resolution of the callback/phase naming inconsistency: `05-architecture-contracts.md` §5.1 lists an
   `afterRollback` phase while `TransactionOptions` exposes only `onCommit`/`onRollback`/`onUnknown` and
   `TransactionPhase` has no `afterRollback` member.
4. Alignment of roadmap B4 (`transaction()` on Postgres) with the vendor capability matrix (managed
   transaction ownership `Proposed` for PostgreSQL and MySQL).

---

## Part 3b — Gate 0-R3 disposition (D-N34)

D-N34 records the human disposition given at Gate 0-R3. It is not an approval of D-N31 or of any open
question, and it does not release-qualify published `0.8.0`.

| ID | Decision | Status | Rationale |
|---|---|---|---|
| D-N34 | Gate 0-R3 accepts the independent review of `486da09b` for its stated recovery and reproducibility scope; closes B0-8 (distribution reproducibility), B0-9 (immutable installation), and B0-10 (clean-checkout reproducibility); records F-R3-01 (consumer conformance coverage) as open; preserves B0-1/2/3/4/5/6/7; and does not approve D-N31, Q9–Q14, B1, a version bump, a tag, a merge, or release qualification. | approved (human disposition) | The accepted evidence is limited to recovery/reproducibility; live database evidence remains post-release and was not independently reproduced. |

D-N31 remains `proposed`. Q9–Q14 remain open. No tag, merge, publish, or deployment follows from D-N34.

---

## Part 3c — Gate 0-R4 integration candidate record (2026-12-18)

Gate 0-R4 prepared and verified an **isolated** integration candidate; it did not change any decision
status, release qualification, version, tag, or `master`.

| Item | R4 record |
|---|---|
| Candidate branch / merge | `nectarine/integration-candidate-0.8.0`; merge `0f05bed7a3f04448128d9c30b26aa253bdfc6ed3` of `dd8c12de` + `nectarine/reconcile-0.8.0` (`b31d2b43`) |
| Verification | Immutable install, Nectarine typecheck/tests (17 files / 215 tests), build 87/87 byte-identical to published tarball, pack check, exports/API checks, WebEngine typecheck/tests (6 / 60), disposable live PostgreSQL 17/MySQL 8.4/MongoDB 8.0 checks — R4 executor evidence, not independent reproduction |
| Docs | Bounded corrections from `r3/06` applied as docs-only commits on the candidate; `master` working tree untouched |
| Records | `docs/nectarine/reconciliation/r4/01..15` |
| Decisions | D-N31 remains **proposed**; D-N33 and D-N34 remain in force; Q9–Q14 remain **open** |
| Blockers | B0-8/B0-9/B0-10 remain closed; B0-1/B0-2/B0-3/B0-4/B0-5/B0-6/B0-7 remain open; F-R3-01/F-R3-02/F-R3-04/F-R3-05 remain open; F-R3-03 remediation prepared on candidate pending review/adoption |
| Release qualification | **None** — published `0.8.0` remains not release-qualified; 0.8.0 `gitHead` permanent exception preserved |

---

## Part 4 — Open decisions (Q9 … Q14)

Q9-Q14 remain **open**; R1 did not resolve or silently decide any of them.

| ID | Question | Recommendation |
|---|---|---|
| Q9 | Mechanism for bringing release-branch content to `master` (merge, rebase, cherry-pick the Nectarine-relevant commits) without disturbing the 75 working-tree entries present at R1 (74 at Gate 0) | Cherry-pick the Nectarine-relevant commits onto a dedicated branch; never merge the whole release branch |
| Q10 | Is `0.9.0` the next release, or is a `0.8.1` provenance-only patch warranted first? | `0.8.1` only if a correction must reach consumers before shape work; otherwise `0.9.0` |
| Q11 | Disposition of `v1/libraries` (nectarine `1.0.0`) | Mark it as an abandoned/exploratory line, or delete it after review; do not treat it as a baseline |
| Q12 | MongoDB seed default | Require explicit `atomic` on Mongo; do not default to `"none"` silently |
| Q13 | Are PR-1…PR-10 adopted as a repository standard, and is the pre-publish script implemented? | Adopt the requirements; implement the script in B1 |
| Q14 | Retroactive annotated tags for 0.2.0–0.8.0 (a Git write) | Tag 0.2.0–0.7.0 at their release commits; record 0.8.0 with an exception note because its `gitHead` is unreachable |

---

## Part 5 — Register maintenance

- Append only. Never renumber. Never edit the meaning of an `approved` entry.
- A changed decision is a new entry that names what it supersedes.
- `exception` entries are permanent records, not to-do items.
- This register is the authority for status. Prose documents may describe decisions but do not change
  their status.
