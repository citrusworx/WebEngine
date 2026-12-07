---
"@citrusworx/juiceui": minor
---

Drive responsive spacing and size utilities from one scale variable instead of per-value media overrides.

Each utility now emits a single `calc(<value> * var(--juice-spacing-scale, 1))` declaration. Four `:root` rules — base plus the three breakpoints — set `--juice-spacing-scale` to `1`, `0.8`, `0.75`, and `0.5`.

`dist/index.css` drops from 4.43 MB to 2.22 MB raw, 439 KB to 228 KB gzip, and 199 KB to 89 KB Brotli. Rules fall from 65,958 to 32,740; rules inside `@media` fall from 33,322 to 103.

Computed values are unchanged: the fixture matrix covers 25 attributes across 1280 / 900 / 700 / 480 px, including the units that never scaled (padding and margin `px`/`%`, width and height `%`/`vw`/`vh`). Those keep plain declarations.
