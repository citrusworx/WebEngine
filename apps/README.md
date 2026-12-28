# apps/

Two kinds of app live here.

## Tracked: the library sites

These are the public face of published packages, so they are version-locked to the
repo and tracked:

| Directory | Packages |
| --- | --- |
| `juice/` | `@citrusworx/juiceapp` |
| `sigjs/` | `@citrusworx/sigjs-site`, `@citrusworx/sigjs-site-back` |
| `seltzer/` | `@citrusworx/seltzer-site` |
| `nectarine/` | `@citrusworx/nectarine-site` |
| `grapevine/` | `@citrusworx/grapevine-site` |
| `kiwiengine/` | `@citrusworx/kiwiengineapp` |

`docs/` (docs hub) joins this list when it is created.

The exception list lives in the root `.gitignore`. Build output (`dist/`), local env
files, and per-app Yarn state stay untracked even inside those directories.

## Local: everything else

Any other directory under `apps/` is git-ignored, so your own apps and the product
apps stay local to your clone. Add your own WebEngine apps here; no `.gitignore`
change is needed.

Do not commit secrets from a local app. If you promote an app into the tracked list,
name its exact path in the ignore exception rather than un-ignoring `apps/` wholesale.
