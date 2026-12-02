# KiwiPress Campaign Rollout and Sales Guide

## Rollout

| Timing | Material | Destination |
| --- | --- | --- |
| Launch day | Landing page, main video, launch email, LinkedIn post | Landing page walkthrough |
| Later in week one | 30-second cut, developer email, personal outreach | Walkthrough for outreach and setup guide for developers |
| Week two | 15-second cut, native CMS email, follow-up social post | Built-in CMS guide or setup guide, as indicated in the copy |

Use the WordPress redesign ad with the About page footage. Use the new-project ad with the Recipes footage. Point each to the matching section of the landing page. Use tagged campaign URLs for email, social, and ads so you can compare walkthrough plays and clicks to the setup guide. If you collect feedback directly, ask whether the person could complete a test edit and where they needed help.

## Five-minute agency walkthrough

1. Start by asking where the client edits content today and who will own that work after launch.
2. Open the current About page in WordPress. Change one sentence, then preview it on the connected frontend with Bridge configured. Publish and open the custom site to show the updated page.
3. Open that page in the KiwiPress dashboard while in WordPress mode. Save an edit and confirm it in WordPress.
4. Switch to a separate native CMS demo. Open the Recipes collection and show a draft. Explain that the agency builds the public recipe pages and that the client manages the entries here.
5. Close with a specific trial. Ask the agency to connect a test copy of a real site and make one edit with the person who would normally handle it.

## Questions to use in a sales conversation

**Can we keep WordPress during a redesign?**  
Yes. The WordPress REST API supplies content to the site you build. The client can continue editing in WordPress.

**Can we move a client’s whole site?**  
KiwiPress can copy content records into its own store. Start with posts and pages, then review what the site needs for media and any plugin-specific content. Media files need their own move if you plan to retire the source.

**What does the agency still need to build?**  
The agency builds and deploys the public frontend and connects it to the chosen content store. The team also sets up editor access for its deployment.

## Product references and production checks

- The WordPress and native editing paths, custom collection workflow, and test-site setup are documented in the [KiwiPress user manual](../kiwipress-app-lifecycle.md#using-the-dashboard) and implemented through the [collection routes](../../../packages/kiwipress/src/gateway/register.ts).
- Bridge draft preview requires a paired plugin and a frontend that handles preview. Record the path with your demo frontend before locking the video. [Bridge documentation](../../../plugins/kiwipress-bridge/README.md#what-lockdown-does)
- Package preview counts the selected source records. Transfer copies normalized records, and a repeat import can replace matching records in the native store. Media file copying is a separate task. [Transfer guide](../kiwipress-transfer.md) · [Transfer implementation](../../../packages/kiwipress/src/core/WPSync.ts)
- The Node package has a standalone entry point. The guide covers both WordPress and native mode. [Developer setup](../kiwipress-getting-started.md) · [Package exports](../../../packages/kiwipress/package.json)
- Confirm the public walkthrough, setup, and guide URLs before replacing the outreach link fields or placing buttons. Use the current product status when approving any additional claims about hosting, dashboard maturity, or package release versions. [Product status](../kiwipress-status.md)
