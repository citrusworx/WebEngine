# Video Lessons 1–3 · Build a native CMS

[Written lessons and code](../01-native.md) · [Video index](README.md)

## 1 · Make your first record

**Screen** — Start on a blank project folder. Briefly show the final Field Notes page as a preview of the course.

> We’re going to build Field Notes, a small site for trail reports. By the end, we’ll have a place to write those reports, a public page that shows the published ones, and a way to get the content back if something goes wrong. Today, I just want to get one record from a blank folder to published.

**Screen** — Run `npm init -y` and the install from Lesson 1. Open `first-post.mjs`. Highlight the import and `mode: "nectarine"`.

> KiwiPress can read content from WordPress, and it also has a content store of its own. We’ll use its own store first, so all we need for this lesson is Node. I’m setting the mode to Nectarine. That tells KiwiPress to start in native mode. Then I call ready and ask the posts collection to create a draft called First field note.

**Screen** — Run the script. Show `first-field-note published`, then point at the draft’s ID and the update by ID.

> The draft comes back with an ID. I use that ID to update the record and set its status to published. The words First field note also became a slug. A slug gives us a readable way to find the post later. The status tells our eventual public page whether the post is ready to display.

**Pause** — Ask viewers to create a second KiwiPress instance and look up the slug. Run their check on screen.

> The new instance comes back empty. We haven’t chosen a file or database yet, so the first post lives in the first instance’s memory. That’s enough to experiment with. In the next lesson we’ll give Field Notes some structure, and then we’ll make it survive a restart.

## 2 · Model the Field Notes site

**Screen** — Show a simple list marked About, Posts, and Trails. Open the Lesson 2 snippet.

> If I’m writing the About page, I want to find it under Pages. If I’m writing a trail report, I want a place called Trails. We can use the built-in pages and posts collections, and give trail reports a collection of their own.

**Screen** — Register `trails`, then create River Loop with `meta.distanceKm`. Attempt a create in an unregistered collection and show the error. Return to Trails.

> A native collection needs a registered definition before it can accept a new record. Here the slug is trails, and the label is what I’d want an editor to see. River Loop has a title, a body, and a distance. I’m keeping the distance in metadata. If my site requires a positive number or a particular unit, I enforce that in the application when someone enters it.

**Screen** — Publish River Loop. Add Ridge Path as a draft. Show the result of filtering for `status === "published"`.

> I have two records in the collection. The editor can work on both of them, but the public page should show River Loop only. I filter the list by status. Then I’ll update just River Loop’s body. Watch the slug and the status when I run the lookup again. Both stay the same.

**Pause** — Ask the viewer to delete an extra practice record by ID and confirm that it disappears. Show a separate disposable type for the type-deletion example.

> Deleting one record and deleting its collection are different operations. Removing the type also removes the items that belong to it, so practice that on a spare type. We now have enough content to tell whether the storage is working. Let’s close KiwiPress and see what comes back.

## 3 · Save and reopen the site

**Screen** — Open [native.mjs](../labs/native.mjs). Highlight the path, the file adapter, and the fresh facade using the same snapshot.

> A restart is a good test of whether we’ve actually saved anything. I’m attaching a file adapter and giving it a path. The rest of the create and update code works the same way. After those writes finish, I open a new KiwiPress instance over that file and check whether About, River Loop, and Ridge Path are still there.

**Screen** — Run `node docs/kiwipress/from-scratch/labs/native.mjs`. Hold on the PASS line. Show the assertions for the draft and the restored type.

> The lab checks the content and the type definition. It also copies the snapshot to a backup path and opens that copy. That gives me something I can point a separate instance at when I need to check a restore. Keep a single writer for the file so two processes aren’t replacing each other’s snapshots.

**Screen** — Scroll to the simulated adapter. Highlight the rejected create, the read back from memory, and the call to `persist()`.

> Here’s a case that’s worth seeing once. The adapter reports a failed save, but the record is already in memory. If I blindly run create again, I can make another record. I inspect what happened, fix the storage problem, and retry the save with persist. In this exercise, the saved document ends up with the original record.

**Pause** — Ask the viewer to add file storage to the first-post script and read the result from a separate process.

> When you can reopen your record in another process, you’ve proved the write left memory. Next, we’ll connect a WordPress site and see what changes when the source is somewhere else.
