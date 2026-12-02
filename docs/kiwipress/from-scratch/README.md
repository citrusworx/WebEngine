# KiwiPress: From Scratch

Build **Field Notes**, a small publishing site with an About page and a collection of trail reports. Begin with a blank Node project, add durable content storage, then connect an existing WordPress site. Finish by rehearsing a content move, handing the editor a working dashboard, and proving that backups can be restored.

This course is for developers, technical site owners, and editors who want to understand the system they will use. Basic command-line and JavaScript skills are enough for the package labs. The dashboard exercises walk through the editor’s work in the browser.

Teaching or recording the course? Use the [video scripts and recording guide](video/README.md) alongside these lessons.

## Course path

| Lessons | Build and verify | What you need |
| --- | --- | --- |
| [1–3 · Native CMS](01-native.md) | Create, publish, query, and persist Field Notes content | Node.js 24 and npm, or this checkout with dependencies already installed |
| [4–7 · WordPress and migration](02-wordpress.md) | Read and edit WordPress, discover its content types, normalize records, and rehearse an import | Core lab runs with an HTTP fixture. Live work needs a disposable WordPress site |
| [8–10 · Gateway, dashboard, and Bridge](03-dashboard.md) | Serve guarded CMS routes, hand off the editor workflow, and preview a WordPress draft | Dashboard and Bridge need the repository app and local services |
| [11–13 · Operation and deployment](04-operations.md) | Restore content, rehearse deploy and rollback, and inspect a cloud plan | Local restore uses file storage. Postgres needs a disposable database. Cloud planning uses the app |
| [14 · Capstone and answers](05-capstone.md) | Deliver a working public view, demonstrate the author workflow, and assess what you can operate | Complete the relevant local labs. Use live WordPress for a connected-site handoff |

Allow roughly a day for the package and dashboard path, plus time to set up WordPress and rehearse deployment. Treat the exercises as checkpoints you can return to.

## The three pieces

- **Node package.** WordPress REST clients, native collections, transfer, storage adapters, and optional HTTP gateway registration.
- **KiwiPress app.** The browser dashboard and its backend. Posts and Pages follow the configured storage mode. Native custom collections stay in KiwiPress.
- **KiwiPress Bridge.** The WordPress plugin and pairing flow used for connected draft preview. WordPress content reads and writes use the WordPress REST API.

When an exercise says *publish*, it means the record’s status changes. The public site you build chooses what to display and how often it fetches published content.

## Ways to run the course

**In this checkout.** With workspace dependencies and package builds already available, run the linked `.mjs` labs from the repository root. For example:

```sh
node docs/kiwipress/from-scratch/labs/native.mjs
```

**In an empty folder.** Follow Lesson 1, install the npm dependencies, then copy the `labs` directory into your project. Use `node labs/native.mjs` and the equivalent paths for the other labs. The dashboard, Bridge, and provisioning chapters use the repository checkout. Check installed versions with `npm ls @citrusworx/kiwipress @citrusworx/seltzer` and keep your lockfile with the project.

## Reference map

| Area | Source or guide |
| --- | --- |
| Package entry point, exported clients, and helpers | [Exports](../../../packages/kiwipress/src/index.ts), [API reference](../kiwipress-api.md), [architecture](../../../packages/kiwipress/ARCHITECTURE.md) |
| WordPress credentials, reads, writes, and query routing | [Authentication](../kiwipress-auth.md), [domain clients](../kiwipress-domain.md), [package examples](../../../packages/kiwipress/README.md) |
| Native records, storage, and migration | [Native CMS](../kiwipress-native-cms.md), [normalization](../kiwipress-normalize.md), [transfer](../kiwipress-transfer.md) |
| Browser app, gateway, and plugin | [User manual](../kiwipress-app-lifecycle.md), [gateway](../kiwipress-gateway.md), [app README](../../../apps/kiwipress/README.md), [Bridge](../../../plugins/kiwipress-bridge/README.md) |
| Maturity and version-specific differences | [Status](../kiwipress-status.md), [package changelog](../../../packages/kiwipress/CHANGELOG.md), [per-site dashboard plan](../kiwipress-site-dashboard-plan.md) |

[Start Lesson 1](01-native.md)
