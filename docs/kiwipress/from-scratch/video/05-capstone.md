# Video Lesson 14 · Deliver Field Notes

[Written capstone and answer key](../05-capstone.md) · [Video index](README.md)

## 14 · Deliver Field Notes

**Screen** — Run `node docs/kiwipress/from-scratch/labs/site.mjs` from the repository root. Open the address it prints. Show About Field Notes and River Loop.

> Here’s the Field Notes site we set out to build. About tells the reader what the site is for. River Loop shows up under Trails. The starter runs locally and seeds this content in memory so we can see the public view immediately. Your capstone can attach the file or database adapter you practiced earlier.

**Screen** — Open [site.mjs](../labs/site.mjs) and show the two stored trails. Highlight the published filter and escaped text rendering. Run the same script with `--check` in a second take and show the PASS line.

> Ridge Path is in the store as a draft. The public page leaves it out because we filter by status before rendering. The check looks for River Loop and confirms that Ridge Path stays off the page. We’re rendering text here, so we escape it before putting it into HTML. A site that wants formatted WordPress content would need its own rendering and sanitization rules.

**Screen** — Cut to the capstone project or a prepared dashboard. Open a practice draft and make an ordinary title edit. Show the slug and status, then publish explicitly. For the WordPress route, show the edit in WordPress and the Bridge preview if configured.

> Now I’ll hand the editor one change to make. They can save the edit, check the state of the draft, and publish when it’s ready. I can use KiwiPress’s native store, or keep About in WordPress and use the native store for Trails. Either way, I want the editor to be able to tell where their change landed.

**Screen** — Show the capstone checklist. Bring up the import counts and restored snapshot from the earlier labs. Show the artifact or result next to each checked item.

> My handoff also includes proof that protected editing rejects an unauthorized request, that I can rehearse an import, and that I can open a backup independently. If any check fails, write down which layer owns it. Is the editor reaching the right gateway? Is the source returning the record? Is the store saving it? A clear answer gives the next person somewhere to start.

**Pause** — Ask the learner to demo a public page, an editor change, and a restore without referring to the answer key. Then direct them to the checklist and code-reading exercises.

> Start by showing someone the public page. Then have them make one change and explain where it was saved. Finish by opening a backup and finding that content again. When you can walk through all three, you’re ready to hand Field Notes over.
