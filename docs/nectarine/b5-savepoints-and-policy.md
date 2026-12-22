# B5 — Savepoints and the pinned-scope policy

**Status:** implemented, validated against unit fakes and a disposable live database; not published.
**Scope:** B5 of the unified roadmap (`reconciliation/05-architecture-contracts.md` §10): savepoints,
`nestedPinnedScope: "allow"`, expiry coverage, acceptance items 34–36.

---

## 1. What was added

| Area | Change |
|---|---|
| Contracts | `SavepointClient`, `SavepointOptions<T>`; `TransactionClient.savepoint`; `ConnectionPolicies`; `AdapterOptions.policies` |
| Engine | `requireSavepointName`, savepoint execution with generated or validated names |
| Scopes | `assertNoNestedScope(owner, { allowPinnedScope })`; the policy never permits transaction-in-transaction |

## 2. Savepoint semantics

| Situation | SQL | Callback | Rejection |
|---|---|---|---|
| handler succeeds | `SAVEPOINT n` … `RELEASE SAVEPOINT n` | — | handler result |
| handler throws | `SAVEPOINT n` … `ROLLBACK TO SAVEPOINT n` … `RELEASE SAVEPOINT n` | `onRollback({ outcome: "rolledBack", phase: "rollback" })` | original handler error |
| `ROLLBACK TO` throws | — | `onRollback({ outcome: "unknown" })` | `TransactionError`, `TX_ROLLBACK_FAILED`, `outcome: "unknown"` |
| transaction settles | — | — | savepoint client throws `TX_CLIENT_EXPIRED` |

- Names default to `sp_1`, `sp_2`, … per transaction and never collide with a name already used in that transaction. An explicit name must match
  `[A-Za-z_][A-Za-z0-9_]{0,62}`; anything else throws `NECTARINE_CONFIG_INVALID` **before** any SQL is
  emitted, so `"x; DROP TABLE t"` is rejected rather than interpolated.
- The `RELEASE` after a successful `ROLLBACK TO` is best-effort: the partial rollback has already
  happened, and a failing release must not turn a rolled-back savepoint into an unknown outcome.
- A failed `ROLLBACK TO` means the session is suspect. The savepoint reports `unknown`; the outer
  transaction then follows its own rules (handler error → rollback → possibly `unknown` again).
- Savepoints nest: the savepoint client is the ordinary transaction client scope, so a handler may open
  another savepoint.

## 3. The allow policy, stated precisely

`createPgAdapter(credentials, { policies: { nestedPinnedScope: "allow" } })` permits `transaction()` to
start while a pinned scope is open. It does **not** share the pinned client: the transaction acquires its
own pooled client, so the two are independent sessions that merely coexist in one async context. That is
the safer reading of "allow", and it is asserted by a test that counts two pooled clients.

Nesting two transactions is rejected regardless of policy. An active transaction scope still blocks
`withPinnedClient` as well.

## 4. Validation

- `typecheck` clean; `build` clean; 74 built files equal committed `dist` (PR-5 PASS).
- `src/transactions` — **27/27** (savepoint success, partial rollback, invalid name, failed rollback,
  savepoint expiry, name reuse, plus the B4 outcome suite).
- Postgres adapter suite — **35/35**, including the allow-policy case.
- Full suite — **241 pass / 24 fail**, the same Blackwater fixture failures.
- Provenance gate — PR-5 and PR-8 PASS; PR-2/PR-3 FAIL on the known version and changelog defects;
  PR-4 FAIL only because the change was not yet committed.

### Live database check (disposable, local)

Postgres 17 on `127.0.0.1:55433`, removed after the run. Inside one transaction: insert `a`, open a
savepoint, insert `b`, throw, catch, then insert `c`, commit.

```json
{
  "rows": ["a", "c"],
  "partialRollback": true,
  "onRollback": true,
  "rejectsBadName": true,
  "tableIntact": true
}
```

`b` is absent and `a`/`c` survive, which is only possible if the server really rolled back to the
savepoint. The hostile name was rejected with `NECTARINE_CONFIG_INVALID` and the table remained intact.

## 5. Limitations

1. **Savepoint depth is unbounded but unmeasured**; each savepoint costs a round trip and a name.
2. **No transaction or savepoint diagnostic events.** Outcomes are visible through errors and callbacks.
3. **The allow policy is per adapter**, not per call. A narrower per-call opt-in would be a new decision.
4. **The live checks are manual** and not part of `yarn test`.
5. **MySQL and MongoDB still have no transaction surface**, by decision.

**Next action.** B6: `createNectarineRuntime` and `execute`, with Mongo named queries routed through the
runtime.
