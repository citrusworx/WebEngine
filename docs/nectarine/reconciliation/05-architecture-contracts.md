# Nectarine Shape-First Architecture — Revised Contracts (Gate 0)

**Status:** proposal for human approval. No core implementation is authorized.
**R1 amendment (2026-12-17):** transaction outcomes are extended to four values and failed-`BEGIN` handling is corrected in §4, §5, and §11 (proposed D-N31; not self-approved).
**Decisions incorporated:** Q1–Q8 as recorded in
[`/docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md`](../../engineering/decisions/NECTARINE-DECISION-REGISTER.md).
**Corrections incorporated:** the twelve items in the Gate 0 direction §6, and the compiler-correctness
ordering in §7.
**Shape authority:** `@citrusworx/seltzer` — object contracts, top-level `on*` callbacks, named handler
slots, fail-closed defaults, typed errors with stable codes.

All code below is PROPOSED. Nothing here exists in `libraries/nectarine` today except the parts marked
`preserved`.

---

## 1. Placement rules

| Rule | Consequence |
|---|---|
| Callbacks are top-level `on*` properties on the owning options object | No `callbacks:` or `hooks:` containers anywhere |
| Configuration groups hold **values** only | `credentials`, `pool`, `policies`, `diagnostics` |
| Handlers are named slots, with one catch-all | `handlers: Record<name, fn>` + `execute` |
| Absence is a decision | `unbound: "throw"` default; `atomic` required on unsupported vendors |
| Errors carry `code`, `details`, `cause` | No message-text contracts |
| Transaction clients expire with their scope | No client reaches a post-transaction callback |

---

## 2. Connection contracts

```ts
// PROPOSED
export type ConnectionPoolOptions = {
    max?: number;                    // default 10 (current hardcoded value)
    idleTimeoutMs?: number;          // default 30_000
    connectionTimeoutMs?: number;    // default 5_000 — SOLE acquisition-timeout field
};

export type ConnectionPolicies = {
    /**
     * Postgres: emitted as SET LOCAL statement_timeout inside a transaction,
     * and as a session default outside one. Default 0 (disabled).
     * MySQL/Mongo: gated; unsupported means an explicit error, not silence.
     */
    statementTimeoutMs?: number;
    /** Default "reject": transaction() inside an active pinned scope throws. */
    nestedPinnedScope?: "reject" | "allow";
};

export type NectarineConnectionOptions = {
    credentials: DatabaseCredentials;      // preserved shape, five required fields
    pool?: ConnectionPoolOptions;
    policies?: ConnectionPolicies;
    onConnect?: (info: { vendor: DatabaseVendor; durationMs: number }) => void;
    onDisconnect?: (info: { vendor: DatabaseVendor; reason: "requested" | "error" }) => void;
    onConnectionError?: (event: DiagnosticEvent) => void;
    onDiagnostic?: DiagnosticHandler;
    debug?: boolean;
};

// Additive factories; existing factories and constructors keep working unchanged.
export function createPgConnection(options: NectarineConnectionOptions): PgSql;
export function createMysqlConnection(options: NectarineConnectionOptions): MysqlSql;
export function createMongoConnection(options: NectarineConnectionOptions): Mngz;

// Preserved
export function createPgAdapter(credentials: DatabaseCredentials, options?: AdapterOptions): PgSql;
export class PgSql {
    constructor(credentials: DatabaseCredentials, options?: AdapterOptions);
    connect(): Promise<Pool>;        // PRESERVED, driver-typed
    open(): Promise<void>;           // NEW, driver-independent
    disconnect(): Promise<void>;     // preserved
    end(): Promise<void>;            // preserved alias
}
```

### 2.1 Connection timeout precedence (correction)

The earlier proposal carried **two overlapping acquisition timeouts** (`pool.connectionTimeoutMs` and
`policies.connectTimeoutMs`). That ambiguity is removed:

| Timeout | Field | Scope | Precedence rule |
|---|---|---|---|
| Acquisition | `pool.connectionTimeoutMs` | pool checkout | The only acquisition timeout. Driver default when omitted. |
| Statement | `policies.statementTimeoutMs` | one statement | Applies to non-transactional queries; default 0 |
| Transaction | `transaction({ timeoutMs })` | one transaction | Overrides `policies.statementTimeoutMs` for that transaction only; `0` disables |

