# WebEngine

`@citrusworx/webengine` is the workspace orchestration package for the CitrusWorx stack.

It is a local kernel and a lifecycle sketch, not a CLI, not a deployer, and not the thing you ship a site through today. It loads a project config, resolves a module graph and runs a short kernel lifecycle. Its infrastructure-shaped methods are still stubs that resolve immediately.

This page is the engine **reality check**. If you want a reading path through the libraries WebEngine is *meant* to compose, start with [Make A Web App With WebEngine](./make-a-web-app.md). That hub is the course outline. This page is what `engines/webengine/src/` actually is.

## Who this is for

- Someone who heard "WebEngine" and needs to know what to use *instead* right now (the libraries)
- Someone implementing future lifecycle methods and needing the intended order
- Readers of the course hub who have reached **chapter 6** — contracts, then future glue

You do not need WebEngine to build a web app in this repo. You need Juice, Sig.js, Nectarine, and Seltzer. WebEngine is the intended glue around those libraries.

## Why it exists

CitrusWorx is a stack of independent libraries on purpose. Juice should not talk to DigitalOcean. Nectarine should not own DNS. Grapevine should not parse a WordPress post.

Something still has to own **order**: build the environment, build the app, secure it, deploy it, watch it, scale it, kill it, clean it up. That something is WebEngine.

The philosophy is the same as Juice's attribute-first split:

- **Libraries own capability** (style, signals, data, HTTP, cloud, domains)
- **WebEngine owns sequence** (when those capabilities run, and with which contracts)
- **Types own vocabulary** (`Blueprint` / `Environment` / `DeploymentManifest`)

The kernel is real but local. `init()` searches upward for `kiwi.config.toml`, loads and validates it, computes the module closure, topologically sorts it, and runs `scaffold → bootstrap → health` in dependency order. With no config it falls back to a blueprint-only path and skips the kernel. What it does **not** do is provision, secure, deploy or operate infrastructure; the eight infrastructure methods still `return Promise.resolve()`.

## Mental model

Three objects in, a local kernel, then an intended infrastructure sequence:

```
constructor({ blueprint, environment, deploymentManifest })
        |
        v
     init()          — find and load kiwi.config.toml; module closure and toposort
        |
        v
  scaffold -> bootstrap -> health        (local kernel, dependency order)
        |
        v
  buildEnvironment() -> buildApplication() -> secureEnvironment()
        |
        v
  deployApplication() -> monitorApplication() -> scaleApplication()
        |
        v
  killApplication() -> cleanupEnvironment() -> teardown()
```

The kernel runs locally: it reads config and module handles, not infrastructure. The lifecycle methods below it are the intended sequence and remain stubs that resolve immediately. `teardown()` is the exception, because it shuts down the modules `init()` loaded.

`src/` is a real tree, not a single file:

- `src/index.ts` — the `WebEngine` class, `parse`, `init`, the eight stub methods and `teardown`.
- `src/config/` — `kiwi.config.toml` discovery and loading, the Zod schemas, and runtime-config path helpers.
- `src/kernel/` — the module registry, dependency closure, topological sort, orchestrator, and the built-in modules (`core`, `web`, `native`, `embedded`, `nectarine`) plus the Nectarine-to-Seltzer route and HTTP helpers.
- `src/__fixtures__/` — the test projects and YAML/JSON5 fixtures used by the suite.

`dist/kernel/` and `dist/config/` are compiled output for that source, not leftovers.

## What it can do today

Construct the class with the three Types contracts. `parse` JSON, YAML or TOML. Call `init()` to load `kiwi.config.toml` and run the kernel when it exists, or to take the blueprint-only path when it does not. Inspect `initialized` / `initializing`, and read the loaded kernel context, health summary and Kiwi config through the getters. Generate Seltzer routes from Nectarine YAML with `createNectarineRoutes`, or host them with `startSeltzerFromKernel`. Call the eight infrastructure methods; they return resolved promises and do nothing. Call `teardown()` to shut down the kernel modules and clear the static metadata object.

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
  deploymentManifest
});

