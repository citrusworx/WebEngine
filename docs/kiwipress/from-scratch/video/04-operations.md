# Video Lessons 11–13 · Operate and Deploy KiwiPress

[Written lessons and code](../04-operations.md) · [Video index](README.md)

## 11 · Choose storage and restore it

**Screen** — Show memory, JSON file, Postgres, and custom adapter as four options. Open the native lab’s backup steps.

> When someone asks where Field Notes lives, I want to be able to point to the store and show how to open a backup. Our first experiment used memory. For a simple single-writer setup, we used a JSON file. If a host already operates Postgres, KiwiPress can save its snapshot there. A custom adapter is another option when the host has a different storage requirement.

**Screen** — Stop the practice writer. Copy the file to a new path, then open that copy in a separate practice instance. Show About, River Loop, Ridge Path, and the Trails definition.

> I’m stopping the writer and making a copy of the snapshot. Then I start a second instance pointed at the copy. I check a published page, a draft, and the Trails definition. A restore can look fine at first if you only check one public page, so I want evidence that the editor’s work and collection also came back.

**Screen** — Show the Postgres adapter snippet beside the same native collection calls. For a live take, reopen the contents in a second process against a disposable database.

> When I use the Postgres adapter, I change the storage configuration and keep the collection calls. Verify the save behavior for the adapter and package version you install. The store is written as a snapshot, so coordinate who is allowed to write and rehearse saving and restoring in a disposable database first.

**Pause** — Ask viewers to write down their storage location, who writes to it, and how they would verify a restore.

> A backup is something you can hand to the next person with a restore procedure. In the next lesson we’ll put those checks into a staging deployment and practice going back to a prior build.

## 12 · Deploy to staging and rehearse recovery

**Screen** — Use private staging or label a deployment diagram as an example. Show HTTPS, editor sign-in, dashboard assets, the backend, and persistent storage.

> I want to know if this setup behaves the same way after deployment. The browser loads the dashboard over HTTPS. The host handles editor sign-in and forwards the authorized requests to KiwiPress. Behind that, the backend talks to whichever store this deployment uses.

**Screen** — Open a dashboard deep link and reload. Run the signed-out check. Sign in, save a practice draft, restart the backend, and reopen it.

> A deep link should open even after a refresh. Once I’m there, I check that a signed-out request can’t read or change the protected content. Then I sign in and save a draft. After restarting the backend, I look up the exact draft again. That proves more than a health check ever could.

**Screen** — Show the same draft absent from the public page. Display a sanitized recovery inventory. If using a live restore, show the prior build on a separate restored copy.

> I also check that the public frontend still shows only published content. Then I write down what it takes to recover this installation. For a native setup that means the file or database snapshot. For WordPress it means the database and uploads. If we use Bridge, I include the pairing data and the key the backend needs to read it.

**Pause** — Ask the learner to choose one draft, one public page, and one image URL to verify after a rollback.

> Rehearse against a separate copy, and check the same records before you call it recovered. When the next person owns the site, they should know which build to restore and where to look for the data. Next we’ll see what KiwiPress Cloud can tell us before any infrastructure is created.

## 13 · Read a KiwiPress Cloud provisioning plan

**Screen** — Show the documented plan-only path and safe test input. Start the backend with the provider token unset. Open the wizard’s plan view.

> Today we’re going to read a plan. The KiwiPress wizard takes your project settings and the backend maps them into a GrapeVine blueprint. Planning lets me inspect what the setup would create before I decide whether to deploy anything.

**Screen** — In browser network tools, select `POST /provision/plan`. Point to the matching items in the response and in the displayed timeline.

> Here’s the request that builds the plan. I compare the response with the timeline and look for two things. Which host would serve the frontend? Which part of this setup carries the content state? If I can’t find those answers, I need to go back to the blueprint before I plan a handoff.

**Screen** — Show the provisioning route source for plan, apply, job status, and destroy. Keep credential values off screen.

> Apply and destroy can change real cloud resources when the backend has the required provider credentials. Job status lets the app follow an apply after it starts. For this lesson we leave those credentials unset and stay with the plan. If the wizard tries to apply automatically, the backend returns 503 because the token is missing. That’s enough to review what the app proposes and what someone would have to operate later.

**Pause** — Ask the viewer to point out the frontend host and content storage in their own plan. Compare their answers with the blueprint.

> Keep the plan with your project notes if you’ll use it again. The final lesson brings everything back to Field Notes. We’ll show a public page, an editorial change, and evidence that we can recover the content.