`policies.connectTimeoutMs` is **withdrawn**. If a host needs different acquisition behaviour per
operation, it supplies a distinct adapter — not a second knob.

---

## 3. Pinned client (Q5, naming)

```ts
// PROPOSED — behaviour identical to today's withTransaction; only the name is new.
export type PinnedClient = {
    query: QueryFn;
    /** "You own session state. You do not own transaction boundaries." */
    driver: () => unknown;
};
export type WithPinnedClientOptions<T> = {
    handler: (client: PinnedClient) => Promise<T>;
    onDiagnostic?: DiagnosticHandler;
};
export function withPinnedClient<T>(
    adapter: NectarineConnectionLike,
    options: WithPinnedClientOptions<T>,
): Promise<T>;
```

`withTransaction` is **preserved exactly**: name, signature, semantics, and the migrator's dependence on
it. It is never redefined, and the only future change contemplated is a deprecated alias pointing at
`withPinnedClient`.

**Pinned scope rule (Q5):** `withPinnedClient` opens a pinned execution scope. `transaction()` inside it
throws `NECTARINE_TX_NESTED` with `details.reason: "pinned-scope"` unless
`policies.nestedPinnedScope === "allow"`.

---

## 4. Managed transactions

```ts
// PROPOSED
export type IsolationLevel = "readCommitted" | "repeatableRead" | "serializable";

export type TransactionClient = {
    readonly name: string;
    readonly isolation: IsolationLevel;
    readonly readOnly: boolean;
    query: QueryFn;
    savepoint<T>(options: SavepointOptions<T>): Promise<T>;
};

export type TransactionOptions<T> = {
    name: string;                      // required; appears in every error and diagnostic
    isolation?: IsolationLevel;        // default "readCommitted"
    readOnly?: boolean;                // default false
    timeoutMs?: number;                // default 0; SET LOCAL statement_timeout
    handler: (tx: TransactionClient) => Promise<T>;
    onCommit?: (result: T, context: TransactionContext) => void | Promise<void>;
    onRollback?: (failure: TransactionFailure, context: TransactionContext) => void | Promise<void>;
    onUnknown?: (failure: TransactionFailure, context: TransactionContext) => void | Promise<void>;
    onDiagnostic?: DiagnosticHandler;
};

export type TransactionOutcome = "notStarted" | "committed" | "rolledBack" | "unknown";

export type TransactionPhase =
    | "validate" | "acquire" | "begin" | "handler" | "commit" | "afterCommit" | "rollback" | "release";

export type TransactionFailure = {
    txId: string;
    name: string;
    outcome: Exclude<TransactionOutcome, "committed">; // notStarted | rolledBack | unknown
    phase: TransactionPhase;
    error: unknown;
    suppressed: readonly unknown[];
};

export type TransactionContext = { txId: string; name: string; isolation: IsolationLevel };
```

**Q3 is applied:** `onUnknown` is a distinct lifecycle callback, and `onRollback` fires **only** for a
proven rollback. `onUnknown` fires when the outcome cannot be proven. Neither ever reports the other's
case. `notStarted` is a fourth outcome, not a synonym for `rolledBack` (R1 amendment, D-N31):

| Outcome | Meaning | Callback |
|---|---|---|
| `notStarted` | Proof that no database transaction began: validation/acquisition failed before `BEGIN` was emitted, or a server/driver confirmation proves `BEGIN` did not begin a transaction | none of `onCommit`/`onRollback`/`onUnknown` |
| `committed` | Server acknowledged `COMMIT` | `onCommit` |
| `rolledBack` | A begun transaction is proven undone or aborted by a completed `ROLLBACK`/server confirmation | `onRollback` |
| `unknown` | The database outcome cannot be proven — including ambiguous `BEGIN`, failed `COMMIT`, failed `ROLLBACK`, or connection loss at any boundary | `onUnknown` |

An uncertain database outcome is **never** reported as `rolledBack`. A failed `BEGIN` is not assumed to
leave the connection healthy: the client is retired or destroyed unless the driver contract explicitly
proves a clean idle session, and the library does not reuse it solely because the driver returned an
error object.

---

## 5. Transaction lifecycle specification

### 5.1 Phases and guarantees

