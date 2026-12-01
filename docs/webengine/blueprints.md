# WebEngine Runnable Blueprints

Three reference projects under `engines/webengine/blueprints/` that boot through the WebEngine kernel:

| Blueprint | Resources | Port |
|---|---|---|
| `webstore` | products, orders | 9201 |
| `blog` | posts, comments | 9202 |
| `social-network` | posts, follows | 9203 |

## What is in each directory

```text
blueprints/<name>/
  blueprint.json          # Blueprint metadata: modules, adapters, services
  kiwi.config.toml        # kernel.modules = ["core", "web", "nectarine"]
  webengine.config.json5  # web runtime (host, port, name)
  nectarine.config.yaml   # resource triads
  schemas/<resource>/
    *Schema.yml
    *Queries.yml
    *API.yml
```

`webstore` uses `commerce: "native"` and `storage: "s3"`; `blog` uses `cms: "nectarine"` and `storage: "s3"`; `social-network` uses `storage: "s3"`. Those adapter names are declarative intent, not loaded implementations.

## What “runnable” means

These are reference projects, not a scaffold command and not a blueprint loader:

- WebEngine selects modules from `kiwi.config.toml`.
- `Blueprint.modules`, `adapters`, and `services` are metadata; the kernel does not read them.
- With no `PG_*` environment and `fallback.seed: true`, the Nectarine module reports seed fallback instead of connecting to Postgres.
- The tests copy each directory, run `WebEngine.init()`, assert `getHealthSummary().allOk`, and check that the Nectarine handle lists `/api/*` operations.

## Run the test

```bash
yarn workspace @citrusworx/webengine test -- src/blueprints.test.ts
```

## Extending

Add a directory with the same shape and add its name to `blueprintNames` in `src/blueprints.test.ts`. Keep `modules` limited to real kernel module ids (`core`, `web`, `native`, `embedded`, `nectarine`) until a loader exists.
