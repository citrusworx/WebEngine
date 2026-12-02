# Lesson 14 · Deliver Field Notes

Build and hand off a small publication with **About** and **Trails**. Choose native storage or a connected WordPress source for posts and pages. Your public frontend should read from the chosen store and display only published content. Use the native Trails collection for trail reports, even if you choose WordPress for About. An editor must be able to make a draft, save an ordinary edit, and explicitly publish.

## Make the first public view

Run [site.mjs](labs/site.mjs), then open the URL it prints. It seeds a temporary native CMS, serves an About page and published trail reports, and renders text safely as HTML. Stop it with Ctrl+C. Copy the pattern into your own project and make it durable with the adapter from Lesson 3.

For the WordPress path, use your own test site credentials server-side. Read About from the WordPress pages client, normalize the relevant content, and display it only when published. Render as escaped text for the simplest implementation. If you want formatted HTML, use the rendered field with your application’s sanitization and rendering policy. The Trails view can keep using the native store.

## Capstone checklist

| Deliverable | Evidence |
| --- | --- |
| Reproducible setup | Record the install commands, installed versions, mode, and storage choice |
| A public About page and published trail | Save a second trail as a draft and verify it stays off the public view |
| Editor handoff | Change the About title, save, and confirm the expected location. Verify the slug and prior status before publishing |
| Guarded editing | Show an unauthorized gateway request failing and an authorized editor saving successfully |
| Move rehearsal | Preview and transfer a test source or run the fixture lab. Show that the source is still available and check one copied item |
| Restore | Start a second instance against a restored backup. Show a known draft, one published item, and the Trails definition |
| Connected-site preview | If your project uses WordPress and Bridge, show the draft preview and published page side by side |
| Operator notes | Record where secrets and data live, the restore location, and who handles failed saves or transfers |

## Answer key

- **Why does the first post disappear when you start a new default instance?** It was in memory. A new instance needs the same persisted snapshot or an explicitly shared store.
- **Why are published WordPress results different from edit-context results?** WordPress applies visibility and capability rules. Authenticated edit context can expose raw fields and statuses the public view does not include.
- **Why do search and type discovery require follow-up reads?** A search hit identifies a potential result. A type definition describes a collection and its REST base. Read the corresponding item endpoint for full content.
- **Where does a dashboard edit land?** Posts and pages follow the active mode. Custom native collections stay in KiwiPress.
- **What does a transfer preview promise?** It counts records at the time of the read. The transfer reads again, copies matching records into the destination, and can replace native edits for a matching collection and ID. Media binaries stay where they were.
- **Why can you still see changes after a failed save?** Mutations can update memory before persistence completes. Inspect memory and the stored snapshot independently before deciding whether to retry saving.
- **Which secret is used for what?** WordPress credentials authorize outbound WordPress requests. The gateway token guards inbound CMS routes. Bridge pairing protection and preview tokens have their own jobs. Keep those values server-side or within the preview flow that requires them.

## Read the implementation

Trace one request in each direction. This is a useful final exercise when you need to extend KiwiPress or diagnose which service owns a failure.

1. Follow a WordPress slug read from the domain client through the route helpers and `WPRead` to `WPClient` and the outbound REST request. Trace `WPCreate`, `WPUpdate`, and `WPDelete` for mutations. [Package architecture](../../../packages/kiwipress/ARCHITECTURE.md)
2. Follow a dashboard save through the gateway to either the WordPress client or the native collection, then to storage. [Gateway source](../../../packages/kiwipress/src/gateway/register.ts) · [Native collection source](../../../packages/kiwipress/src/cms/native.ts)
3. Inspect `loadNectarineApi()` and `loadNectarineApiFile()`. Pass the former `{ trails: { get: { list: { method: "GET", endpoint: "/trails" } } } }` and inspect the parsed route description. This is a metadata loader. A host still supplies handlers and registers routes. The package runs independently of WebEngine. [Nectarine API loader](../../../packages/kiwipress/src/nectarine/api.ts)
4. Run `yarn workspace @citrusworx/kiwipress test` from the installed workspace. Read the [transfer tests](../../../packages/kiwipress/src/core/WPSync.test.ts), [persistence tests](../../../packages/kiwipress/src/cms/persistence.test.ts), and [gateway tests](../../../packages/kiwipress/src/gateway/register.test.ts) when you need to check a behavior against the checkout. The plugin has its own [end-to-end test workflow](../../../plugins/kiwipress-bridge/README.md#end-to-end-test).

[Return to the course overview](README.md)