| Phase | Guarantee established | Failure handling |
|---|---|---|
| validate | nothing acquired | synchronous rejection; `outcome: "notStarted"`, `phase: "validate"`; no transaction callbacks; no connection |
| acquire | one client held | release if acquired before `BEGIN`; `outcome: "notStarted"`, `phase: "acquire"`; no transaction callbacks |
| begin | transaction exists on that client | proven clean refusal: `notStarted`, `details.began: false`, client retired/destroyed; ambiguous failure: `unknown`, `onUnknown`, client destroyed |
| handler | caller work | rollback acknowledged → `rolledBack`; rollback failure → `unknown` + `onUnknown` |
| commit | outcome decided by the server's acknowledgement | success → `committed`; failure → `unknown`, **never** `rolledBack` |
| release | client no longer owned | exactly once; destroy whenever the session is suspect, including every failed `BEGIN` unless the driver proves a clean idle session |
| afterCommit | caller notification | failure is `outcome: "committed"`, `committed: true`; no rollback, no retry |
| afterRollback | caller notification | original error is the rejection value; callback error goes to `suppressed` |

### 5.2 A transaction that never began, and failed `BEGIN`

- **`notStarted`** is reported only when the library can prove no transaction began. This covers
  validation failure and acquisition failure before any `BEGIN` is emitted (`phase: "validate"` or
  `"acquire"`). No `onRollback` and no `onUnknown` fire, because nothing was undone and nothing is
  uncertain.
- **A failed `BEGIN` is never classified as `rolledBack`.** Nothing was undone. If the server or driver
  returns a confirmation that proves no transaction began, the outcome may be `notStarted` with
  `details.began: false` and `phase: "begin"`. If the result is ambiguous (connection loss, timeout,
  client-side exception with no server confirmation, uncertain session state), the outcome is `unknown`
  and `onUnknown` fires.
- **Connection health is not assumed after a failed `BEGIN`.** The client is retired or destroyed and is
  not returned to the pool solely because `BEGIN` returned an error object. Reuse requires an explicit
  driver contract proving the session is idle and healthy. The adapter itself remains usable through a
  fresh client.
- A failed `BEGIN` is not automatically retried; retry is a caller decision.

### 5.3 Uncertain commit

- `COMMIT` throwing, or the connection dying during `COMMIT`, proves only that no acknowledgement was
  received. It does **not** prove the server discarded the work.
- The library reports `outcome: "unknown"`, fires **`onUnknown`**, and attempts no further SQL beyond
  best-effort session cleanup.
- Automatic retry is forbidden. A retry after `unknown` is a host decision that requires an idempotency
  key; Nectarine accepts none on `transaction()` on purpose (see §5.5).
- The error carries `details.committed: false`, `details.outcome: "unknown"`, and `cause`.

### 5.4 Failed rollback

- Outcome is `unknown`: if `ROLLBACK` did not complete, the transaction may still be open or already
  aborted. This is not a proven rollback and must not be reported as `rolledBack`.
- The client is **destroyed**, never returned to the pool.
- The original handler error remains the rejection value; the rollback error is appended to `suppressed`.
- `onUnknown` fires, not `onRollback`, because the rollback was not proven. The previous Gate 0 draft's
  "`onRollback` with outcome `unknown`" is withdrawn (R1 amendment, D-N31).

### 5.5 Commerce idempotency

`transaction()` does not accept an idempotency key, because the library does not deduplicate. A caller
that retries after `unknown` without a durable key can double-apply. The recommended composition is
unchanged from the repository's proven pattern: Seltzer's `Idempotency-Key` at the HTTP boundary plus a
unique durable column, replayed on restart.

### 5.6 Expired clients

`TransactionClient` carries its scope. On settle, `scope.state` becomes `"settled"` before release. Any
`tx.query` or `tx.savepoint` afterwards throws `NECTARINE_TX_CLIENT_EXPIRED` without reaching the driver.
Callbacks never receive the client, so expiry is a defensive guarantee rather than a contract callers
are expected to observe.

### 5.7 Structured errors

