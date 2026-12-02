# Video Lessons 8–10 · Gateway Dashboard and Bridge

[Written lessons and code](../03-dashboard.md) · [Video index](README.md)

## 8 · Put an HTTP boundary around KiwiPress

**Screen** — Show the browser-to-gateway path and the separate KiwiPress-to-WordPress path. Open [gateway.mjs](../labs/gateway.mjs).

> So far our scripts could call KiwiPress directly. A browser dashboard needs an HTTP interface. We’ll use the Seltzer gateway for that. The browser sends a request to our gateway, and KiwiPress acts on the configured store. If the server is connected to WordPress, that’s a separate request going out to WordPress.

**Screen** — Highlight the gateway registration and random test token. Show the health response and the two CMS requests. Display status codes without exposing a token.

> I can ask for health without signing in. When I ask for CMS details without this lab’s token, I get 401. The same request with the token gets through and returns the current mode. In a deployed editor, your host signs users in and the server can attach the gateway token when it forwards an authorized request.

**Screen** — Run `node docs/kiwipress/from-scratch/labs/gateway.mjs`. Show the type creation, draft creation, and patch. Zoom in on the encoded query parameter.

> The lab creates a Trails type, then adds River Loop. To update that one item, I keep the collection path and pass the item ID in the query string. I can list the collection afterward and see the published status. The final request removes the disposable record.

**Pause** — Remove the ID in a practice PATCH. Show the 400 response, then restore the correct request.

> If your update returns 400, start by checking the request shape and the ID. If it returns 401, look at how the request was authorized. Those two checks narrow the problem before we even look at the content. Next we’ll see what the same operations look like to an editor.

## 9 · Set up and use the dashboard

**Screen** — Show the [installation section](../../kiwipress-app-lifecycle.md#installing-kiwipress). Record the local startup path you actually used, then open Content with mode and persistence visible.

> Let’s start with the dashboard configured for KiwiPress’s native store. I open Content first so I can see which mode I’m in and where this setup saves its data. It’s a quick check I’ll repeat later when I connect WordPress.

**Screen** — Open Pages. Create About as a draft, change its title, and save. Show the existing slug and draft status before deliberately choosing the published status.

> I’ll create About as a draft and make a small title edit. The edit is saved as a draft. When it’s ready, I choose the published status and save again. The public site still needs to read the content and decide how to display it. We’ll build that view in the capstone.

**Screen** — Create Trails in Types and add a River Loop draft. Cut to a backend restart and reopen the item.

> Now I open Types and make a Trails collection. Once it’s there, an editor has a place to add a trail report without having to remember where we put it. I restart the backend and open the draft again to check that the store kept it.

**Screen** — Cut to a WordPress-configured test backend. Show WordPress mode, edit a disposable page in KiwiPress, and verify the edit in WordPress. Return to the native Trails collection.

> After I connect a test WordPress site, Posts and Pages follow that mode. I can change a sentence here and open WordPress to see where it landed. Trails is a native collection, so its items stay in KiwiPress.

**Pause** — Ask the learner to predict where a Pages edit and a Trails edit will land before saving each one.

> If you’re handing this to an editor, walk through one real change together. Start by agreeing where the content lives. In the next video we’ll add the part that lets them see a WordPress draft before they publish.

## 10 · Preview an edit without publishing it

**Screen** — Record the current published About sentence in one tab. Open Projects on a test instance. Show pairing state with secrets and tokenized URLs hidden.

> An editor needs to see how an edit reads on the site while it’s still a draft. We’ll use KiwiPress Bridge for that. I’ve installed the plugin on our test WordPress site and paired it with a frontend that handles preview. This is the same WordPress site the dashboard uses for editing.

**Screen** — Open the existing About page in the connected editor. Change one sentence and choose Preview. Show the new sentence in the preview, then show the original sentence in the published tab.

> Here’s the current About page. I’m changing the opening sentence and choosing Preview. In the preview tab I can see the new sentence. Back on the public page, the old sentence is still there. That’s the check an editor cares about. They can review the change now and decide when to publish it.

**Screen** — Show a short flow with KiwiPress, WordPress Bridge, and the frontend. Label the preview token without displaying one.

> The plugin health check tells us it’s reachable. Credential verification tells us whether the WordPress user can perform the connection setup. When we request a preview, the plugin can create a short-lived token. The preview route uses it to load the draft. Ordinary content reads and writes still use the WordPress REST API.

**Pause** — On a disposable pairing, disconnect, reopen the editor, and have the learner identify which prerequisite is now missing. Restore the pairing after recording.

> If Preview is disabled, check the pairing, frontend reachability, and the WordPress site the gateway is using. If a preview link has expired, open a fresh one. Before a handoff, do this check with the same accounts and frontend your editor will use.
