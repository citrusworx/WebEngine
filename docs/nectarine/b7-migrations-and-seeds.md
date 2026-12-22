# B7 — Migrations callbacks and seeded data

**Status:** implemented as two phases (B7a migrations, B7b seeds); validated against unit tests and a
disposable live database; not published.
**Scope:** B7 of the unified roadmap (`reconciliation/05-architecture-contracts.md` §10).
**Authority:** the split and the seed ownership model were approved at the B7 design review on
2026-12-21.

---

## 1. B7a — `runMigrations`

`runMigrations` is the canonical name; `applyMigrations` remains a direct alias so every existing caller
keeps working. `RunMigrationsOptions` aliases `ApplyMigrationsOptions`.

Two additive options:

```ts
onMigrationApplied?: (version: string) => void;
onMigrationSkipped?: (version: string) => void;
```

**They fire after the run returns**, driven by the authoritative result lists, never mid-flight. On
Postgres the run executes inside a transaction, so a per-step "applied" event fired before commit could
announce a migration that a later failure rolls back. A throwing callback is isolated to one stderr line
and cannot change a migration that already committed.

There is deliberately no `onMigrationStart`: without hooks inside the transaction it could not be
truthful.

## 2. B7b — seeds

**No seed implementation was recovered.** `seed` existed only as `fallback.seed` config and a diagnostic
operation name; the release branch has zero seed files. The contract below is new, approved at design
review, and is not presented as recovered behaviour.

### Shape

```ts
type SeedDocument = {
    name: string;
    table: string;
    columns: readonly string[];                 // explicit order
    records: readonly Readonly<Record<string, unknown>>[];
    conflict?: "none" | "skip";
};
```

Every record must carry exactly the declared columns: a missing key would bind `undefined`, an extra key
is almost always a typo. Duplicate document names are refused before any SQL.

### SQL ownership

`compileSeedInsert` in the compiler emits one parameterised multi-row INSERT with validated, quoted
identifiers. Seeds never carry hand-written statements, and values stay bound.

`conflict: "skip"` emits Postgres `ON CONFLICT DO NOTHING` and is **refused on MySQL**: `INSERT IGNORE`
would also hide truncation and constraint errors. MySQL seeds therefore support `conflict: "none"` only.

### Atomicity

| `atomic` | Behaviour | Requirement |
|---|---|---|
| `all` (default) | one managed transaction across every document | `transaction(work)` |
| `document` | one managed transaction per document | `transaction(work)` |
| `none` | autocommit; partial state reported | explicit request |

A level the host cannot honour raises `NECTARINE_SEED_ATOMICITY_UNSUPPORTED`; there is no silent
downgrade. `execute.withTransaction` is **not** reused for this — it pins without issuing `BEGIN` (N09).
The host wires `transaction: (work) => adapter.transaction({ name: "seed", handler: (tx) => work(tx.query) })`.

### Counts and callbacks

Counts come from what the database reports (`rowCount` or `affectedRows`); an executor that reports
neither is refused rather than guessed. With `conflict: "skip"`, `skipped = records - inserted`.

`onSeedStart` fires before each document; `onSeedApplied`/`onSeedSkipped` fire **after the whole run
succeeds**, so a rolled-back `all` run announces nothing. A failure calls `onSeedFailed` for the failing
document and throws `SeedRunError` carrying the entries that survived (always empty under `all`,
partial under `none`).

### Handlers

`handlers[name]` replaces SQL for one document and returns the counts it can prove. Self-reported counts
are the handler's claim, not the library's measurement.

## 3. Validation

- `typecheck` clean; `build` clean.
- Migrate suite **15/15** (alias identity, callback order, no callbacks on failure, callback isolation).
- Seed suites **19/19** (compiler SQL, conflict rules, atomicity, partial state, handlers, validation,
  Mongo refusal, callback isolation).
- Full suite — **278 pass / 24 fail**, the same Blackwater fixture failures.

### Live database check (disposable, local)

Postgres 17 on `127.0.0.1:55433`, removed after the run.

```json
{
  "inserted": true,
  "rowCount": true,
  "skipCounts": true,
  "stillThree": true,
  "failureReported": true,
  "rolledBack": true
}
```

Three rows inserted; a rerun with `conflict: "skip"` reported `inserted: 0, skipped: 3` and left three
rows; an `atomic: "all"` run whose second document targeted a missing table threw `NECTARINE_SEED_FAILED`
and left the row count at three — the first document's rows were rolled back.

## 4. Limitations

1. **No `verify`.** The contract makes it optional; truthful read-back needs key columns, and total-row
   deltas lie under `conflict: "skip"`. Deferred by decision.
2. **No MySQL `conflict: "skip"`.** Deliberate; a safe MySQL upsert needs a declared unique key.
3. **Seeds are SQL-only.** `vendor: "mongodb"` is refused until A7.
4. **Handler counts are self-reported.**
5. **No seed diagnostics events.** Outcomes are visible through entries, callbacks and errors.
6. **`compileSeedInsert` is new compiler surface**, not recovered source.

**Next action.** Release work, or A7 (C-recovery re-landing) to unlock MongoDB execution and seeds.