```ts
export type NectarineErrorCode =
    | "NECTARINE_CONFIG_INVALID" | "NECTARINE_CREDENTIALS_INCOMPLETE"
    | "NECTARINE_NOT_CONNECTED" | "NECTARINE_QUERY_INVALID" | "NECTARINE_QUERY_FAILED"
    | "NECTARINE_TX_NESTED" | "NECTARINE_TX_BEGIN_FAILED"
    | "NECTARINE_TX_COMMIT_FAILED" | "NECTARINE_TX_AFTER_COMMIT_FAILED"
    | "NECTARINE_TX_ROLLBACK_FAILED" | "NECTARINE_TX_CLIENT_EXPIRED"
    | "NECTARINE_TX_ISOLATION_UNSUPPORTED" | "NECTARINE_TX_TIMEOUT_UNSUPPORTED"
    | "NECTARINE_MIGRATION_REFUSED" | "NECTARINE_SEED_ATOMICITY_UNSUPPORTED"
    | "NECTARINE_SEED_FAILED";

export class NectarineError extends Error {
    readonly code: NectarineErrorCode;
    readonly details?: Readonly<Record<string, unknown>>;
    readonly cause?: unknown;
}
export class TransactionError extends NectarineError {
    readonly outcome: TransactionOutcome;   // the KNOWN database outcome
    readonly phase: TransactionPhase;
    readonly committed: boolean;            // === (outcome === "committed")
    readonly suppressed: readonly unknown[];
}
```

Existing classes keep their names and `instanceof` identity by extending `NectarineError`, so today's
`catch` blocks continue to work.

### 5.8 Reviewer follow-up on D-N31 (proposal remains proposed)

Recorded 2026-12-18 before implementation; D-N31 is still **proposed**:

- **Per-driver evidence for transaction start.** The contract must define concrete, driver-specific
  evidence that a failed `BEGIN` did not begin a transaction (`notStarted`), versus ambiguity that must
  be reported as `unknown`. Where no such evidence exists, `unknown` is the only valid outcome.
- **Per-driver evidence for safe connection reuse.** The contract must define what driver condition
  proves a session is clean and idle after a failed `BEGIN`; absent that proof the client is
  retired/destroyed.
- **Callback/phase naming.** §5.1 lists an `afterRollback` row, but `TransactionOptions` exposes only
  `onCommit`/`onRollback`/`onUnknown` and `TransactionPhase` has no `afterRollback` member. Specify
  whether the row describes `onRollback` notification or add/rename the phase member.
- **Roadmap/matrix scope.** Roadmap B4 below names `transaction()` on Postgres while the vendor
  capability matrix lists managed transaction ownership as `Proposed` for both PostgreSQL and MySQL.
  Align scope before B4.

---

## 6. Concurrency architecture

**Rejected:** adapter-instance-wide nesting detection. It cannot distinguish two independent concurrent
transactions on one pool from a nested call, and would either serialize or break legitimate concurrency.

**Selected:** per-adapter `AsyncLocalStorage`, one store per adapter instance.

```ts
import { AsyncLocalStorage } from "node:async_hooks";
type ScopeKind = "transaction" | "pinned";
type ScopeState = "active" | "settled";
type ExecutionScope = {
    kind: ScopeKind; adapterId: number; id: string; name: string; state: ScopeState;
};
const scopes = new WeakMap<object, AsyncLocalStorage<ExecutionScope>>();
```

`transaction()` reads the current scope for **this adapter** and applies:

| Current state in this async context | Behaviour |
|---|---|
| Active `transaction` scope, same adapter | `NECTARINE_TX_NESTED` (never joined, never auto-savepointed) |
| Active `pinned` scope, same adapter | `NECTARINE_TX_NESTED`, `reason: "pinned-scope"` unless allowed by policy |
| Active scope for a different adapter | Allowed; independent stores; no cross-database guarantee implied |
| Settled scope, or none | New `als.run(scope, …)` |

Six required distinctions:

| Situation | Mechanism | Expected result |
|---|---|---|
| Independent concurrent transactions | sibling `als.run` scopes, separate pooled clients | both proceed; independent outcomes |
| Separate HTTP requests | per-request scope created inside `transaction()` | no cross-request containment |
| Nested within one scope | active same-adapter scope | rejected |
| Explicit savepoints | `tx.savepoint({ handler, onRollback? })`, validated identifiers | partial rollback |
| Expired clients | scope state flipped before release | `TX_CLIENT_EXPIRED` |
| Pinned connections | pinned scope, no `BEGIN` issued | transaction inside it rejected by default |

