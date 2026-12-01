# WebEngine

`@citrusworx/webengine` is the workspace orchestration package for the CitrusWorx stack.

The kernel exists: `init()` loads `kiwi.config.toml`, runs the builtin modules, and exposes health. The later lifecycle methods (`buildEnvironment` ... `cleanupEnvironment`) are still stubs, and there is no CLI that scaffolds an app.

This page is the engine **reality check**. If you want a reading path through the libraries WebEngine is *meant* to compose, start with [Make A Web App With WebEngine](./make-a-web-app.md). That hub is the course outline. This page reflects `engines/webengine/src/`.

## Who this is for

- Someone who heard "WebEngine" and needs to know what to use *instead* right now (the libraries)
- Someone implementing future lifecycle methods and needing the intended order
- Readers of the course hub who have reached **chapter 6** â€” contracts, then future glue

You do not need WebEngine to build a web app in this repo. You need Juice, Sig.js, Nectarine, and Seltzer. WebEngine is the intended glue around those libraries.

## Why it exists

CitrusWorx is a stack of independent libraries on purpose. Juice should not talk to DigitalOcean. Nectarine should not own DNS. Grapevine should not parse a WordPress post.

Something still has to own **order**: build the environment, build the app, secure it, deploy it, watch it, scale it, kill it, clean it up. That something is WebEngine.

The philosophy is the same as Juice's attribute-first split:

- **Libraries own capability** (style, signals, data, HTTP, cloud, domains)
- **WebEngine owns sequence** (when those capabilities run, and with which contracts)
- **Types own vocabulary** (`Blueprint` / `Environment` / `DeploymentManifest`)

`init()` is now a real kernel bootstrap. The remaining lifecycle methods are still a sketch; treat them as stubs until they do work.

## Mental model

Three objects in, a sequence of named stages out:

```
constructor({ blueprint, environment, deploymentManifest })
        â”‚
        â–¼
     init()          loads kiwi.config.toml and runs the kernel
        â”‚
        â–¼
  buildEnvironment() â†’ buildApplication() â†’ secureEnvironment()
        â”‚
        â–¼
  deployApplication() â†’ monitorApplication() â†’ scaleApplication()
        â”‚
        â–¼
  killApplication() â†’ cleanupEnvironment() â†’ teardown()
```

Comments in the source say *what each stage is for* (Grapevine in `buildEnvironment`, Docker-ish artifacts in `buildApplication`, firewalls in `secureEnvironment`). The implementations `resolve()` immediately, except `teardown()`, which calls `cleanupEnvironment()` then clears a private static `metadata` object.

The kernel registry and config loader live in `src/kernel/` and `src/config/`.

`dist/kernel/` and `dist/config/` are compiled from source, not leftovers. The package ships `kiwi.config.toml` and `webengine.config.json5` at its root.

## What it can do today

Construct the class with the three Types contracts. Call `parse` for JSON. Inspect `initialized` / `initializing`. Call lifecycle methods that return resolved promises.

```ts
import { WebEngine } from "@citrusworx/webengine";
import { Environment } from "@citrusworx/types";
import type { Blueprint, DeploymentManifest } from "@citrusworx/types";

const blueprint: Blueprint = {
  name: "catalog",
  version: "0.1.0",
  description: "Catalog app",
  modules: ["nectarine"],
  adapters: {},
  services: ["api"]
};

const deploymentManifest: DeploymentManifest = {
  id: "man-1",
  createdAt: new Date(),
  projectId: "proj-1",
  blueprint,
  environment: Environment.DEVELOPMENT,
  modules: blueprint.modules,
  services: blueprint.services,
  infrastructure: { server: false, database: false }
};

const engine = new WebEngine({
  blueprint,
  environment: Environment.DEVELOPMENT,
  deploymentManifest,
  cwd: process.cwd()
});

engine.parse<{ ok: boolean }>('{"ok":true}', "json"); // { ok: true }
await engine.init();
console.log(engine.getHealthSummary()); // kernel modules + health

// The remaining lifecycle stages are still stubs.
await engine.buildEnvironment();
await engine.buildApplication();
await engine.deployApplication();
await engine.teardown();
```

The build/deploy stages still resolve immediately; only `init()` does kernel work.

With no `kiwi.config.toml`, `init()` records a blueprint-only note and skips the kernel. With one, it loads the config and runs the kernel.

`parse` supports JSON, YAML, and TOML; `init()` uses the config loader (TOML/JSON5/YAML) and Zod validation.

## Status

**Emerging.**

Shipped:

- package `@citrusworx/webengine`
- `WebEngine` class in `engines/webengine/src/index.ts`
- constructor fields typed against `@citrusworx/types`
- `parse` for JSON, YAML, and TOML
- `init()` loads `kiwi.config.toml`, validates it, and runs the kernel
- builtin modules `core`, `web`, `native`, `embedded`, `nectarine`
- health summary, kernel context, Nectarine route generation
- runnable `blueprints/webstore`, `blueprints/blog`, `blueprints/social-network`

Still scaffold:

- `buildEnvironment` / `buildApplication` / `secureEnvironment` / `deployApplication`
- `monitorApplication` / `scaleApplication` / `killApplication` / `cleanupEnvironment`
- Grapevine / DNS orchestration from those stages
- production deploy, telemetry, dashboard

## Runnable blueprints

[WebStore, Blog, and Social Network](./blueprints.md) are reference projects under `engines/webengine/blueprints/`. Each has `blueprint.json`, `kiwi.config.toml`, `webengine.config.json5`, and Nectarine schemas. The tests copy each project, run the kernel lifecycle, and assert health plus generated `/api/*` operations.

`Blueprint.modules` is still metadata; the kernel selects modules from `kiwi.config.toml`.

## Placement in the ecosystem

WebEngine is meant to compose, not replace:

| Package | Role |
|---|---|
| [Types](../types/README.md) | Contracts the constructor already stores |
| [Juice](../juice/README.md) / [Sig.js](../sigjs/README.md) | UI â€” use them directly |
| [Nectarine](../nectarine/README.md) / [Seltzer](../seltzer/README.md) | Data and HTTP â€” use them directly |
| [Grapevine](../grapevine/README.md) / [DNS](../dns/README.md) | Infra â€” use them directly; comments point Grapevine at `buildEnvironment` |

Course hub: [Make A Web App With WebEngine](./make-a-web-app.md). The kernel and blueprints run today; lifecycle stages beyond `init()` are still stubs.

## Suggested reading order

1. [Make A Web App With WebEngine](./make-a-web-app.md) â€” the course outline (libraries first)
2. This README â€” engine reality
3. [Runnable blueprints](./blueprints.md) - WebStore, Blog, Social Network kernel projects
4. [Getting started](./webengine-getting-started.md) - constructor, parse, init, stubs
5. [Types](../types/README.md) - the objects the constructor takes

## Sibling docs

- [Types](../types/README.md)
- [DNS](../dns/README.md) (elective infra)
- [Stenzil](../stenzil/README.md) (advanced compiler elective)
- [KiwiPress](../kiwipress/README.md) (standalone WordPress + native CMS; [transfer](../kiwipress/kiwipress-transfer.md))

## Source of truth

- Package: `engines/webengine/package.json`
- Current source: `engines/webengine/src/` (`index.ts`, `config/`, `kernel/`, blueprint tests)
- Runnable projects: `engines/webengine/blueprints/`
- Published package README: `engines/webengine/README.md`
- `dist/kernel/` and `dist/config/` are compiled from the current source

## Related

- [Library release gates](./library-release-gates.md) — what Juice, Sig, Seltzer, Nectarine, and Grapevine must clear before kernel scaffolding
