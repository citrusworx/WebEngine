# KiwiPress Patterns

Reusable compositions from current KiwiPress primitives. These are not new APIs.

Related: [Tutorial](./kiwipress-tutorial.md), [Best practices](./kiwipress-best-practices.md), [Anti-patterns](./kiwipress-anti-patterns.md).

## Public WordPress reads

```ts
const posts = new Posts({ url: "https://example.com" });
const page = await posts.getAll();
```

No credentials. Fine for a public `publish`ed index. Do not use this as the transfer source if you need drafts.

## Authenticated transfer

```ts
const kiwi = KiwiPress.connect({
  url,
  username,
  appPassword,
  persistence: createFilePersistence("./data/kiwipress-cms.json")
});
await kiwi.ready();
await kiwi.sync?.preview(["posts"]);
await kiwi.sync?.transfer(["posts", "pages"]);
kiwi.promote();
```

Preview first if you want counts without writing. Transfer uses `listAll` + `context=edit`.

## One-shot migrate script

```ts
const kiwi = KiwiPress.connect({
  url: process.env.WP_URL!,
  username: process.env.WP_USER,
  appPassword: process.env.WP_APP_PASSWORD,
  persistence: createFilePersistence(process.env.KIWIPRESS_CMS_FILE ?? "./data/kiwipress-cms.json")
});
await kiwi.ready();
const result = await kiwi.sync!.transfer();
console.log(result.counts);
```

Run in CI or a laptop. The dashboard is optional.

## Greenfield native CMS

```ts
const kiwi = KiwiPress.connect({
  mode: "nectarine",
  persistence: persistenceFromEnv() ?? createFilePersistence("./data/kiwipress-cms.json")
});
await kiwi.ready();
await kiwi.native.posts.create({
  title: "Hello",
  content: "<p>Hi</p>",
  status: "published",
  slug: "hello"
});
```

Same store transfer would have filled.

## Normalize at the UI boundary

```ts
const raw = await posts.getBySlug(slug);
const item = Array.isArray(raw) ? raw[0] : raw;
if (!item) return;
const record = normalizeWordPressItem("posts", item, url);
```

Keep WordPress JSON out of templates. After `promote()`, use `native.posts.getBySlug` and skip this.

## Custom read-only collection

```ts
class Media extends WPRead {
  getAll() {
    return this.read(createWordPressRoute({ method: "GET", endpoint: "/media" }));
  }
}
```

Do not pretend this is a shipped `Media` export.

## File in prod, executor in tests

```ts
const persistence = process.env.VITEST
  ? { kind: "custom" as const, load: async () => snapshot, save: async (next) => { snapshot = next; } }
  : createFilePersistence("./data/kiwipress-cms.json");
```

Postgres tests should inject `SqlExecutor` so `pg` is not imported.

## Host-owned Seltzer routes (0.9.0)

Prefer this over copying `registerKiwiPressGateway` internals:

```ts
import type { ResponseData } from "@citrusworx/seltzer";

app.route({
  method: "GET",
  path: "/cms/posts",
  handler: async (): Promise<ResponseData> => ({
    body: await kiwi.native.posts.getAll()
  })
});
```

Return `{ status, body }` on errors. Read `ctx.body` for POST. Use `ctx.params.id` if you register `/cms/posts/:id`.

## Dual-mode content handler

```ts
async function listPosts() {
  if (kiwi.mode === "nectarine") {
    return kiwi.native.posts.getAll();
  }
  return kiwi.wordpress.posts.listAll("posts", { status: "any", context: "edit" });
}
```

That is what the gateway content GET does. The handler returns `{ status: 200, body }` (`ResponseData`), not `ctx.json`.

## Release gate examples

### WordPress authentication and header precedence

