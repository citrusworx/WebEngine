# Video Lessons 4–7 · Connect WordPress and Move Content

[Written lessons and code](../02-wordpress.md) · [Video index](README.md)

## 4 · Connect and read the source

**Screen** — Show a disposable WordPress site with About, a published River Loop post, and a draft Ridge Path post. Show a placeholder version of `.env.local`.

> Imagine Field Notes was already on WordPress. We could keep WordPress as the place where the editor works and have our own application read from it. Let’s start with a test installation and a couple of posts so we know what we expect to see.

**Screen** — Open the written lesson’s connection script. Show `node --env-file=.env.local connect.mjs`. Keep the real config out of the recording.

> Node loads the environment file. KiwiPress uses the site URL and application credentials from that environment. I’m using an application password for the WordPress test user. The user’s permissions decide which posts this connection can edit or see in edit context. A public read can often work with just the URL.

**Screen** — Show the default list and About slug result. Compare the published post’s title in the public response and an authorized edit-context response. Show the draft in the authenticated list.

> The posts client gives me WordPress’s response. Here the title contains a rendered value. When WordPress supplies the raw field in edit context, I can see the editable value too. The slug query returns a list of matches. For the longer list I’m using list all, which follows WordPress’s pagination headers. Get all gives me the default page.

**Pause** — Ask the viewer why Ridge Path is missing from the public list. Reveal the authenticated result again.

> What changed here was the request and who was allowed to make it. We haven’t imported anything. These posts and pages still live in WordPress. Next we’ll make an edit there, then look for the other kinds of content a WordPress project can have.

## 5 · Edit, discover, and search

**Screen** — Create a disposable post named Course draft. Capture its ID in a variable. Update its title and show the same ID with the new title in WordPress.

> I’m going to create one practice draft through the client, save its ID, and use that ID for the next two requests. First I change the title. Then I fetch the record back. When I open WordPress, I can find the same draft and confirm that the write landed there.

**Screen** — Show the client inventory from the written lesson. Open example responses for media, types, and taxonomy definitions. Highlight a custom type’s `rest_base`.

> A WordPress site can have authors, categories, tags, comments, and media alongside the posts and pages. KiwiPress has clients for those. For a custom post type, I start by looking at what WordPress exposes. The type definition describes the collection. I take its REST base to the custom post type client to read the actual entries. Taxonomies follow a similar discovery path, but the entries I read there are terms.

**Screen** — Search for a published trail. Show a search hit next to the full record fetched by ID.

> Search gets me a smaller result with enough information to identify the match. If I need the full body, I follow up with the right client and fetch the item by ID. The same idea applies to an attachment. Its record can tell me where the file is hosted.

**Pause** — Ask viewers to inventory one attachment, a category or tag, and one search result. Show the CRUD reference before cleaning up the practice draft.

> Keep the practice draft’s ID so you can clean it up afterward. Deletion rules depend on the resource and installed version, so check the client’s contract before trying it. In the next lesson we’ll look at the exact shape our application receives when we convert a WordPress response.

## 6 · Normalize before changing stores

**Screen** — Put a raw WordPress object and a normalized record side by side. Highlight status, title, and the two body representations.

> A WordPress response gives me a title object, a content object, and a status called publish. Field Notes needs a record shape it can use across both stores. Normalization gives us that shape. On this record, publish becomes published. We also carry the raw and rendered content when WordPress provides both.

**Screen** — Open [transfer.mjs](../labs/transfer.mjs). Label it “Local WordPress REST fixture.” Run `node docs/kiwipress/from-scratch/labs/transfer.mjs` and show its PASS line, then return to the raw and rendered assertions.

> This is a local fixture, so everyone can see the same two pages of results even if they don’t have WordPress installed. The package is making real HTTP requests to the fixture. The assertion here checks that the editable content still has the WordPress block marker. A second assertion checks that the rendered value holds the paragraph markup.

**Screen** — Highlight the About fixture, which supplies only `title.rendered`. Show its normalized title.

> About has a rendered title only. KiwiPress uses that available value for the normalized title. On your own site, decide which form you need. A plain text public view can escape the text before rendering. A formatted HTML view needs a policy for which markup it accepts.

**Pause** — Ask viewers to predict the title when `raw` is absent and to compare `record.content` with `record.meta.contentRendered`.

> We’ve learned how one record changes shape. The next step is to count a set of records, copy them into a new store, and check whether the result is ready to use.

## 7 · Rehearse an import

**Screen** — Start with an empty destination. Show the two selected collections in the written lesson snippet and run preview. Show the counts and an empty destination.

> I’m starting with posts and pages because I have a short list I can check by hand. First I ask KiwiPress to preview the transfer. It reads the selected records and tells me how many it found. I can still open the native store and see that the preview hasn’t written any records there.

**Screen** — Run transfer, open the native About record, and show draft status. Open the original in WordPress. Show the image source on a page with a featured image if you have one.

> Transfer reads the source again. It copies the normalized records into the destination and saves them when persistence is attached. I check an About page, a draft, and an image reference. The original records are still in WordPress. The image reference can still point back there, so moving the media files is a separate job if you plan to retire WordPress.

**Screen** — Contrast `toNectarine()` in the snippet with the dashboard’s already-documented transfer action. Show fixture lines for re-import and failed pages, with a label indicating expected failure.

> In the package I can create a native facade over the destination store. The dashboard transfer can switch the running app to its native mode. Before I make a real switch, I want to know what a retry does. Here, a second import replaces our edit on a matching record. And if the pages read fails after posts, some posts can already be in memory even though the final save didn’t happen.

**Pause** — Give learners three checks to do before switching a test site. Hold on “draft status, public links, media location.”

> My cutover checklist starts with a draft, a public link, and where the images are served. Once I can explain all three, I’m ready to show an editor how they’ll work with this content.
