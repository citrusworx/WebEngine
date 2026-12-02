# KiwiPress per-site dashboard plan

## Goal

Give editors and agency teams one workspace to manage the content of a KiwiPress site. The dashboard opens at `/site` and uses the CMS configured for that deployment. KiwiPress Cloud at `/app` continues to handle projects, provisioning, and billing.

The local dashboard already has an Overview and a draft editor. The create, reopen, edit, and save flow has been verified. The next milestone is to find and publish posts and pages from the per-site dashboard.

## What the dashboard looks like

```text
KiwiPress / Acme Studio                                  View site ↗

Overview    Posts    Pages    Collections    Settings

Pages                                                    [New page]

[Search pages…                           ]    [All statuses ▾]

Title                        Status           Last edited
Home                         Published        Nov 26
About                        Draft            Nov 25
Services                     Published        Nov 24
```

Keep the site name visible throughout the workspace. Show **View site** when the deployment has a public URL. On narrow screens, let the navigation and filters wrap and give each content row enough space for its title, status, and date. Add navigation entries as their screens become usable.

Use **Juice and Sig.js only** for UI and styling. Use the existing Juice KiwiPress theme, documented Juice attributes and components, and semantic HTML. Use Sig.js for routing, reactive state, and rendering. Keep app-specific CSS, custom classes, inline styles, and additional UI libraries out of the per-site dashboard. Where Juice lacks a suitable component, simplify the layout using its existing primitives.

## Build in this order

### 1. Posts, Pages, and publishing

- Add **Posts** at `/site/posts` and **Pages** at `/site/pages`. Share the list implementation across both screens. Show title, status, and last edited date, with newest edits first. Provide a case-insensitive title search and a status filter with **All statuses** as the default. Give loading, empty, no-match, and load-failure states distinct messages. Allow a retry when loading fails.
- Keep **Overview** as the landing screen. Show the content source, recent drafts, and **New post** and **New page**. Preserve the existing `/site/drafts/:kind` and `/site/drafts/:kind/:id` routes so current entry points keep working. Add `/site/content/:kind/:id` for opening items of any status, with `kind` restricted to `posts` and `pages`. Give missing items a way back to their list.
- Reuse the current title and content editor for both collections. For a draft, offer **Save draft** and **Publish**. Save a new item as a draft before offering publication. For an item already published, offer **Save changes**. For pending, private, and other existing statuses, preserve the status on **Save changes** and reserve status transitions for a later milestone. Confirm success from the server response. Keep the editor contents intact if a save fails, and disable repeat submissions while one is in flight.
- Use the existing CMS and collection APIs. Reuse the shared content normalization and send `status: "publish"` only for the explicit **Publish** action. Use the returned status to update the editor and refresh collection data when returning to a list. Update only the title and body on ordinary saves so the existing slug and status are preserved.
- In WordPress mode, publishing changes the item's status in WordPress. Any public KiwiPress URL remains a separate, manual decision. This milestone adds no route assignment interface or automatic mapping.

### 2. Collections

- Add **Collections** at `/site/collections`. Reuse the existing type registry and collection API to create and edit definitions, then use the same list and editor patterns for entries.
- Open a registered collection at `/site/collections/:slug`. Show its label, entries, and **New entry**. Let the type definition supply the statuses. Custom collections use KiwiPress native storage in either CMS mode.

### 3. Site settings and deployment

- Add **Settings** at `/site/settings` with the site name, public URL when configured, active content source, and WordPress Bridge connection status when applicable. Start with read-only settings. Use the deployment's configuration and existing status endpoints.
- Document how to open the per-site dashboard from a site deployment. Before wiring it into provisioning, verify that the intended site's dashboard reaches only that site's CMS and that production access to its editor and CMS endpoints requires authentication. Keep the App Beta gate open until the Content and Collections workflows have been verified.

## Acceptance checks

| Check | Expected result |
| --- | --- |
| Draft workflow | Create a post and a page from Overview, reopen them from Recent drafts, and save edits. Confirm the edits after reload. |
| Find content | Search by title and filter by status on both lists. Verify loading, empty, no-match, and retry behavior. |
| Publish | Publish a draft post and page in the local native CMS. Reopen them and confirm **Published** in the editor and list after reload. Verify that a normal save preserves the existing slug and status. |
| WordPress | Open an existing WordPress page in WordPress mode. Publish a test draft, verify the status in WordPress, and confirm that publishing created no public KiwiPress route. |
| Save failure | Simulate a failed save. The form retains the edits, reports the error, and can retry. |
| Navigation and layout | Verify deep links, browser Back, keyboard use, and narrow and desktop widths. Check that the Cloud dashboard still opens at `/app`. |
| Collections and deployment | Create a custom collection and save an entry, then reopen it after restart. Verify site scoping and authenticated access in the deployment test. |

Run the existing frontend tests and production build. Exercise the completed flows in the local Docker stack and attach the results to the [App Beta gate](https://app.notion.com/p/410927dfe7ae8148aac4e4ffc791d2c8).