Run this as a Node.js ES module against a build that includes the [unreleased header fix](../../packages/kiwipress/CHANGELOG.md#unreleased). It uses fixture credentials to inspect the generated headers without contacting WordPress.

```js
import assert from "node:assert/strict";
import { WPAuth } from "@citrusworx/kiwipress";

const config = {
  username: "fixture-editor",
  appPassword: "fixture-password",
  token: "fixture-fallback",
  apiKey: "fixture-api-key",
  headers: { authorization: "Bearer old-token", "x-api-key": "old-key" }
};

const basic = WPAuth.fromConfig(config);
assert.equal(basic.strategy(), "basic");
assert.deepEqual(basic.headers(), {
  Authorization: `Basic ${Buffer.from("fixture-editor:fixture-password").toString("base64")}`,
  "X-API-Key": "fixture-api-key"
});

const bearer = WPAuth.fromConfig({ ...config, appPassword: undefined });
assert.equal(bearer.strategy(), "bearer");
assert.deepEqual(bearer.headers(), {
  Authorization: "Bearer fixture-fallback",
  "X-API-Key": "fixture-api-key"
});
```

### Retry a failed save after a native write

This adapter simulates a failed save followed by a successful one. The create call rejects, but the explicit ID lets you find the record that was already added to memory. Once the adapter recovers, `kiwi.persist()` saves the current snapshot.

```js
import assert from "node:assert/strict";
import { KiwiPress } from "@citrusworx/kiwipress";

let available = false;
let saved = null;
const kiwi = KiwiPress.connect({
  mode: "nectarine",
  persistence: {
    load: async () => saved,
    async save(snapshot) {
      if (!available) throw new Error("Store unavailable");
      saved = structuredClone(snapshot);
    }
  }
});

await assert.rejects(
  kiwi.native.posts.create({ id: "launch-notes", title: "Launch notes" }),
  /Store unavailable/
);
assert.equal((await kiwi.native.posts.getById("launch-notes"))?.title, "Launch notes");
assert.equal(saved, null);

available = true;
await kiwi.persist();
assert.equal(saved.collections.posts[0].id, "launch-notes");
```

`kiwi.persist()` saves the entire current snapshot, including other pending edits. After an import error, review the [partial transfer behavior](./kiwipress-transfer.md#when-a-transfer-fails) before saving.

### Check a changelog entry against the published package

From an empty scratch directory, use PowerShell to download the 0.5.0 tarball and read its published manifest and `Users` declarations.

```powershell
$package = npm pack '@citrusworx/kiwipress@0.5.0' --ignore-scripts --json | ConvertFrom-Json
tar -xOf $package.filename package/package.json
tar -xOf $package.filename package/dist/users/users.d.ts | Select-String 'delete\('
```

The manifest lists Nectarine `^0.6.0` and Seltzer `^0.11.0`. The declaration shows `delete(id: string | number)` with one argument. Keep the dependency ranges under **0.5.0** and the new `delete(id, { reassign })` option under **Unreleased**. [KiwiPress changelog](../../packages/kiwipress/CHANGELOG.md)

### Normalize a WordPress post and preserve its source fields

This post includes raw and rendered fields, an embedded image URL, and metadata. The general-purpose record keeps the pending status. The Nectarine post projection maps it to draft.

```js normalization-example
import assert from "node:assert/strict";
import { normalizeWordPressItem, toNectarinePost } from "@citrusworx/kiwipress";

const sourceUrl = "https://example.com";
const rawPost = {
  id: 42,
  slug: "launch-notes",
  status: "pending",
  title: { raw: "Launch notes", rendered: "Launch notes" },
  content: { raw: "<!-- wp:paragraph --><p>Hello</p>", rendered: "<p>Hello</p>" },
  featured_media: 17,
  _embedded: {
    "wp:featuredmedia": [{ source_url: `${sourceUrl}/uploads/launch.png` }]
  },
  meta: { section: "news" },
  acf: { showHero: true }
};

const record = normalizeWordPressItem("posts", rawPost, sourceUrl);
assert.equal(record.id, "42");
assert.equal(record.status, "pending");
assert.equal(record.content, rawPost.content.raw);
assert.equal(record.meta.contentRendered, "<p>Hello</p>");
assert.equal(record.featuredImage, `${sourceUrl}/uploads/launch.png`);
assert.deepEqual(record.source, { cms: "wordpress", id: "42", url: sourceUrl });
assert.deepEqual(record.meta.wpMeta, { section: "news" });
assert.deepEqual(record.meta.acf, { showHero: true });
assert.equal(toNectarinePost(record).status, "draft");
```

See the [complete status map and field fallbacks](./kiwipress-normalize.md).

### Preserve the previous PostgreSQL snapshot when an insert fails

Run against a disposable database with `pg@8` installed, the [connection variables](./kiwipress-native-cms.md#postgres) set, and `PG_DB` pointing to the database. Use a KiwiPress build with the [unreleased transaction change](../../packages/kiwipress/CHANGELOG.md#unreleased). The example creates its own table. A duplicate record ID makes the second insert fail and rolls back the entire replacement.

```js postgres-rollback-example
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createPostgresPersistence, emptySnapshot } from "@citrusworx/kiwipress";

assert.ok(process.env.PG_DB, "Set PG_DB to a disposable database");
const persistence = createPostgresPersistence({
  database: process.env.PG_DB,
  table: `kiwi_example_${randomUUID().replaceAll("-", "")}`
});

const snapshot = (...ids) => ({
  types: [],
  collections: {
    ...emptySnapshot(),
    posts: ids.map((id) => ({
      id, collection: "posts", title: id, content: "", slug: id, status: "draft",
      source: { cms: "nectarine", id }, meta: {}
    }))
  }
});

await persistence.save(snapshot("original"));
await assert.rejects(persistence.save(snapshot("replacement", "replacement")), { code: "23505" });
assert.deepEqual((await persistence.load()).collections.posts.map(({ id }) => id), ["original"]);

await persistence.save(snapshot("replacement"));
assert.deepEqual((await persistence.load()).collections.posts.map(({ id }) => id), ["replacement"]);
```

### Retry a transfer after a WordPress collection fails

The fixture rejects the first pages request. KiwiPress has already imported posts into memory, and the persistence adapter still holds its previous value. Retry after the source recovers, then explicitly promote to the native CMS.

```js transfer-retry-example
import assert from "node:assert/strict";
import { KiwiPress } from "@citrusworx/kiwipress";

const originalFetch = globalThis.fetch;
let pagesAvailable = false;
let saved = null;
globalThis.fetch = async (url) => {
  const path = new URL(url).pathname;
  if (path.endsWith("/posts")) {
    return Response.json([{ id: 7, title: { rendered: "Launch notes" }, status: "publish" }]);
  }
  if (!pagesAvailable) return new Response(null, { status: 403, statusText: "Forbidden" });
  return Response.json([{ id: 8, title: { rendered: "About" }, status: "draft" }]);
};

try {
  const kiwi = KiwiPress.connect({
    url: "https://example.com",
    apiBase: "wp-json/wp/v2",
    persistence: {
      load: async () => saved,
      save: async (snapshot) => { saved = structuredClone(snapshot); }
    }
  });

  await assert.rejects(kiwi.sync.transfer(["posts", "pages"]), /failed to read WordPress pages/);
  assert.equal((await kiwi.native.posts.getById(7)).status, "published");
  assert.equal(saved, null);

  pagesAvailable = true;
  const result = await kiwi.sync.transfer(["posts", "pages"]);
  assert.equal(result.counts.posts, 1);
  assert.equal(result.counts.pages, 1);
  assert.equal(saved.collections.pages[0].title, "About");
  assert.equal(kiwi.mode, "wordpress");
  assert.equal(kiwi.promote().mode, "nectarine");
} finally {
  globalThis.fetch = originalFetch;
}
```

See [transfer failure behavior](./kiwipress-transfer.md#when-a-transfer-fails) before saving any partial import.

### Handle a missing native record and a typed Bridge error

A native lookup for a missing record resolves to `undefined`. A Bridge request can reject with a typed error. This fixture returns `403` so you can check the Bridge code without contacting WordPress.

```js error-handling-example
import assert from "node:assert/strict";
import { KiwiPress, isBridgeError } from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({ mode: "nectarine", url: "https://example.com" });
assert.equal(await kiwi.native.posts.getById("missing"), undefined);

const originalFetch = globalThis.fetch;
globalThis.fetch = async () => Response.json({ message: "Forbidden" }, { status: 403 });
try {
  await assert.rejects(kiwi.bridge.getSettings(), (error) =>
    isBridgeError(error) && error.code === "insufficient_role" && error.status === 403
  );
} finally {
  globalThis.fetch = originalFetch;
}
```

### Use a native type definition as metadata

The type lists `title` and `draft`. The native collection still uses the shared write shape, so it accepts `content`, `review`, and custom data inside `meta`.

```js native-type-example
import assert from "node:assert/strict";
import { KiwiPress } from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({ mode: "nectarine" });
const { slug } = kiwi.store.registerType({ slug: "recipe", fields: ["title"], statuses: ["draft"] });
const recipes = kiwi.native.collection(slug);
const recipe = await recipes.create({
  title: "Apple pie", content: "Bake until golden.", status: "review", meta: { servings: 8 }
});

assert.deepEqual(kiwi.store.getType(slug).statuses, ["draft"]);
assert.equal(recipe.status, "review");
assert.equal(recipe.content, "Bake until golden.");
assert.deepEqual(recipe.meta, { servings: 8 });
```

### Smoke-test a clean npm install

In PowerShell, run this from an empty directory outside the monorepo. It installs published KiwiPress and checks that its public entry point can create a native record. To check a release candidate, replace the package specifier with the absolute path to its tarball.

```powershell clean-install-example
npm install '@citrusworx/kiwipress@0.5.0'
if ($LASTEXITCODE -ne 0) { throw 'KiwiPress install failed' }

@'
import assert from "node:assert/strict";
import { KiwiPress } from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({ mode: "nectarine" });
const post = await kiwi.native.posts.create({ title: "Clean install" });
assert.equal((await kiwi.native.posts.getById(post.id))?.title, "Clean install");
'@ | node --input-type=module
if ($LASTEXITCODE -ne 0) { throw 'KiwiPress smoke test failed' }
```

### Preview a paginated migration before importing

The fixture serves two pages of posts and one custom book. The preview counts the source records and leaves the native type registry alone.

```js migration-preview-example
import assert from "node:assert/strict";
import { KiwiPress } from "@citrusworx/kiwipress";

const originalFetch = globalThis.fetch;
globalThis.fetch = async (input) => {
  const url = new URL(input);
  if (url.pathname.endsWith("/posts")) {
    return Response.json([{ id: Number(url.searchParams.get("page")) }], {
      headers: { "X-WP-TotalPages": "2" }
    });
  }
  assert.ok(url.pathname.endsWith("/books"));
  return Response.json([{ id: 3, title: { rendered: "A book" } }]);
};

try {
  const kiwi = KiwiPress.connect({ url: "https://example.com", apiBase: "wp-json/wp/v2" });
  const preview = await kiwi.sync.preview({ collections: ["posts"], cpts: ["books"] });
  assert.equal(preview.counts.posts, 2);
  assert.equal(preview.counts.books, 1);
  assert.equal(kiwi.store.getType("books"), undefined);
  assert.equal(kiwi.mode, "wordpress");
} finally {
  globalThis.fetch = originalFetch;
}
```

### Reject an invalid gateway request body

Run this against a build with the [unreleased validation changes](../../packages/kiwipress/CHANGELOG.md#unreleased) and Seltzer installed. The server uses a loopback address and an ephemeral port. A JSON array gets a `400`; a JSON object creates a post.

```js request-validation-example
import assert from "node:assert/strict";
import { once } from "node:events";
import { KiwiPress, registerKiwiPressGateway } from "@citrusworx/kiwipress";
import { Seltzer } from "@citrusworx/seltzer";

const kiwi = KiwiPress.connect({ mode: "nectarine" });
const app = registerKiwiPressGateway(Seltzer.init(), kiwi);
const server = app.listen(0, { host: "127.0.0.1", onListening() {} });

try {
  if (!server.listening) await once(server, "listening");
  const url = `http://127.0.0.1:${server.address().port}/__kiwipress/content/posts`;
  const send = (body) => fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });

  const invalid = await send([]);
  assert.equal(invalid.status, 400);
  assert.deepEqual(await invalid.json(), { error: "Request body must be a JSON object." });
  assert.deepEqual(await kiwi.native.posts.getAll(), []);

  const valid = await send({ title: "Launch notes" });
  assert.equal(valid.status, 200);
  assert.equal((await valid.json()).title, "Launch notes");
} finally {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}
```