engine.parse<{ ok: boolean }>('{"ok":true}', "json"); // { ok: true }
engine.parse<{ ok: boolean }>("ok: true", "yaml");     // { ok: true }
engine.parse<{ ok: boolean }>("ok = true", "toml");    // { ok: true }

await engine.init(); // loads kiwi.config.toml when present; else blueprint-only
await engine.buildEnvironment();
await engine.buildApplication();
await engine.deployApplication();
await engine.teardown();
```

The `build*`, `secure*`, `deploy*`, `monitor*`, `scale*`, `kill*` and `cleanup*` calls "succeed" because the methods are empty promises. Nothing is provisioned. `init()` is not a deploy either.

`init()` no longer parses the blueprint name. It searches for `kiwi.config.toml`; when the file exists it loads and validates it and runs the kernel. When it does not, it records the blueprint name and environment in the static metadata and skips the kernel. Both paths return normally. That is still not a bootstrap that ships an app.

Package dependencies include `js-yaml`, `json5`, `smol-toml`, and `zod`. `src/index.ts` imports `js-yaml` and `smol-toml` for `parse`; `src/config/` imports `zod` and `smol-toml`; the `web` runtime module imports `json5` for `webengine.config.json5`. `parse` handles JSON, YAML and TOML. JSON5 is a runtime-config format, not a `parse` method target.

## Status

**Early scaffold.**

Early scaffold: the local kernel runs and is tested; no infrastructure is provisioned, deployed or secured.

Shipped:

- package `@citrusworx/webengine`
- `WebEngine` class in `engines/webengine/src/index.ts`
- constructor fields typed against `@citrusworx/types`
- `parse` for JSON, YAML and TOML
- `init()` config discovery, validation, module closure, topological sort and `scaffold → bootstrap → health`
- registry and built-in modules: core, web, native, embedded, nectarine
- Nectarine-to-Seltzer route generation and `startSeltzerFromKernel`
- `teardown()` shutdown of kernel modules and metadata reset

Still scaffold or absent:

- the eight infrastructure methods: `buildEnvironment`, `buildApplication`, `secureEnvironment`, `deployApplication`, `monitorApplication`, `scaleApplication`, `killApplication`, `cleanupEnvironment`
- any provisioning, deployment, firewall or DNS action
- a CLI
- Grapevine / DNS orchestration
- production deploy, telemetry, dashboard
- JSON5 as a `parse` target (JSON5 is used only for `webengine.config.json5`)

## Placement in the ecosystem

WebEngine is meant to compose, not replace:

| Package | Role |
|---|---|
| [Types](../types/README.md) | Contracts the constructor stores, and the vocabulary the kernel uses |
| [Juice](../juice/README.md) / [Sig.js](../sigjs/README.md) | UI — use them directly |
| [Nectarine](../nectarine/README.md) / [Seltzer](../seltzer/README.md) | Data and HTTP — use them directly; the kernel can map Nectarine YAML onto Seltzer routes |
| [Grapevine](../grapevine/README.md) / [DNS](../dns/README.md) | Infra — use them directly; the engine does not call them yet |

Course hub: [Make A Web App With WebEngine](./make-a-web-app.md). Do not wait for `engine.init()` to become an app.

## Suggested reading order

1. [Make A Web App With WebEngine](./make-a-web-app.md) — the course outline (libraries first)
2. This README — engine reality
3. [Getting started](./webengine-getting-started.md) — constructor, `parse`, `init`, stubs
4. [Types](../types/README.md) — the objects the constructor takes

## Sibling docs

- [Types](../types/README.md)
- [DNS](../dns/README.md) (elective infra)
- [Stenzil](../stenzil/README.md) (advanced compiler elective)
- [KiwiPress](../kiwipress/README.md) (standalone WordPress + native CMS; [transfer](../kiwipress/kiwipress-transfer.md))

## Source of truth

- Package: `engines/webengine/package.json`
- Current source: `engines/webengine/src/` (`index.ts`, `config/`, `kernel/`, `__fixtures__/`)
- Published package README: `engines/webengine/README.md`
- Compiled output: `engines/webengine/dist/` mirrors `src/`

## Related

- [Library release gates](./library-release-gates.md) — what Juice, Sig, Seltzer, Nectarine, and Grapevine must clear before kernel scaffolding
