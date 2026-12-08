---
"@citrusworx/juiceui": minor
---

Load `[font="…"]` values automatically.

Importing `@citrusworx/juiceui` starts a font autolinker. It reads every `[font]`
value, injects one stylesheet per family (Google, or the Typekit kit for Adobe
values), dedupes against stylesheets already in the page, and observes added
markup and `font` changes. No `<link>` is required.

`startFontAutolink()` and `stopFontAutolink()` are Emerging value exports. The
catalog is generated from the SCSS by `scripts/juice-fonts.mjs` alongside the
docs table, so docs and runtime cannot drift.

`scripts/vite-plugin-font-links.mjs` gives the site apps build-time links for
first paint; the runtime then finds them already present. `styles/fonts` remains
the no-JS eager entry, and manual font links still work and are respected.
