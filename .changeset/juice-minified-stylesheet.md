---
"@citrusworx/juiceui": patch
---

Ship the stylesheets compressed and publish a CSS manifest.

`dist/index.css` drops from 5.44 MB to 4.43 MB raw, 466 KB to 439 KB gzip, and 214 KB to 199 KB Brotli. Themes and the opt-in `dist/utilities/pairs.css` compile with the same output style. Selectors and declarations are unchanged apart from the compressor's formatting.

`dist/manifest.json` lists every shipped CSS file with its byte size and `sha256`, so a CDN build can pin exact artifacts.

Contract tests read CSS through `libraries/juice/test/css-text.ts`, which expands compressed output for assertions (declaration spacing, selector lists, media preludes, equivalent color forms). Assertions still describe structure; computed styles are guarded unchanged by `libraries/juice/test/computed-style.baseline.json`.
