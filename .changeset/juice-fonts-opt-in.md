---
"@citrusworx/juiceui": minor
---

Take third-party font loading out of the default stylesheet.

`@citrusworx/juiceui/styles` no longer emits 36 `@import` rules for Google Fonts and Typekit. The imports move to the additive `@citrusworx/juiceui/styles/fonts` entry (`dist/fonts.css`, 3.2 KB), which is also listed in `dist/manifest.json`.

The `[font="…"]` mapping rules stay in core: a page that writes `[font="lato"]` still gets `font-family: Lato`, but the host now links Lato from HTML (or loads the fonts entry). This removes a serialized stylesheet chain from the critical path and drops the library's implicit third-party dependency.

`docs/juice/juice-fonts.md` lists every shipped value with its Google CSS URL, generated from the SCSS by `scripts/juice-fonts.mjs`.
