# Transferring WordPress into Nectarine

KiwiPress is a standalone on-ramp: moving WordPress content onto a Nectarine-shaped CMS **this library owns**. WebEngine is not required.

`transfer()` reads WordPress and writes the import to `NectarineStore`. WordPress remains available as a source, and the transfer sends no writes to it. Call `promote()` to switch the gateway to the native store. Attach a persistence adapter to save the store outside the process.

Related: [Tutorial](./kiwipress-tutorial.md), [Normalization](./kiwipress-normalize.md), [Native CMS](./kiwipress-native-cms.md).

## Why transfer

WordPress is excellent at what editors already know. It is a weak long-term content model for an application CMS:

- titles and bodies are `{ rendered, raw }` objects, not strings
- status uses `publish` instead of `published`
- related data is query-string flavored (`?slug=`, `?author=`)
- custom structure lives in plugins and meta, not in a schema file you own

Nectarine models under `libraries/nectarine/models/blog/` are the destination vocabulary: `title`, `content`, `slug`, `status: draft | published | archived`, `author_id`, timestamps.

KiwiPress sits in the middle so you do not rewrite the editorial team on day one. You can keep using KiwiPress in a project that never loads WebEngine.

## Normalize first

Raw WordPress JSON is still what `Posts.getAll()` returns. That is intentional — existing clients keep working.

When you want the destination shape without transferring:

```ts
import { normalizeWordPressItem, toNectarinePost } from "@citrusworx/kiwipress";

const record = normalizeWordPressItem("posts", wpPost, "https://example.com");
const nectarinePost = toNectarinePost(record);
```

`publish` becomes `published`. The title prefers `title.raw` when present, and the original item is available through `record.meta.raw`. See the [normalization rules](./kiwipress-normalize.md) for text fallback and metadata.

## Transfer

```ts
import { KiwiPress, createFilePersistence } from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({
  url: "https://example.com",
  username: "admin",
  appPassword: "xxxx xxxx xxxx xxxx xxxx xxxx",
  persistence: createFilePersistence("./data/kiwipress-cms.json")
});

await kiwi.ready();
const preview = await kiwi.sync?.preview(["posts", "pages"]);
const result = await kiwi.sync?.transfer([
  "posts",
  "pages",
  "users",
  "categories",
  "tags",
  "comments"
]);

kiwi.promote(); // in-place: kiwi.mode === "nectarine"
const native = kiwi.toNectarine(); // new instance, shared store

await native.native.posts.getBySlug("hello-world");
```

`kiwi.sync` is `undefined` without a WordPress URL. Optional chaining is the public pattern.

### Preview a migration

`preview(request)` reads and normalizes the selected WordPress records using the same pagination and credentials as `transfer(request)`. Pass a collection array or an options object with `collections`, `includeMedia`, `cpts`, and `taxonomies`. Omit the request for the six default collections.

```ts
const preview = await kiwi.sync?.preview({ collections: ["posts"], cpts: ["books"] });
console.log(preview?.counts.posts, preview?.counts.books);
```

The result is `{ collections, cpts, taxonomies, counts }`. The counts report normalized source records read, including records with IDs that might replace native items. Built-in collections have zero entries when unselected. Custom counts use lowercase REST bases, so use distinct bases for custom post types and taxonomies you want to count separately.

Preview leaves the native store, persistence, and `kiwi.mode` untouched. The source can change between preview and transfer, and transfer reads the source again. A failed collection rejects with its name in the error and returns no counts. This preview API is available through `kiwi.sync`.

### What `transfer()` does

1. `store.hydrate()` if persistence is attached
2. for each collection, `wordpress.posts.listAll(collection, query)` — yes, `listAll` lives on `WPClient`; any domain instance can call it
3. `normalizeWordPressCollection`
4. `store.upsert` each record (source becomes `nectarine`)
5. `store.flush()`
6. return `{ mode: "nectarine", collections, cpts, taxonomies, counts, records }`

The default transfer covers posts, pages, users, categories, tags, and comments. The gateway accepts built-in collection slugs on `POST /__kiwipress/transfer`.

### Import a WordPress custom post type

Call the library with the WordPress type's REST base. An empty `collections` array skips the built-in collections.

```ts
await kiwi.sync?.transfer({ collections: [], cpts: ["books"] });
const books = await kiwi.native.collection("books").getAll();
```

The importer uses the lowercase REST base as the native collection slug. It reuses an existing definition or registers one with native defaults. The import is one-way and copies normalized items. WordPress field definitions and workflow rules remain on the source site. See [Native custom content types](./kiwipress-native-cms.md#native-custom-content-types).

### Paging and query flags

`listAll` starts at page 1 and follows `X-WP-TotalPages` up to 1,000 pages per collection. It defaults to `per_page=100`, which callers can override. KiwiPress uses one page when the header is missing, zero, or nonnumeric. At the cap it returns the records gathered so far without a truncation marker. A page request that fails rejects the call. Transfer adds these query parameters per collection:

| Collection | Query |
|---|---|
| posts, pages | `status=any`, `context=edit` |
| comments | `status=any`, `context=edit` |
| users | `context=edit` |
| categories, tags | `hide_empty=false` |

`Posts.getAll()` still returns WordPress’s default first page. Transfer does not use that method, so drafts, private posts, and sites with more than ten items are included — **if** the credentials allow `context=edit`.

### When a transfer fails

A failed read throws `WPSync failed to read WordPress <collection>: …` and stops the import. The transfer skips its final `flush()`. Records upserted from earlier collections stay in memory, and a later native write or manual save can persist them. A failure during the final flush also leaves the imported records in memory. Inspect the native store before using or saving it after an error.

### After upsert

`NectarineStore.upsert` replaces a record with the same collection and ID. This can overwrite native edits, including when a native record shares an ID with an imported record. Records with unmatched IDs stay in the store, including records whose originals were deleted from WordPress.

The result's `mode: "nectarine"` describes the destination. `kiwi.mode` stays as it was until you call `promote()` or use another mode-switching method. The gateway uses `kiwi.mode` to decide which store serves `/__kiwipress/content/*`.

## Persistence during transfer

Without `persistence`, the store is **in memory**. That is still the library default.

`transfer()` calls `flush()` after all upserts complete. With no adapter, the result stays in memory. With an adapter, the call resolves after that adapter's save succeeds. Details: [Native CMS](./kiwipress-native-cms.md).

The `apps/kiwipress` gateway defaults to `./data/kiwipress-cms.json` so the product app survives restart. The published library does not create that file unless you pass persistence.

## Native CMS without WordPress

Greenfield projects can skip WordPress:

```ts
const kiwi = KiwiPress.connect({
  mode: "nectarine",
  persistence: createFilePersistence("./data/kiwipress-cms.json")
});
await kiwi.native.posts.create({
  title: "Written in Nectarine",
  content: "<p>No WordPress in this path.</p>",
  status: "published"
});
```

That is the same collection API transfer fills.

## What is not transferred yet

- media files and featured-image binaries (ids are stored, blobs are not)
- plugin-owned types (WooCommerce, ACF field groups as first-class models)
- comments/users write-back to WordPress after promote
- MySQL / Mongo persistence (file and Postgres are the ship set)
- gateway routes for users / taxonomies / comments (only posts and pages are exposed inbound)

Those belong on top of this contract, not instead of it.

## Inbound gateway

The gateway uses `/content/:kind` and reads item IDs from `?id=` on update and delete. Handlers return Seltzer `ResponseData`. See [Gateway](./kiwipress-gateway.md).
