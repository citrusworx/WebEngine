# KiwiPress From Scratch Video Scripts

A recording companion to the [written course](../README.md). The series follows Field Notes from an empty Node folder to a working publishing site and a rehearsed editor handoff.

| Episodes | Scripts | Written lessons |
| --- | --- | --- |
| 1–3 | [Build a native CMS](01-native.md) | [Native CMS](../01-native.md) |
| 4–7 | [Connect WordPress and move content](02-wordpress.md) | [WordPress and migration](../02-wordpress.md) |
| 8–10 | [Gateway, dashboard, and Bridge](03-dashboard.md) | [Dashboard and Bridge](../03-dashboard.md) |
| 11–13 | [Operate and deploy KiwiPress](04-operations.md) | [Operations](../04-operations.md) |
| 14 | [Deliver Field Notes](05-capstone.md) | [Capstone and answers](../05-capstone.md) |

## Recording format

Read the blockquotes as narration. **Screen** cues are production directions. **Pause** cues give the learner a task before showing the answer. Plan roughly 3–6 minutes per episode with screen actions and pauses. Setup downloads and longer waits can be cut between command and result. The learner’s own exercise time is separate.

Use the written lesson as the code reference. Display its relevant block or the linked lab while narrating. Leave the command and the resulting line on screen together when possible. The lab commands in these scripts assume a repository-root terminal unless the cue explicitly calls for an empty folder. Copy-and-paste alternatives for a standalone project are in the written course.

## Prepare the demos

- Keep one clean Node folder, one native dashboard example, one disposable WordPress site, and one private staging environment or staging walkthrough diagram. Seed a published About page, a published River Loop item, and a draft Ridge Path item where the lesson calls for them.
- Prepare a live WordPress test site with REST access, a test editor, and a REST-enabled custom type if available. Use a two-collection import and a fresh destination file. The transfer lab uses a local HTTP fixture. Identify it as a fixture on screen.
- Before the Bridge lesson, verify pairing and preview on the exact site and frontend you’ll record. Keep the draft sentence and the original published sentence available in separate tabs.
- Hide passwords, gateway tokens, preview URLs containing tokens, user details, and cloud credentials. Use placeholder values in configuration close-ups. Record cloud planning with `DO_TOKEN` unset.
- Where a live result is unavailable, show the relevant setup instructions or a clearly labeled diagram of the expected result. Record the actual behavior before describing a shot as a completed live demo.

## Episode descriptions

Add the matching written lesson first, followed by the relevant lab. In the WordPress episodes, state whether the video uses a local fixture or a real test installation. In the final episode, link the capstone checklist so viewers can use it to review their own project.
