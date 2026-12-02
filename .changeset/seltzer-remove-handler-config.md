---
"@citrusworx/seltzer": minor
---

**Breaking:** remove the deprecated `app.handler(config)` alias. `app.handler()` now takes no arguments and returns the Node request listener; passing a config is a type error and no longer stores options on `ctx.options`. Migrate `app.handler({ adapter, options })` to `app.adapter({ adapter, options })`. No-arg `app.handler()` and `app.adapter(config)` are unchanged, and `handleRequest` stays private.

This is a breaking public-API removal, so it ships as a minor under the 0.x rule. The alias was documented for removal in the next minor after 0.10.0 (0.11.0), but 0.11.0 shipped with it intact; the removal lands in the following minor.
