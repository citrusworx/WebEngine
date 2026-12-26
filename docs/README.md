# CitrusWorx Docs

This docs folder tracks the current workspace reality first: what is published, what is implemented, and what is still mostly design work.

**Start here if you are new to the stack:** [Make A Web App With WebEngine](./webengine/make-a-web-app.md) — a course outline and reading path. **Building a full app?** Follow [Create a ToDo App using WebEngine](./webengine/todo-course/README.md). **New to Juice?** Start with the [CSS & design systems course](./juice/course/README.md). Neither page replaces the status matrix below.

## Status Matrix

Versions and maturity labels come from [`status.json`](./status.json). Package
detail lives in each package's own docs folder; this table is generated, not edited.

<!-- status-matrix:start -->
| Workspace | Package | npm | Maturity | Site | Docs |
|---|---|---|---|---|---|
| `engines/webengine` | `@citrusworx/webengine` | 0.3.2 | Early scaffold | — | [docs](./webengine/README.md) |
| `libraries/juice` | `@citrusworx/juiceui` | 2.0.0 | Stable core; forms and navigation Emerging | [site](https://juice.kiwiengine.org) | [docs](./juice/README.md) |
| `libraries/sig` | `@citrusworx/sigjs` | 2.0.0 | Stable | [site](https://sigjs.kiwiengine.org) | [docs](./sigjs/README.md) |
| `libraries/seltzer` | `@citrusworx/seltzer` | 0.13.0 | Stable core; client Emerging | [site](https://seltzer.kiwiengine.org) | [docs](./seltzer/README.md) |
| `libraries/nectarine` | `@citrusworx/nectarine` | 0.9.0 | Hostable alpha | [site](https://nectarine.kiwiengine.org) | [docs](./nectarine/README.md) |
| `libraries/grapevine` | `@citrusworx/grapevine` | 0.4.0 | Active development | [site](https://grapevine.kiwiengine.org) | [docs](./grapevine/README.md) |
| `libraries/types` | `@citrusworx/types` | 0.2.0 | Stable core types | — | [docs](./types/README.md) |
| `libraries/dns` | `@citrusworx/dns` | 0.1.0 | Early implementation | — | [docs](./dns/README.md) |
| `libraries/stenzil` | `@citrusworx/stenzil` | 0.1.0 | Early implementation | — | [docs](./stenzil/README.md) |
| `packages/kiwipress` | `@citrusworx/kiwipress` | 1.0.2 | Active development | [site](https://kiwipress.citrusworx.com) | [docs](./kiwipress/README.md) |
<!-- status-matrix:end -->

## Notes

- Learn databases with [Ask the data: SQL through Nectarine](./nectarine/database-course/README.md), a question-first course with an executable PostgreSQL lab and a companion to the Seltzer HTTP course.

- The main source of truth is the workspace code under `libraries/` and `engines/`.
- Some older docs describe planned kernel/module systems or broader product visions. Those are useful for direction, but this index describes what is actually present in the repo now.
- Package-specific deep dives still live in their existing folders, especially for Juice, Sig.js, Nectarine, Grapevine, Seltzer, and KiwiPress.
- Seltzer contributors: start with the [design overview](./seltzer/README.md), then follow the [Node study guide & course journey](./seltzer/courses.md) before extending the HTTP pipeline.
