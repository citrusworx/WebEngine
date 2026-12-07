# Juice shipped size baseline

Measured 2026-12-07 against `libraries/juice/dist` at workspace version 1.0.0.

Reproduce:

```bash
node scripts/juice-size.mjs          # human table
node scripts/juice-size.mjs --json   # machine report
node scripts/juice-style-matrix.mjs --write   # refresh the computed-style baseline
node scripts/juice-style-matrix.mjs           # compare against it
```

## `dist/index.css`

| Metric | Value |
|---|---|
| Raw | 8.56 MB |
| gzip | 637 KB |
| Brotli | 244 KB |
| Rules | 92,609 |
| Rules in `@media` | 37,255 (2.09 MB) |
| Duplicate rule bodies | 10,126 |

## Family bytes (raw)

| Family | Bytes |
|---|---|
| padding | 1.34 MB |
| margin | 1.28 MB |
| gap | 0.75 MB |
| paddingX | 0.39 MB |
| paddingY | 0.39 MB |
| marginX | 0.37 MB |
| marginY | 0.37 MB |
| height | 0.31 MB |
| width | 0.29 MB |

## Themes

14 files; largest 0.08 MB. They are already separate entry points.

## Notes

- `dist/index.css` is written by **gulp-sass** (`stylesCore` in `gulp.ts`), not Vite. `build.cssMinify` has no effect on it.
- Rules inside `@media` are the responsive scale overrides (×0.8, ×0.75, ×0.5). Not every family scales: integer `padding`/`margin` rem values emit a single rule, while `gap` scales. The computed-style baseline records the actual behavior per value, so later phases must match it case by case.
- Budgets live in `libraries/juice/src/juice.size.test.ts` and run with `yarn verify:juice`.
- The computed-style baseline (`libraries/juice/test/computed-style.baseline.json`) records 14 attribute fixtures at 1280 / 900 / 700 / 480 px.