Documented caveats: detached continuations inherit the store but see `settled`; concurrent statements on
one client have no defined interleaving; cross-adapter scopes are independent by design.

---

## 7. Resource execution

```ts
// PROPOSED
export type ResourceExecuteArgs = {
    resource: string;
    method: CrudMethod | "read";
    name: string;
    binds?: readonly unknown[];
    /** Includes the published `vendor` option recovered from 0.8.0. */
    options?: CompileQueryOptions;
};

export type NectarineRuntime = {
    execute(args: ResourceExecuteArgs): Promise<unknown>;
    inspect(): Promise<DatabaseDiagnostics>;
};

export type CreateNectarineRuntimeOptions = {
    resources: NectarineConfig | ReadonlyMap<string, LoadedResource>;
    query: QueryFn;
    handlers?: Readonly<Record<string, ResourceHandler>>;  // "resource.method.Name"
    execute?: ResourceHandler;
    unbound?: "throw" | "notImplemented";                  // default "throw"
    filter?: (args: Pick<ResourceExecuteArgs, "resource" | "method" | "name">) => boolean;
    onDiagnostic?: DiagnosticHandler;
    debug?: boolean;
};

export function createNectarineRuntime(options: CreateNectarineRuntimeOptions): NectarineRuntime;
```

**Q8 applied:** `createNectarineRuntime` is the runtime factory. Kernel adoption is a separate approval.

**Runtime, not adapter (Q-note).** Execution depends on `QueryFn` and loaded resources, so it never
imports a driver. `db.execute(...)` in the earlier sketch is corrected to `runtime.execute(...)` with the
same argument shape.

**Published surface is preserved, not redefined:** `Mngz.runNamedQuery` and `executeMongoQuery` keep their
positional signatures and behaviour, and are marked for a deprecation window once the runtime has a
reviewed Mongo strategy.

### 7.1 MongoDB named-query execution without transaction support (correction)

Mongo has no session-backed transaction support in this library, and named-query execution must not
become conditional on it:

- `runtime.execute()` works on Mongo through the recovered collection semantics: `insertOne`,
  `findOne`/`find`, `updateOne({ $set })`, `deleteOne`, scalar `$param` binding, and the non-empty-filter
  guard for update and delete.
- `transaction()` is **absent** on `Mngz` — not a throwing stub — and `runtime.transaction` does not exist.
- Documentation must state that a Mongo named write is not atomic with other writes, and that
  read-your-writes across a pool is not guaranteed.
- A caller that needs atomic multi-document Mongo writes gets an explicit
  `NECTARINE_TX_UNSUPPORTED_VENDOR` from any future API attempt, never a silent no-op.

---

## 8. Seeds

```ts
// PROPOSED
export type SeedAtomicity = "all" | "document" | "none";

export type ApplySeedsOptions = {
    execute: MigrationExecutor;
    vendor?: DdlVendor | string;
    seeds: readonly SeedDocument[];
    /** Default "all" on postgres/mysql; required explicit value on mongodb. */
    atomic?: SeedAtomicity;
    handlers?: Readonly<Record<string, SeedRecordHandler>>;
    verify?: boolean;                     // read-back counts; default false
    onSeedStart?: (event: { seed: SeedDocument }) => void;
    onSeedApplied?: (event: SeedRunEntry) => void | Promise<void>;
    onSeedSkipped?: (event: SeedRunEntry) => void | Promise<void>;
    onSeedFailed?: (event: { seed: SeedDocument; recordIndex: number; error: unknown }) => void;
    onDiagnostic?: DiagnosticHandler;
};

export type SeedRunEntry = {
    name: string;
    inserted: number;
    updated: number;
    skipped: number;
    verified?: number;   // present only when verify === true
};
```

**Q4 applied.** `atomic: "all"` is the default where the vendor can actually provide it
(Postgres, MySQL/InnoDB), so relational initialisation is all-or-nothing unless a host deliberately
chooses otherwise.

| `atomic` | Guarantee | Requirement |
|---|---|---|
| `"all"` | one managed transaction for every document and handler record | real `transaction()` support |
| `"document"` | one managed transaction per document | real `transaction()` support |
| `"none"` | autocommit; partial state possible and reported | explicit request only |

Unsupported guarantees are errors, never downgrades: Mongo `"all"` →
`NECTARINE_SEED_ATOMICITY_UNSUPPORTED` with `details: { vendor, requested, supported }`.

