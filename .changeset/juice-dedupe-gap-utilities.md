---
"@citrusworx/juiceui": patch
---

Remove the duplicate gap utility emission and refresh the tracked `dist`.

`gap-generator()` ran twice: once through `@forward './grid/grid.scss'` and again directly in `src/core/layout/layout.scss`. `dist/index.css` drops from 8.42 MB to 7.71 MB raw and from 654 KB to 604 KB gzip; rules fall from ~96k to 86,158. Selectors and declarations are otherwise unchanged.

The rebuild also brings the tracked stylesheet back in line with the source: it now includes the responsive padding scaling that `src/core/mixins.scss` generates and that npm 1.0.2 already ships. Computed styles are guarded by `libraries/juice/test/computed-style.baseline.json`; size budgets live in `libraries/juice/src/juice.size.test.ts`.
