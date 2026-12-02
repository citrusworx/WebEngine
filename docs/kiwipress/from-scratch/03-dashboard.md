# Lessons 8–10 · Serve content and hand it to an editor

## 8 · Put an HTTP boundary around KiwiPress

The package’s outbound client talks to WordPress. The optional inbound Seltzer gateway exposes selected KiwiPress operations to a browser or another application. It can sit in front of either storage mode.

Run [gateway.mjs](labs/gateway.mjs). It starts a private local server, generates a disposable token, and checks these routes over HTTP:

| Request | What to observe |
| --- | --- |
| `GET /__kiwipress/health` | Health is public |
| `GET /__kiwipress/cms` | Without the configured token it returns 401. With the token it reports native mode |
| `POST /__kiwipress/types` | Registers the Trails collection |
| `POST /__kiwipress/content/trails` | Creates one draft |
| `PATCH /__kiwipress/content/trails?id=…` | Updates one record using an encoded query parameter |
| `GET /__kiwipress/content/trails` | Lists the collection, including drafts |
| `DELETE /__kiwipress/content/trails?id=…` | Removes the practice record |

**Exercise.** Try updating without the ID and record the 400 response. Change the lab to request `GET /__kiwipress/types` after registration. Find the work that the gateway delegates to KiwiPress in [register.ts](../../../packages/kiwipress/src/gateway/register.ts).

**Check.** The gateway token guards routes and is not an editor account system. For deployment, authenticate editors in the host or a trusted proxy and keep the token server-side. Loopback authorization is based on the socket peer. A proxy can itself be that peer. [Gateway authentication and routes](../kiwipress-gateway.md)

## 9 · Set up and use the dashboard

From the repository root, follow the [user manual’s installation and startup steps](../kiwipress-app-lifecycle.md#installing-kiwipress). Use the local Docker stack for a disposable WordPress environment, or use the front and back workspace commands for development. For the first run, leave the server’s WordPress URL unset and give the dashboard its own practice store.

1. Open **Content** and confirm mode `nectarine` and the expected persistence.
2. Open **Pages**. Create About as a draft. Save a title-only edit, then explicitly change status and save when it is ready.
3. Open **Types**. Create Trails, open the new collection, and add a River Loop draft.
4. Restart the backend and reopen the items. Compare what the editor sees with what a published-only view should show.
5. Configure the backend for your WordPress test site. Restart it. Open Posts and Pages and confirm the mode before you change anything.
6. Save a recognizable edit to a practice WordPress page through KiwiPress. Open that page in WordPress and verify where the edit landed. Open Trails and verify that your native records still appear.

The deployment screen and editor workspace solve different problems. `/app` includes content, types, projects, and the broader Cloud dashboard. This checkout also registers a `/site` overview and draft routes. Explore them as a source exercise and compare them against the per-site dashboard plan. A route that renders in the app does not prove that provisioning deploys a separate dashboard for every site. [App routing](../../../apps/kiwipress/front/src/main.tsx) · [Per-site dashboard plan](../kiwipress-site-dashboard-plan.md)

## 10 · Preview an edit without publishing it

Use the same disposable WordPress site as the content gateway. Install and activate KiwiPress Bridge. Configure the backend’s `KIWIPRESS_SECRET_KEY` and open **Projects** to probe and pair the site with the frontend that handles preview. Follow the app setup for the correct WordPress role, URLs, and preview route. [Pairing instructions](../../../apps/kiwipress/README.md#connect-wordpress) · [Plugin setup and behavior](../../../plugins/kiwipress-bridge/README.md)

1. Record the published sentence on the About page.
2. In the connected editor, open the saved WordPress page and change that sentence. Choose **Preview**.
3. Verify the draft text in the preview tab. In a separate tab, reopen the published page and verify that it still shows the published text.
4. Check the pairing status. On the disposable setup, disconnect the pairing and observe how the Preview control changes. Pair again if you need it for the capstone.

**Follow the request.** Public health checks whether the plugin is reachable. Credential verification checks the WordPress user and permissions. The pairing saves the frontend address. The preview-link request creates a short-lived token, and the preview endpoint resolves it. The frontend needs a route that handles this workflow. The package exposes `kiwi.bridge.health()`, `verifyCredentials()`, settings access, `createPreviewLink()`, and `preview()` for integrations. Normal content operations keep using WordPress’s content REST API. [Bridge client](../../../packages/kiwipress/src/bridge/bridge.ts) · [Backend pairing routes](../../../apps/kiwipress/back/src/bridge/register.ts)

**Check.** If preview is disabled, check pairing, frontend reachability, matching gateway site, and WordPress mode before changing credentials. Keep preview tokens out of logs and shared screenshots. An expired token calls for a fresh preview link.

[Continue to operations and deployment](04-operations.md)