**Managed transaction, not pinned (correction).** Seeds obtain a transaction from the managed owner and
reuse `tx.query`. Pinned execution establishes no atomicity and must not be used to implement `"all"` or
`"document"`.

**Accurate counts (correction).** Counts come from what the database reports: `rowCount` (pg) or
`affectedRows`/`insertId` (mysql2), or an explicit conflict branch decision. `updated` is only reported
when an upsert path actually ran. `verified` exists only when read-back verification was requested; it is
omitted otherwise, never defaulted to zero.

---

## 9. Diagnostics

```ts
// PROPOSED
export type DiagnosticSeverity = "debug" | "info" | "warn" | "error";
export type DiagnosticEvent = {
    severity: DiagnosticSeverity;
    code: NectarineDiagnosticCode;      // stable, enumerable, never message-derived
    vendor: DatabaseVendor;
    operation: DiagnosticOperation;     // connect | query | transaction | migration | seed | diagnostics
    message: string;                    // human-readable, already redacted
    details?: Readonly<Record<string, unknown>>;
    timestamp: string;                  // ISO-8601, library-generated
};
export type DiagnosticHandler = (event: DiagnosticEvent) => void;
```

**Redaction (correction).** `details` is built from a per-code allowlist. Never present by default:
passwords, full connection strings, bound parameter values, row contents, or full SQL text. Binds are
reported as `bindCount`; statements as `statement` kind only; SQL text only under `debug: true` and
truncated. Events are safe to log verbatim.

**Isolation (correction).** Handlers run in `try/catch`. A throw is swallowed, replaced by a single stderr
line, and cannot alter connection, transaction, migration or seed behaviour — the same stance Seltzer
takes for a broken logger.

**Defaults.** `warn`/`error` reach `console.error`; `info`/`debug` are dropped unless `debug: true`.
Silence never hides a change in outcome.

---

## 10. Unified roadmap

Two tracks, one sequence. **Compiler correctness precedes runtime work** (§7 direction).

### Track A — declarative capability and compiler correctness

| Order | Work | Register |
|---|---|---|
| A1 | **Strict declarative validation**: unknown or unsupported query properties rejected with resource, method, query name, and offending key. Normalise supported aliases first. | N07 |
| A2 | LIMIT/OFFSET with validated non-negative integers, or explicit rejection | N02 |
| A3 | Composite primary keys and general CHECK constraints | N04, N05 |
| A4 | Referential actions | N06 |
| A5 | Joins and GROUP BY under a closed grammar with explicit result shapes | N01, N03 |
| A6 | Schema-aware JSON cast inference | N08 |
| A7 | Reviewed re-landing of recovered 0.8.0 capabilities (C3–C6) | P02, P05 |

A1 is first because every other capability is unsafe to add while a declaration can silently compile to
something else. N07's own evidence is the argument: `limit: 5` compiled to `SELECT * FROM products`.

### Track B — API shape

| Phase | Content | Depends on |
|---|---|---|
| B0 | Gate 0 reconciliation (this documentation set) | human approval |
| B1 | Contracts only: error taxonomy, diagnostic types, exported aliases; no behaviour change | B0 |
| B2 | Diagnostics + `inspect()`; adapter errors gain `code` | B1 |
| B3 | `open()` + unified `create*Connection` factories + `withPinnedClient` | B1 |
| B4 | ALS scopes + `transaction()` on Postgres (begin/commit/rollback/unknown) | B3 |
| B5 | Savepoints, nesting rejection, expiry | B4 |
| B6 | `createNectarineRuntime` + `execute`; Mongo named queries through the runtime | B1, C-recovery |
| B7 | `runMigrations` alias + top-level callbacks; `applySeeds` with atomicity | B4 |
| B8 | Deprecations, docs sync, provenance gates, release | B7, PR standard |

**Hard ordering constraints:** B1 before B7 (seeds need real transactions); B4 before B5 and B7; A1 before
A2–A6; no new adapter surface between B1 and B3 (the positional Mongo executor is exactly how that goes
wrong).

**Open scope question (reviewer follow-up, 2026-12-18):** B4 names Postgres only, while the vendor
matrix lists managed transaction ownership as `Proposed` for PostgreSQL and MySQL. Resolve scope before
B4; D-N31 remains proposed.

