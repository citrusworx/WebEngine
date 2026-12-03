# CitrusWorx Docs

This docs folder tracks the current workspace reality first: what is published, what is implemented, and what is still mostly design work.

**Start here if you are new to the stack:** [Make A Web App With WebEngine](./webengine/make-a-web-app.md) — a course outline and reading path. **Building a full app?** Follow [Create a ToDo App using WebEngine](./webengine/todo-course/README.md). **New to Juice?** Start with the [CSS & design systems course](./juice/course/README.md). Neither page replaces the status matrix below.

## Status Matrix

| Workspace | Package | Current status | What exists today | Primary docs |
|---|---|---|---|---|
| `libraries/types` | `@citrusworx/types` | Stable core types | Shared deployment, blueprint, project, environment, server, service, and domain types | [Types](./types/README.md) |
| `libraries/sig` | `@citrusworx/sigjs` | Stable (workspace and npm **1.1.2**, published 2026-11-03 16:11 UTC, `gitHead` `e4c4a0fc`) | Signals, effects, JSX runtime, JSX dev runtime, router, optional Juice `bind` for all 32 runtimes including sheet. **1.1.1** binds 31 and does not name sheet. Sheet binds on juiceui 0.9.6+ and throws on 0.9.5. `juice:change` comes from `[sheet-overlay]` | [Sig.js](./sigjs/README.md) |
| `libraries/juice` | `@citrusworx/juiceui` | Published **1.0.2** | Published `@citrusworx/juiceui@1.0.2` (2026-12-03, `gitHead` `d710fe00`; 1.0.1 was cut but never published). Workspace `libraries/juice/package.json` is **1.0.2**. Thirty-two Emerging runtimes through sheet are in that npm cut, plus CSS-only skeleton, list, safe area, and badge. Sheet shipped in 0.9.6. The shared overlay stack shipped in **0.9.7**. npm latest is **1.0.2**. Icon button, avatar, table, skeleton, list, safe area, and `--juice-badge-*` shipped in 0.9.3. Pressable and touchable row shipped in 0.9.4. Keyboard avoider shipped in 0.9.5. Badge layout shipped in 0.9.2. All thirty-two stay Emerging. | [Juice](./juice/README.md) · [CSS/DS course](./juice/course/README.md) |
| `libraries/seltzer` | `@citrusworx/seltzer` | Implemented HTTP core (0.12.0) | Object routes, structured responses, named pipeline, builtin idempotency, generated routes, and HTTP client | [Seltzer](./seltzer/README.md) · [HTTP course](./seltzer/http-course/README.md) · [Study guide](./seltzer/courses.md) |
| `libraries/nectarine` | `@citrusworx/nectarine` | Active alpha (0.8.0) | Compiler plus PostgreSQL, MySQL, and MongoDB adapters with YAML-driven model assets | [Nectarine](./nectarine/README.md) |
| `libraries/grapevine` | `@citrusworx/grapevine` | Active development | DigitalOcean provider surface for droplets, firewalls, VPC, SSH, monitoring, and related utilities | [Grapevine](./grapevine/README.md) |
| `libraries/dns` | `@citrusworx/dns` | Early implementation | Core DNS/registrar abstractions and a ResellerClub adapter | [DNS](./dns/README.md) |
| `libraries/stenzil` | `@citrusworx/stenzil` | Early implementation | Lexer, parser, AST types, and examples for the Stenzil language | [Stenzil](./stenzil/README.md) |
| `engines/webengine` | `@citrusworx/webengine` | Early scaffold (0.3.2 cut; 0.3.1 published) | `WebEngine` lifecycle class with parse/init/build/deploy/teardown method stubs and shared type integration | [WebEngine](./webengine/README.md) |
| `packages/kiwipress` | `@citrusworx/kiwipress` **1.0.2** (cut; 1.0.1 published) | Standalone WordPress + native CMS | WP REST client, WPAuth, WPSync transfer, file/Postgres persistence, optional Seltzer gateway + `apps/kiwipress` dashboard | [KiwiPress](./kiwipress/README.md) · [Getting started](./kiwipress/kiwipress-getting-started.md) · [Tutorial](./kiwipress/kiwipress-tutorial.md) · [Status](./kiwipress/kiwipress-status.md) |

## Notes

- Learn databases with [Ask the data: SQL through Nectarine](./nectarine/database-course/README.md), a question-first course with an executable PostgreSQL lab and a companion to the Seltzer HTTP course.

- The main source of truth is the workspace code under `libraries/` and `engines/`.
- Some older docs describe planned kernel/module systems or broader product visions. Those are useful for direction, but this index describes what is actually present in the repo now.
- Package-specific deep dives still live in their existing folders, especially for Juice, Sig.js, Nectarine, Grapevine, Seltzer, and KiwiPress.
- Seltzer contributors: start with the [design overview](./seltzer/README.md), then follow the [Node study guide & course journey](./seltzer/courses.md) before extending the HTTP pipeline.
