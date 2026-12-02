# Lessons 4–7 · Work with WordPress and transfer content

## 4 · Connect and read the source

Use a WordPress test site with the REST API reachable. Create an application password in the profile of a user with the capabilities the exercise needs. Put the URL and credentials in a private `.env.local`, add that file to your ignore rules, and run your script with `node --env-file=.env.local connect.mjs`. The host process loads the file; KiwiPress reads configuration and environment values.

```dotenv
WP_URL=https://your-wordpress-test-site.example
WP_USER=your-test-editor
WP_APP_PASSWORD="your application password"
```

```js
import { KiwiPress, withEditContext } from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({ url: process.env.WP_URL });
const { posts, pages } = kiwi.wordpress;
console.log((await posts.getAll()).map(({ id, slug }) => ({ id, slug })));
console.log((await pages.getBySlug("about")).map(({ id, slug }) => ({ id, slug })));
const editable = await posts.listAll("posts", withEditContext({ status: "any" }));
console.log("Editable posts read:", editable.length);
```

Seed the About page and two trail-related posts, including a draft, in WordPress. Public reads typically work without credentials. Edit context and writes depend on the authenticated user’s capabilities. `getAll()` uses the default WordPress page; `listAll()` follows `X-WP-TotalPages` with a page cap. A WordPress slug filter commonly returns an array; native `getBySlug()` returns one record or `undefined`.

**Exercise.** Compare public and edit-context results for the same draft and published post. Inspect the raw object for the published one. Look for `title.rendered` and, when authorized, `title.raw`. Try a read with an invalid credential on the test site and inspect the error.

**Authentication choices.** A complete username and application password produce Basic authentication. A configured Bearer token is used when Basic credentials are incomplete. An API key can accompany either when the server understands the header. `WPCore` resolves configuration, `WPAuth` builds headers, `WPClient` performs HTTP requests, and the domain clients wrap reads and mutations. [Auth details](../kiwipress-auth.md) · [Domain contracts and errors](../kiwipress-domain.md)

## 5 · Edit, discover, and search

On the test site, create a post with `posts.create({ title: "Course draft", status: "draft" })`. Keep its returned ID, update it with `posts.update(id, { title: "Course draft updated" })`, and verify the exact record with `posts.getById(id)`. Remove only this disposable record using the installed version’s deletion contract. A WordPress delete may trash a post or permanently remove a record depending on the endpoint and flags. [CRUD matrix and deletion details](../kiwipress-domain.md)

Next, build a small content inventory. For each resource, record one ID or REST base and what you would do with it.

| Client | Practice |
| --- | --- |
| `posts`, `pages` | Read by ID and slug. Filter posts by a category or tag and compare the raw JSON |
| `users` | Read a test author. Review edit-context permissions and reassignment before removing a user |
| `categories`, `tags`, `comments` | List each collection and inspect how posts refer to terms and how comments refer to posts |
| `media` | Read an attachment, find its source URL, and try a file upload on the test site using the documented file input |
| `types`, `taxonomies` | List definitions and find the REST base for a custom post type and taxonomy exposed by your test site |
| `cpt(restBase)`, `taxonomy(restBase)` | Query the custom items and terms using the discovered REST bases |
| `search.query(term, options)` | Search for a published field note, then fetch the full record from the appropriate client using the hit ID |

Use a REST-enabled test type and taxonomy. The Bridge end-to-end fixture in the repo includes a custom post type example. Check `rest_namespace` and the configured API base when a discovered path is unavailable. Category, tag, comment, media, and user deletion have endpoint-specific rules; check your version before practicing any destructive operation. [Extended client examples](../../../packages/kiwipress/README.md)

**Check.** Explain why a search hit, a type definition, a taxonomy term, and a complete post are four different things.

## 6 · Normalize before changing stores

`normalizeWordPressItem("posts", item, url)` converts raw WordPress JSON into a KiwiPress `ContentRecord`. It maps `publish` to `published`, carries a usable title and content, and preserves raw and rendered variants when supplied. WP REST metadata and ACF data can be carried through when WordPress includes them. Decide explicitly whether your frontend needs editable source, rendered HTML, or text that it will escape.

Run [transfer.mjs](labs/transfer.mjs) for a local fixture with two paginated post responses, one page, and a controlled failed request. It invokes the real package over HTTP with a fake WordPress source. Inspect the assertions for edit context, status mapping, raw content, and the write boundary.

**Exercise.** Compare the value of `record.content` with `record.meta.contentRendered`. Extend the fixture with a post whose title has only `rendered`, then predict the normalized value. [Normalization rules](../kiwipress-normalize.md)

## 7 · Rehearse an import

Start with a new destination file. Connect as in Lesson 4 and add `persistence: createFilePersistence("./field-notes-import.json")` to the facade. Import `createFilePersistence` from the same package.

```js
await kiwi.ready();
const sync = kiwi.sync;
if (!sync) throw new Error("Connect the WordPress test site first.");

const request = { collections: ["posts", "pages"] };
console.table((await sync.preview(request)).counts);
const result = await sync.transfer(request);
console.table(result.counts);
const destination = kiwi.toNectarine();
console.log(await destination.native.pages.getBySlug("about"));
```

Preview counts the selected records and leaves the destination alone. Transfer reads the source again, copies normalized records into the native store, and saves when persistence is attached. In package code, use `toNectarine()` for another facade over the store or `promote()` to change the existing facade’s mode. The dashboard transfer endpoint promotes the running dashboard after transfer.

**Exercise.** Check an imported draft, About page, and featured image reference. Discover and preview a custom post type and taxonomy using `cpts` and `taxonomies`, and request media records explicitly with `includeMedia` if needed. Media files need a separate copy or continued hosting. The default request covers posts, pages, users, categories, tags, and comments. Re-import one edited native record in your disposable destination and compare the result. Matching IDs can replace native edits.

**Check.** Compare counts, a draft, public URLs, and image dependencies with the original. If a later collection fails, earlier copies may still be in memory even though the transfer did not finish its final save. Inspect the destination or start from a fresh snapshot before deciding how to retry. [Transfer requests, cutover, and failure behavior](../kiwipress-transfer.md)

[Continue to the dashboard and Bridge](03-dashboard.md)
