# WebEngine runnable blueprints

Reference `Blueprint` projects that actually boot through the WebEngine kernel:

- `webstore` - products, orders
- `blog` - posts, comments
- `social-network` - posts, follows

Each directory contains:

- `blueprint.json` - the `Blueprint` metadata (`modules`, `adapters`, `services`)
- `kiwi.config.toml` - enables `core`, `web`, and `nectarine`
- `webengine.config.json5` - web runtime
- `nectarine.config.yaml` - resource triads
- `schemas/` - `*Schema.yml`, `*Queries.yml`, `*API.yml`

These are reference projects, not a loader. WebEngine still selects kernel modules from `kiwi.config.toml`; `Blueprint.modules` is metadata. The tests copy each directory, run the kernel lifecycle, and assert Nectarine seed fallback plus generated API operations.
