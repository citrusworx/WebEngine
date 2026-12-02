# Native CMS and Persistence

After transfer — or instead of WordPress — KiwiPress is a small in-process CMS: `NectarineStore` plus `NativeCollection`.

Source: `packages/kiwipress/src/cms/`.

Related: [Transfer](./kiwipress-transfer.md), [Normalization](./kiwipress-normalize.md).

## Facade

```ts
const kiwi = KiwiPress.connect({
  mode: "nectarine", // or "wordpress" when url is set
  persistence: createFilePersistence("./data/kiwipress-cms.json"),
  store: existingStore // optional share
});

await kiwi.ready();   // hydrate from persistence once
kiwi.mode;            // "wordpress" | "nectarine"
kiwi.native.posts;    // NativeCollection
kiwi.store;           // NectarineStore
await kiwi.persist(); // flush
kiwi.promote();       // mode = nectarine, same instance
kiwi.useWordPress();  // mode = wordpress; throws if no WP clients
kiwi.toNectarine();   // new KiwiPress, mode nectarine, shared store
```

Default `mode` is `"wordpress"`, which requires `url` or `WP_URL`. `mode: "nectarine"` does not.

`ready()` is idempotent per adapter: `hydrate` no-ops if already hydrated. Switching persistence via `store.usePersistence` resets that flag.

## `NectarineStore`

In-memory buckets for the built-in `CmsCollection`s, including `media`, plus registered custom type slugs.

| Method | Behavior |
|---|---|
| `list(collection)` | shallow copy of the bucket |
| `get(collection, id)` | id compared as string |
| `findBySlug(collection, slug)` | first matching slug |
| `upsert(record)` | replace or push; forces `source.cms = "nectarine"`; collection must be registered |
| `remove(collection, id)` | returns whether anything was removed |
| `listTypes` / `getType` / `registerType` / `updateType` / `removeType` | native CPT definitions |
| `document()` | `{ collections, types }` |
| `snapshot()` | built-in buckets plus custom type buckets |
| `replace(partial)` | missing built-ins become `[]`; extra CPT keys are kept when valid |
| `replaceDocument` | types + collections |
| `clear()` | empty buckets and type definitions |
| `usePersistence(adapter)` | attach `CmsPersistence` |
| `hydrate()` | `load()` once; ignore `null` |
| `flush()` | queued `save(document())`; no-op without adapter |

Each `NectarineStore` serializes its saves and takes the current snapshot when a queued save starts. Native mutations change memory before they queue the save. If saving fails, the caller receives the error and the in-memory change stays applied. Inspect the store before retrying a write. A later `await kiwi.persist()` can save the current snapshot once the adapter is working again.

`GET /__kiwipress/cms` reports `kiwi.store.persistenceKind`: `memory` | `file` | `postgres` | `custom`.

## Native custom content types

The native registry is **Emerging**. It adds named collections that use the shared `ContentRecord` shape and the `NativeCollection` methods.

```ts
await kiwi.ready();
kiwi.store.registerType({
  slug: "recipe",
  label: "Recipes",
  singular: "Recipe",
  statuses: ["draft", "review", "published"],
  fields: ["title", "slug", "status", "meta"]
});
await kiwi.native.collection("recipe").create({
  title: "Apple pie",
  status: "review",
  meta: { servings: 8 }
});
```

