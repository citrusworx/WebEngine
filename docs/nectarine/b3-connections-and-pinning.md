# B3 — Unified connections, `open()`, pinned clients and remaining adapter diagnostics

**Status:** implemented, validated, not published.
**Scope:** B3 of the unified roadmap (`reconciliation/05-architecture-contracts.md` §10): `open()` plus
unified `create*Connection` factories, `withPinnedClient`, and the MySQL/Mongo diagnostics deferred from
B2.
**Authority:** D-N05 (`withPinnedClient` is the name), Q5, review errata E-8 and E-9.

---

## 1. What was added

| Area | Change |
|---|---|
| Contracts | `ConnectionPoolOptions`, `NectarineConnectionOptions`, `QueryFn`, `PinnedClient`, `WithPinnedClientOptions`; `AdapterOptions` gains `pool` |
| Lifecycle | `open(): Promise<void>` on `PgSql`, `MysqlSql` and `Mngz` — connect and discard the driver handle |
| Factories | `createPgConnection`, `createMysqlConnection`, `createMongoConnection`, on their adapter subpaths |
| Pinning | `PgSql.withPinnedClient({ handler })` — one client, no transaction |
| Diagnostics | MySQL and MongoDB emit connect, connect-failed and disconnect events; MySQL also emits query-failed |

## 2. Behaviour, precisely

- **Pool defaults are unchanged.** With no `pool` option the driver sees exactly what it saw before:
  Postgres `max: 10`, `idleTimeoutMillis: 30_000`, `connectionTimeoutMillis: 5_000`; MySQL and MongoDB
  receive the one-argument calls their existing tests assert. Pool sizing is applied only when asked for
  (`connectionLimit`/`idleTimeout`/`connectTimeout` for MySQL; `maxPoolSize`/`maxIdleTimeMS`/
  `connectTimeoutMS` for MongoDB).
- **`withPinnedClient` issues no `BEGIN`, `COMMIT` or `ROLLBACK`.** It checks out one client, hands the
  handler a `query` function and `driver()` returning the raw client, and releases in `finally`. That is
  the N09 distinction expressed as code: the handler owns session state, the adapter owns release.
- **`driver()` is not a transaction.** Nothing prevents a caller from running `BEGIN` through it; the
  contract says they own session state, not transaction boundaries.
- **`withTransaction` is untouched.** Its tests still pass, including client release on throw.
- **Factories are subpath-only.** `package-exports.test.ts` now asserts that `createPgConnection`,
  `createMysqlConnection` and `createMongoConnection` are `undefined` at the package root, enforcing E-9.
- **Connect failures keep object identity.** The MySQL and MongoDB tests assert `rejects.toBe(failure)`;
  the emitter observes the failure and rethrows the original error.

## 3. Validation

- `typecheck` clean; `build` clean.
- Affected suites (`adapters`, `contracts`, `diagnostics`, `package-exports`) — **108/108**.
- Full suite — **211 pass / 24 fail**, the same 24 Blackwater fixture tests that resolve
  `apps/blackwatersound/...` (zero tracked files at `HEAD`).
- Provenance gate, full run: **PR-5 PASS** (68 built files equal committed `dist`), **PR-8 PASS** after
  recording five new contract names and three new factories in the snapshot. PR-2, PR-3 and PR-4 still
  fail on the repository's real defects.
- PR-8 first reported the additions and passed before the snapshot was updated, which is the intended
  behaviour: removals fail, additions are reported.

## 4. Limitations and open items

1. **No statement policies yet.** `policies.statementTimeoutMs` and `nestedPinnedScope` stay out of the
   contracts until B4/B5 can honour them (D-N19 keeps timeouts gated).
2. **No `onConnect`/`onDisconnect` callbacks.** They arrive with the managed lifecycle in B4; adding them
   now would create inert options.
3. **Pinning is Postgres-only.** MySQL's `getConnection` and MongoDB's client could support it, but no
   contract or test needs it yet; B5's nesting rules should be designed with it.
4. **Nested transactions inside a pinned scope are not rejected yet.** Q5's rule needs the
   `AsyncLocalStorage` scope in B4; until then `withPinnedClient` is a pinning primitive, not a guard.
5. **MySQL and MongoDB still emit no query-failed event for MongoDB**, whose named-query execution lands
   in B6.

**Next action.** B4: `AsyncLocalStorage` scopes and a managed `transaction()` on Postgres with
begin/commit/rollback/unknown outcomes.
