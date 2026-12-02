# Lessons 1–3 · Build a native CMS

## 1 · Make your first record

In an empty folder, initialize a Node project and install the package. Seltzer is a direct dependency of your project only when you use it yourself, as you will in Lesson 8.

```sh
npm init -y
npm install @citrusworx/kiwipress @citrusworx/seltzer@^0.11.0
```

Save this as `first-post.mjs` and run `node first-post.mjs`.

```js
import { KiwiPress } from "@citrusworx/kiwipress";

const kiwi = KiwiPress.connect({ mode: "nectarine" });
await kiwi.ready();

const draft = await kiwi.native.posts.create({
    title: "First field note",
    content: "The trailhead is open.",
    status: "draft"
});
const post = await kiwi.native.posts.update(draft.id, { status: "published" });
console.log(post.slug, post.status);
```

**Check.** The output is `first-field-note published`. Create a new KiwiPress instance and look up the same slug. With the default in-memory store, that new instance has no copy of the post. The record belongs to the store attached to the instance.

A native record includes an ID, collection, slug, title, body, status, and source metadata. Use the ID to update a record and a slug to find it by a human-readable name. The public site will filter for `published` before rendering. WordPress uses `publish` for the corresponding status.

## 2 · Model the Field Notes site

Use **Pages** for About, **Posts** for occasional editorial notes, and a custom **Trails** collection for trail reports. Create the custom collection before adding items.

```js
kiwi.store.registerType({ slug: "trails", label: "Trails" });
const trails = kiwi.native.collection("trails");
const trail = await trails.create({
    title: "River Loop",
    slug: "river-loop",
    status: "draft",
    content: "Follow the river upstream.",
    meta: { distanceKm: 4 }
});
await trails.update(trail.id, { status: "published" });
```

**Exercise.** Add a second trail as a draft, then write a function that returns only the published trails. Look up River Loop by slug, change only its body, and confirm the slug and status survive. Create and delete an extra practice record, then verify the lookup is empty. Try a create on a collection you have never registered and read the error.

Field definitions and validation for project-specific values such as distance belong in the host application. Native writes accept a documented set of fields. The `meta` update is a shallow merge, so changing a nested object means supplying the replacement value for that object. Deleting a type also drops its items. Practice type deletion on a spare collection. [Native write fields and custom types](../kiwipress-native-cms.md)

## 3 · Save and reopen the site

Pass `createFilePersistence(path)` to the facade, call `ready()`, and make your normal edits. The linked lab uses a temporary directory and opens a second instance against the same file **after** the first has finished writing.

Run [native.mjs](labs/native.mjs). It creates a page and a collection, publishes one of two trails, reloads the snapshot, and verifies the published view. It also opens a backup copy and simulates a failed save with a custom adapter. Run it twice to see that each run starts clean.

**Exercise.** In your own project, attach file persistence to `first-post.mjs`. Run a second process that only looks up the slug, so the first process cannot hide a persistence failure. Inspect the JSON snapshot for the custom type and its items if you combine the Lesson 2 steps with this exercise. Keep one writer per snapshot.

**Check.** A failing native write may already have changed the in-memory record. Inspect the store and retry `persist()` when appropriate. The lab checks both the in-memory state after failure and the saved document after retry. Lesson 11 applies the same reasoning to backups and Postgres.

[Continue to WordPress](02-wordpress.md)