- Registration trims and lowercases the slug. It must start with a letter and contain at most 63 letters, digits, hyphens, or underscores. Built-in and reserved slugs are unavailable. A registered slug stays fixed when its definition changes.
- `fields` selects from `title`, `slug`, `status`, `content`, and `meta`. Both `fields` and `statuses` are definition metadata. Native writes use the [shared write field list](#create-fields-actually-copied) and accept nonblank status strings outside the configured list. Pass custom values explicitly inside `meta`.
- Direct registry calls change memory. Call `await kiwi.persist()` after a definition change when you want to save it without an item mutation. Gateway type mutations attempt to save automatically. Removing a type deletes its native items as well as its definition.
- The library can explicitly import a WordPress CPT by REST base into an existing or newly registered native collection. That import reads the source and copies items into KiwiPress. It leaves WordPress definitions and records untouched. The gateway transfer endpoint accepts built-in collections only. See [Import a WordPress custom post type](./kiwipress-transfer.md#import-a-wordpress-custom-post-type).

## `NativeCollection`

```ts
kiwi.native.posts;
kiwi.native.pages;
kiwi.native.users;
kiwi.native.categories;
kiwi.native.tags;
kiwi.native.comments;
kiwi.native.collection("recipe"); // registered CPT slug
```

Each method hydrates first.

| Method | Returns | Notes |
|---|---|---|
| `getAll()` | `ContentRecord[]` | |
| `getById(id)` | `ContentRecord \| undefined` | |
| `getBySlug(slug)` | `ContentRecord \| undefined` | |
| `create(data)` | `ContentRecord` | then `flush` |
| `update(id, data)` | `ContentRecord` | throws if missing; then `flush` |
| `delete(id)` | `boolean` | then `flush` |

### Create fields actually copied

`create` accepts `WordPressPayload | Partial<ContentRecord>` but only reads:

- `id` — string or number, else `crypto.randomUUID()`
- `title` — string, else `"Untitled"`
- `content` — string, else `""`
- `slug` — string, else slugified title (`[^a-z0-9]+` → `-`)
- `status` — see below
- `authorId` — **only if already a string** (a numeric WordPress `author` is ignored)
- `featuredImage` — **only if already a string**
- `meta` — shallow copy of a non-array object, else `{}`

The collection comes from the native collection used for the call. KiwiPress sets the source to `{ cms: "nectarine", id }` and generates `createdAt` and `updatedAt`. Extra payload keys are ignored, including WordPress `author` and `featured_media`.

A WordPress REST field such as `title: { rendered: "Hello" }` triggers the `"Untitled"` fallback, and the same shape for `content` produces an empty string. Use [transfer](./kiwipress-transfer.md) for imports, or pass a normalized record directly to `store.upsert()` and call `store.flush()` to save it with a persistence adapter.

### Update fields actually copied

`update` patches `title`, `content`, `slug`, and `status` from string values. It shallow-merges a `meta` object into the existing metadata, replacing values at matching keys. Omitted fields, non-string text values, and other payload keys leave the stored fields as they were, including `authorId` and `featuredImage`. KiwiPress refreshes `updatedAt`.

### Native status

`publish` maps to `published`. Other nonblank strings are trimmed and stored, including custom type statuses. Missing, blank, or non-string values use the fallback (`draft` on create, the existing status on update).

### Example: Create and update a native post

Run this example as a Node.js ES module with `@citrusworx/kiwipress` installed. It uses the in-memory store and a sample WordPress REST response.

```js
import assert from "node:assert/strict";
import { KiwiPress, normalizeWordPressItem } from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({ mode: "nectarine" });
const posts = kiwi.native.posts;

const post = await posts.create({
  title: "Launch notes",
  content: "<p>First draft.</p>",
  authorId: "editor-7",
  meta: { section: "news", reviewed: false }
});

const updated = await posts.update(post.id, {
  status: "publish",
  meta: { reviewed: true }
});
assert.equal(updated.status, "published");
assert.equal(updated.authorId, "editor-7");
assert.deepEqual(updated.meta, { section: "news", reviewed: true });

const wordpressPost = {
  id: 42,
  slug: "imported-notes",
  title: { rendered: "Imported notes" },
  content: { rendered: "<p>Originally published in WordPress.</p>" }
};

// A REST response passed directly to native create uses the native fallbacks.
const direct = await posts.create(wordpressPost);
assert.equal(direct.title, "Untitled");
assert.equal(direct.content, "");

// Normalize the REST response and upsert it under the same ID.
kiwi.store.upsert(normalizeWordPressItem("posts", wordpressPost));
const imported = await posts.getById(42);
assert.equal(imported?.title, "Imported notes");
assert.equal(imported?.content, "<p>Originally published in WordPress.</p>");
```

## Persistence interface

```ts
interface CmsPersistence {
  readonly kind?: "file" | "postgres" | "memory" | "custom";
  load(): Promise<CmsDocument | CmsSnapshot | null>;
  save(document: CmsDocument): Promise<void>;
}
```

`kind` is optional; missing → reported as `custom` when attached, `memory` when none.

`normalizeDocument` reads `{ types, collections }` and still accepts a flat / collections-only snapshot (types become `[]`). Invalid items are dropped. Load of a missing file returns `null` (empty store). Corrupt JSON throws.

### File

```ts
createFilePersistence("./data/kiwipress-cms.json");
```

The adapter resolves the path and reads UTF-8 JSON. A missing file loads as `null`. Saves write a temporary file beside the snapshot and rename it over the destination. The [unreleased file adapter changes](../../packages/kiwipress/CHANGELOG.md#unreleased) use a unique temporary name per save and attempt cleanup on failure. Use one writer per file to preserve updates. Separate writers replace the entire snapshot, and the last successful rename wins. The current file format is `{ version: 1, types, collections }`. Older `{ version: 1, collections }` files still load.

The rename replaces the snapshot as a whole. The adapter does not sync the file or its directory to disk before reporting success, so a power loss can still lose recent changes.

Node `fs` only. No WebEngine.

#### Example: Save a snapshot and reopen it

Run this example as a Node.js ES module. It uses a temporary directory and checks what a fresh KiwiPress instance reads after two saves.

```js
import assert from "node:assert/strict";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createFilePersistence, KiwiPress } from "@citrusworx/kiwipress";

const directory = await mkdtemp(join(tmpdir(), "kiwipress-example-"));
const snapshotPath = join(directory, "cms.json");

try {
  const writer = KiwiPress.connect({
    mode: "nectarine",
    persistence: createFilePersistence(snapshotPath)
  });
  const draft = await writer.native.posts.create({
    title: "Saved to disk",
    status: "draft"
  });
  await writer.native.posts.update(draft.id, { status: "published" });

  const reader = KiwiPress.connect({
    mode: "nectarine",
    persistence: createFilePersistence(snapshotPath)
  });
  await reader.ready();

  const saved = await reader.native.posts.getById(draft.id);
  assert.equal(saved?.title, "Saved to disk");
  assert.equal(saved?.status, "published");
  assert.deepEqual(await readdir(directory), ["cms.json"]);
} finally {
  await rm(directory, { recursive: true, force: true });
}
```

### Postgres

```ts
createPostgresPersistence({ database: "kiwipress" });
createPostgresPersistence({ database, table: "kiwipress_content" });
createPostgresPersistence({ executor });
```

Table name must match `^[A-Za-z_][A-Za-z0-9_]*$`. Default `kiwipress_content`:

```sql
CREATE TABLE IF NOT EXISTS kiwipress_content (
  collection TEXT NOT NULL,
  id TEXT NOT NULL,
  record JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (collection, id)
);
```

To use the default Postgres adapter, install Nectarine's optional peer driver in the host project with `npm install pg@8` or `yarn add pg@^8`. Set `PG_USER`, `PG_PASS` (or `PG_PASSWORD`), and `PG_HOST`. `PG_PORT` defaults to `5432`. Pass the database name to `createPostgresPersistence`. KiwiPress imports `@citrusworx/nectarine/adapters/pg` on first use, constructs `PgSql` with that configuration, and calls `connect()`.

KiwiPress propagates query errors and also treats an `undefined` result from an injected executor as a failure.

The unreleased default adapter locks the table and runs the delete and all record and type inserts in one transaction on a dedicated connection. Other writers wait for the transaction, while regular readers can continue to see the last committed snapshot. If an insert fails, the transaction rolls back. Each successful save still replaces the whole snapshot.

Custom executors can provide `transaction(work)`. It must run `work` on one transaction-bound executor, commit on success, and roll back on failure. Executors that supply only `query` use the 0.5.0 sequence of separate delete and insert statements. A failed save on that path can leave the table empty or partly populated.

#### Recover after a PostgreSQL failure

1. **The first load could not connect.** Restore database connectivity or correct the PostgreSQL settings, then retry `await kiwi.ready()`. The unreleased adapter retries its initial connection on the next operation. With 0.5.0, create a fresh adapter and KiwiPress instance if the first connection failed.
2. **A save rolled back.** PostgreSQL keeps the previous committed snapshot. The attempted change can still be in KiwiPress memory. Review the in-memory records, correct the database error, and call `await kiwi.persist()` if that snapshot is the one you want to save. A retry saves the entire snapshot, including other pending edits.
3. **The connection dropped during commit.** Pause writes until you know what the server saved. Use a fresh KiwiPress instance with the same database and table to load the committed snapshot. Compare that snapshot with the intended in-memory records before retrying.
4. **A nontransactional save left an empty or partial table.** Pause writers and preserve the remaining rows and any in-memory edits. Restore the last known-good backup to a separate database, then compare the recovered items and type definitions before switching writers back. A fresh WordPress import only restores records available from WordPress. Recover native-only edits from a backup or a surviving in-memory snapshot.

In-memory and file persistence work without `pg`. An injected `SqlExecutor` also bypasses the default driver.

### Env helper

```ts
persistenceFromEnv(); // process.env
persistenceFromEnv({ KIWIPRESS_CMS_FILE: "/tmp/kiwi.json" });
```

Order: `KIWIPRESS_CMS_FILE` → file; else `KIWIPRESS_PG_DB` or `PG_DB` → Postgres; else `undefined` (in-memory). File wins if both are set.

The dashboard backend uses `persistenceFromEnv() ?? createFilePersistence(cwd + "/data/kiwipress-cms.json")`. The library does not apply that default.

## Custom adapters

```ts
store.usePersistence({
  kind: "custom",
  async load() { return snapshot; },
  async save(next) { snapshot = next; }
});
```

That is what the unit tests use. MySQL and Mongo are **not** shipped.

## What this is not

- a Nectarine SQL schema for posts (the blog YAML models are documentation/destination vocabulary; the store is JSON buckets)
- a multi-tenant CMS
- Echo / visual editing
- WebEngine-owned state