---

## 11. Acceptance matrix additions (Gate 0 corrections)

Carried forward from the prior matrix, plus:

| # | Scenario | Layer | Assertion |
|---|---|---|---|
| 31 | BEGIN fails before a transaction begins (server/driver confirmation proves no transaction began) | I | `outcome: "notStarted"`, `details.began: false`, no `onRollback`/`onUnknown`; client retired/destroyed, not assumed healthy; adapter usable only through a fresh client |
| 32 | Commit accepted, then connection lost before acknowledgement | I | `unknown`; `onUnknown`; no rollback claim; no retry; no `onCommit` |
| 33 | Rollback fails after handler error | I | original error preserved; rollback error in `suppressed`; outcome `unknown`; `onUnknown` (not `onRollback`); client destroyed; pool has no poisoned idle client |
| 34 | Independent concurrent transactions on one adapter | I | distinct backend PIDs; both commit; no `TX_NESTED` |
| 35 | Transaction inside pinned scope | U | rejected by default; allowed only under `nestedPinnedScope: "allow"` |
| 36 | Expired client after settle | U/I | `TX_CLIENT_EXPIRED`; driver never receives the query |
| 37 | Seed `"all"` fails at record N | I | zero rows from the run; counts in the error are exact |
| 38 | Seed `"none"` on MongoDB | I | partial state reported; no unsupported atomicity claim |
| 39 | Diagnostic handler throws during commit | U | outcome unchanged; one stderr line; no rollback |
| 40 | Diagnostic redaction | U | no password, connection string, binds, or SQL text in any default event |
| 41 | Timeout precedence | U/T | transaction timeout overrides policy; no second acquisition knob exists |
| 42 | Mongo named CRUD without transactions | I | writes succeed; `transaction` absent; no implicit atomicity documented |
| 43 | Compiler rejects unknown keys (A1) | U | resource, method, query, key named in the error; no SQL emitted |
| 44 | Published surface preserved | T/C | every pre-0.9 export still resolves, including positional Mongo functions |
| 45 | BEGIN result is ambiguous (timeout/connection loss) | I | `outcome: "unknown"`; `onUnknown`; never `rolledBack`; client destroyed; no retry |
| 46 | Validation or acquisition fails before BEGIN is emitted | U/I | `outcome: "notStarted"`; `phase: "validate"` or `"acquire"`; no transaction callbacks; no BEGIN sent |
| 47 | Failed BEGIN connection health is not assumed | I | client destroyed/retired unless driver contract proves a clean idle session; never returned to pool on an error response alone |

---

## 12. Blockers

| ID | Blocker |
|---|---|
| B0-1 | Release-branch content must reach `master` by an approved mechanism without disturbing the 75 working-tree entries present at R1 |
| B0-2 | 0.8.0 `gitHead` permanently unreachable — recorded exception |
| B0-3 | `N09`/`N10` original text unavailable |
| B0-4 | Published 0.8.0 shipped with live MySQL/MongoDB gates open; R1 disposable integration now passes for PostgreSQL/MySQL/MongoDB, but that is post-release evidence and does not retroactively release-qualify 0.8.0 |
| B0-5 | `v1/libraries` asserts nectarine `1.0.0` |
| B0-6 | No tags for 0.2.0–0.8.0 |
| B0-7 | `master` release-gate doc cites 0.4.0 |
| B0-8 | **CLOSED at Gate 0-R3:** fresh Windows build matches published 0.8.0 `dist` 87/87 byte-identical; committed `dist` matches content after EOL normalization (29 byte-identical, 58 EOL-only) (action R6) |
| B0-9 | **CLOSED at Gate 0-R3 (2026-12-18):** `yarn.lock` reconciled with tracked workspace manifests; fresh-checkout `yarn install --immutable` passes |
| B0-10 | **CLOSED for clean-checkout reproducibility at Gate 0-R3:** `src/compiler/no-hardcoded-sql.test.ts` scans tracked fixture `src/compiler/__fixtures__/miamakes-store/`; full suite 17/17 files, 215/215 tests without MiaMakes. Consumer coverage limitation remains open as **F-R3-01** |
| F-R3-01 | Tracked-fixture guard does not cover live Mia Makes source; application conformance remains an open engineering-assurance finding (see `r3/05`) |
