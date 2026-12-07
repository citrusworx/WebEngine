---
"@citrusworx/juiceui": minor
---

Move the `x-… y-…` pair shorthands out of the default stylesheet into an opt-in entry.

The syntax was undocumented. `@citrusworx/juiceui/styles` no longer emits `[padding="x-… y-…"]` or `[margin="x-… y-…"]`; the rules live in the new `@citrusworx/juiceui/styles/utilities/pairs` export (`dist/utilities/pairs.css`). The default sheet drops from 7.71 MB to 5.44 MB raw, 604 KB to 466 KB gzip, and 86,158 to 65,958 rules; the opt-in pairs sheet is 2.27 MB raw / 40 KB Brotli.

Pair semantics now follow the attribute naming convention: `x` sets left/right and `y` sets top/bottom. The prior generator had them inverted. The showcase stat blocks move to `paddingY`/`paddingX`, which preserves their rendered layout.
