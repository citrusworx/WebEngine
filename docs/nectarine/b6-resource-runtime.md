# B6 — Driver-free resource runtime

**Status:** implemented, validated against unit tests and a disposable live database; not published.
**Scope:** B6 of the unified roadmap (`reconciliation/05-architecture-contracts.md` §10):
`createNectarineRuntime` and `execute`.
**Authority:** the B6 dependency is B1 plus **C-recovery**. C-recovery is A7 work, which is Track A and
not authorized, so this phase implements the SQL runtime and refuses MongoDB execution explicitly.

---

## 1. The C-recovery constraint, stated first

`Mngz.runNamedQuery` and `executeMongoQuery` exist only on the unmerged release branch. They were
recovered in Gate 0 (C1, C2) but not re-landed; A7 owns that review. B6 therefore does **not** pretend to
execute MongoDB resources.

A resource is treated as MongoDB-shaped when any model declares `collection` rather than `table`. Such a
resource raises:

```
NECTARINE_RUNTIME_UNSUPPORTED: Resource "thing" is MongoDB-shaped; collection execution requires the
recovered executor (C-recovery, A7)
```

That is a **temporary guard**, not a design position. When A7 lands, the runtime gains the Mongo strategy
and this guard is deleted.

## 2. What was added

| Area | Change |
|---|---|
| Contracts | `ResourceExecuteArgs`, `ResourceHandler`, `NotImplementedResult`, `NectarineRuntime`, `CreateNectarineRuntimeOptions` |
| Runtime | `src/runtime/index.ts` — filter → named handler → catch-all → compile → execute |
| Errors | `NECTARINE_RUNTIME_UNSUPPORTED` |
| Exports | `createNectarineRuntime` on the package root (driver-free, unlike adapter factories) |

## 3. Semantics

- **Method aliasing:** `read` resolves to `get` through the compiler's own `resolveCrudMethod`.
- **Precedence:** `filter` (false ⇒ unbound) → `handlers["resource.method.Name"]` → `execute` catch-all →
  compiled SQL. A handler wins even when the resource or query is not declared, which is what makes
  handler-only resources possible.
- **Unbound calls:** the default throws `NECTARINE_QUERY_INVALID` with resource, method and name. With
  `unbound: "notImplemented"` the call returns
  `{ status: "notImplemented", resource, method, name }` instead of throwing, so a host can degrade
  deliberately rather than catch a message.
- **Unknown resource** raises `NECTARINE_CONFIG_INVALID`; an unsupported method name likewise.
- **`inspect()` delegating:** a runtime has no driver, so it cannot know a vendor. `inspect()` calls the
  `inspect` source supplied at creation; without one it raises `NECTARINE_CONFIG_INVALID` rather than
  inventing `{ connected: true }`.

## 4. Validation

- `typecheck` clean; `build` clean.
- `src/runtime` — **11/11**: compilation and execution, `read` alias, named-handler precedence,
  catch-all, filter unbound, notImplemented sentinel, Mongo guard, unknown resource/method, `inspect`
  delegation and refusal, and a real `NectarineConfig` source.
- Package export suite passes with `createNectarineRuntime` asserted on the root and adapter factories
  still absent.
- Full suite — **254 pass / 24 fail**, the same Blackwater fixture failures.

### Live database check (disposable, local)

Postgres 17 on `127.0.0.1:55433`, removed after the run. Two rows inserted with `db.query`; the runtime
compiled and executed a parameterized `byId` query and an unparameterized `all` query through
`method: "read"`.

```json
{ "byId": true, "readAlias": true, "inspect": true, "refusesMongo": true }
```

## 5. Limitations

1. **MongoDB execution is absent** until A7; the guard is temporary.
2. **`inspect()` requires a source.** No `vendor` is inferred.
3. **No runtime diagnostic events.** The `onDiagnostic` option was deliberately not added; B2's emitter
   belongs to adapters, and a second sink here would need its own codes.
4. **`filter` is a whole-runtime gate**, not per-handler. Per-call policy is a later decision.
5. **Handler keys are strings**, so a typo produces an unbound call rather than a compile error.

**Next action.** B7: `runMigrations` alias with top-level callbacks and `applySeeds` with atomicity.
