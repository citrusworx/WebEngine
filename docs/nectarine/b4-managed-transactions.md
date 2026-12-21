# B4 — Managed transactions on Postgres

**Status:** implemented, validated against unit fakes and a disposable live database; not published.
**Scope:** B4 of the unified roadmap (`reconciliation/05-architecture-contracts.md` §10): per-adapter
`AsyncLocalStorage` scopes and `PgSql.transaction()` with proven outcomes.
**Authority:** D1–D5 approved at the B4 design review on 2026-12-21; D-N18/Q3 (`onUnknown`).

---

## 1. Approved decisions

| # | Decision |
|---|---|
| D1 | A handler error rejects with the **original error**; begin/commit/acquire failures reject a `TransactionError` |
| D2 | An `onCommit` failure rejects `NECTARINE_TX_AFTER_COMMIT_FAILED` with `committed: true` |
| D3 | No `savepoint` method until B5 |
| D4 | No `timeoutMs` until vendor behaviour is verified (D-N19) |
| D5 | `NECTARINE_TX_ACQUIRE_FAILED` added for failures that never reached `BEGIN` |

## 2. What was added

| File | Content |
|---|---|
| `src/contracts/transaction.ts` | `TransactionOptions<T>`, `TransactionClient` |
| `src/contracts/errors.ts` | `NECTARINE_TX_ACQUIRE_FAILED` |
| `src/transactions/scopes.ts` | Per-adapter `WeakMap<object, AsyncLocalStorage<ExecutionScope>>`, `assertNoNestedScope`, scope factories |
| `src/transactions/managed.ts` | `runManagedTransaction`, `beginStatement`, `TransactionClientHandle` |
| `src/adapters/pg/pgz.ts` | `PgSql.transaction(options)`; `withPinnedClient` now runs inside a pinned scope |

## 3. Outcome rules as implemented

| Situation | Outcome | Callback | Rejection |
|---|---|---|---|
| handler succeeds, COMMIT acknowledged | `committed` | `onCommit(result, context)` | handler result |
| handler throws, ROLLBACK acknowledged | `rolledBack` | `onRollback(failure, context)` | original handler error |
| handler throws, ROLLBACK fails | `unknown` | `onUnknown` (E-6) | original error; rollback error in `suppressed` |
| COMMIT throws or connection dies | `unknown` | `onUnknown` | `TransactionError`, `committed: false` |
| BEGIN throws | `rolledBack`, `began: false` | none | `TransactionError` |
| acquire throws | `rolledBack`, `began: false` | none | `TransactionError` |
| `onCommit` throws | `committed` | — | `AFTER_COMMIT_FAILED`, `committed: true` |

Ordering: the scope settles **before** release and before callbacks; release happens exactly once; the
client is destroyed (`release(true)`) when the session is suspect (failed commit, failed rollback). A
lifecycle callback that throws is appended to `suppressed` and never replaces the rejection. Callbacks
A throwing `release` cannot change a proven outcome: the error is contained, because a committed
transaction whose client fails to return is still committed.

never receive the client. A `TransactionClient` used after settlement throws
`NECTARINE_TX_CLIENT_EXPIRED` without reaching the driver.

BEGIN statements: `BEGIN ISOLATION LEVEL READ COMMITTED | REPEATABLE READ | SERIALIZABLE`, with
` READ ONLY` appended when requested.

## 4. Nesting and pinned scopes (Q5)

`transaction()` and `withPinnedClient()` both call `assertNoNestedScope(this)` before acquiring anything.
An active inherited scope on the same adapter raises `NECTARINE_TX_NESTED` with
`details.reason: "nested-transaction"` or `"pinned-scope"`. Sibling scopes are independent: two
`transaction()` calls started without awaiting each other both proceed, with separate pooled clients.
A settled scope does not block, so a detached continuation cannot deadlock later work.

`withPinnedClient` now establishes a pinned scope for the duration of its handler. Transactions inside it
are rejected by default; there is no allow policy yet (B5).

## 5. Validation

- `typecheck` clean; `build` clean; 74 built files equal committed `dist` (PR-5 PASS).
- `src/transactions` — **17/17** (12 engine, 5 scope).
- Postgres adapter suite — **34/34**, including nested rejection, pinned rejection and sibling
  transactions.
- Full suite — **232 pass / 24 fail**, the same Blackwater fixture failures (no tracked
  `apps/blackwatersound` at `HEAD`).
- Provenance gate — PR-5 and PR-8 PASS; PR-2, PR-3, PR-4 fail on the repository's known defects.

### Live database check (disposable, local)

Postgres 17 container on `127.0.0.1:55433`, removed after the run. Result:

```json
{
  "commit": true,
  "rollbackRejected": true,
  "rollback": true,
  "readOnlyBlocked": true,
  "serializable": true,
  "nestedRejected": true,
  "inspect": { "vendor": "postgres", "connected": true, "pool": { "total": 1, "idle": 1, "waiting": 0 } }
}
```

The check inserted and committed a row, verified that a thrown handler left no row and reported
`rolledBack`, confirmed a `READ ONLY` transaction cannot insert, confirmed `SERIALIZABLE` is accepted,
and confirmed nested rejection against a real server.

## 6. Limitations

1. **Savepoints** (`tx.savepoint`) are B5; nothing advertises partial rollback yet.
2. **No statement timeout.** `timeoutMs` is deliberately absent (D-N19).
3. **MySQL and MongoDB have no `transaction()`.** Absence, not a stub, per D-N14's rule.
4. **No transaction diagnostics codes.** Outcomes are observable through errors and callbacks; adding
   `NECTARINE_TX_*` diagnostic events is a later decision.
5. **Concurrent statements on one client have no defined interleaving**, as documented in the contracts.
6. **The live check is not an automated test.** It was run manually against a disposable container and
   is not part of `yarn test`.

**Next action.** B5: savepoints, the `nestedPinnedScope: "allow"` policy, expiry coverage, and the
remaining transaction acceptance items 34–36.

