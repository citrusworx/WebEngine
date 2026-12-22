# A1 — Strict declarative validation

**Status:** implemented, validated; not published.
**Scope:** A1 of the unified roadmap (`reconciliation/05-architecture-contracts.md` §10): unknown or
unsupported query properties rejected with resource, method, query name and offending key; supported
aliases normalised first. Widened to schema YAML by D-N31 (N12).
**Authority:** N07, N11, N12; D-N28/D-N31.

---

## 1. What is rejected now

| Layer | Rejected | Previously |
|---|---|---|
| Canonical query (top level) | any key outside the method's set — `limit`, `offset`, `join`, `joins`, `groupBy`, `group_by`, `having`, `count` | silently dropped; `limit: 5` compiled to `SELECT * FROM products` |
| Blackwater query (top level) | any key outside the method's set, e.g. `limit`, `join` | silently dropped |
| Canonical `insert` object | any key outside `into`, `columns`, `values`, `onConflict` — including `set` | `set` was ignored |
| `exists` object | any key outside `from`, `where` | ignored |
| Schema model | any key outside `table`, `fields`, `indexes`, `collection` — including `constraints` | ignored; a lost CHECK is worse than an error |
| Schema field (object form) | any key outside the supported set — including `values`, `required`, typos | ignored |
| Schema index | any key outside `name`, `columns`, `unique` | ignored |

Messages name the location, for example:

```
Query product.get.bySku: unknown property "limit"
Model Thing: unknown properties ["constraints"]
Field status: unknown properties ["values"]
Index idx: unknown properties ["bogus"]
```

Direct `compileQuery` calls without a resource context say `Query: unknown property "limit"`.

## 2. What is deliberately not validated here

- **`where` and `orderBy` expression nodes** keep their own grammar; A1 does not second-guess them.
- **`onConflict` keys** were already strict in `compileOnConflict` (`Unknown onConflict key: …`), so the
  validator recognises `onConflict` but leaves its contents to that check, preserving the clearer message.
- **`collection`** is a recognised model key because MongoDB schemas use it; execution is still refused
  until A7.
- **Aliases are normalised first.** Blackwater `fields`/`table`/`type` and `read`→`get` remain accepted;
  the allowed set is chosen after the dialect and method are resolved.

## 3. Compatibility consequences

Two shipped sample models now fail loudly, and both were already wrong:

- `models/blog/post/sql.yml` declares `insert.set`; `compileInsert` reads `insert.columns`, so `set` was
  never honoured.
- `models/blog/post/schema.yml` uses `required` and `type: enum` with `values`, and `default: {fn: uuid_v4}`;
  it failed before A1 for the default and now also for the ignored keys.

Failing is the intended outcome: a declaration that cannot compile to what it says must not compile to
something else.

## 4. Validation

- `typecheck` clean; `build` clean.
- New `validate.test.ts` — **8/8**: canonical and Blackwater unknowns, contextual message, all supported
  shapes still compiling, nested insert/exists, schema model/field/index keys, previously-ignored field
  options, and enum/index forms unaffected.
- `compiler.ops` — 33/33 unchanged; one existing expectation (`only valid on INSERT`) was preserved by
  recognising `onConflict` rather than rejecting it early.
- Full suite — **286 pass / 24 fail**, the same Blackwater app-fixture failures (no tracked
  `apps/blackwatersound` at `HEAD`).

## 5. Limitations

1. `where` / `orderBy` inner keys are not covered by A1.
2. `compileQuery` called directly has no resource name; only `buildQuery` produces the full location.
3. No diagnostic event for a rejected declaration; it throws `QueryCompileError` / `SchemaCompileError`.
4. A2–A6 remain unimplemented: rejecting `limit` is not compiling it.

**Next action.** Release reconciliation (PR-2/PR-3), then A2.
