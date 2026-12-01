# @citrusworx/webengine

Web deployment engine and kiwi kernel for CitrusWorx blueprints and environments.

## Install

```bash
npm install @citrusworx/webengine
```

## Usage

```ts
import { WebEngine, runKernelLifecycle } from "@citrusworx/webengine";
import type { Blueprint, DeploymentManifest, Environment } from "@citrusworx/types";

const engine = new WebEngine({
  blueprint,
  environment,
  deploymentManifest,
  cwd: process.cwd(),
});

await engine.init();
console.log(engine.getHealthSummary());
```

`init()` looks upward for `kiwi.config.toml`, validates it, and runs builtin kernel modules (`core`, `web`, `nectarine`, …). Opt in to Nectarine with `kernel.modules = ["core", "web", "nectarine"]` and a project `nectarine.config.yaml`. After bootstrap, call `startSeltzerFromKernel(ctx)` (or keep wiring `handle.createRoutes` + `Seltzer.init()` / `listen` yourself). Kernel bootstrap still does not auto-listen. See [docs/webengine/README.md](../../docs/webengine/README.md) and [the Nectarine kernel contract](../../docs/webengine/nectarine-kernel-contract.md).

## Runnable blueprints

`blueprints/` contains three reference projects that boot through the kernel:

- `webstore` — products and orders
- `blog` — posts and comments
- `social-network` — posts and follows

Each has `blueprint.json` (the `Blueprint` metadata), `kiwi.config.toml`, `webengine.config.json5`, `nectarine.config.yaml`, and Nectarine schema/query/API triads. They are reference projects, not a loader: WebEngine still selects modules from `kiwi.config.toml`; `Blueprint.modules` is metadata. See [docs/webengine/blueprints.md](../../docs/webengine/blueprints.md).

## Development

```bash
yarn workspace @citrusworx/webengine build
yarn workspace @citrusworx/webengine test
```
