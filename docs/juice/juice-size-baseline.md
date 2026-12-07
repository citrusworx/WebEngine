# Juice shipped size baseline

Measured 2026-12-07 against `libraries/juice/dist` after Phase 1 (duplicate
`gap-generator()` removed), Phase 3a (pair shorthands opt-in), and Phase 3b
(compressed output plus `manifest.json`).

Reproduce:

```bash
node scripts/juice-size.mjs          # human table
node scripts/juice-size.mjs --json   # machine report
node scripts/juice-style-matrix.mjs --write   # refresh the computed-style baseline
node scripts/juice-style-matrix.mjs           # compare against it
```

## `dist/index.css` (default `./styles`)

| Metric | Value | npm 1.0.2 | Before Phase 3b |
|---|---|---|---|
| Raw | 4.43 MB | 8.42 MB | 5.44 MB |
| gzip | 439 KB | 654 KB | 466 KB |
| Brotli | 199 KB | 255 KB | 214 KB |
| Rules | 65,958 | ~96k | 65,958 |
| Rules in `@media` | 33,322 (1.46 MB) | — | 33,322 (1.89 MB) |
| Duplicate rule bodies | 38 | 10,126 | 38 |

## Family bytes (raw)

| Family | Bytes |
|---|---|
| paddingX | 0.30 MB |
| paddingY | 0.30 MB |
| marginX | 0.29 MB |
| marginY | 0.29 MB |
| gap | 0.26 MB |
| padding | 0.24 MB |
| height | 0.23 MB |
| width | 0.22 MB |
| margin | 0.11 MB |

## Opt-in pairs sheet

`dist/utilities/pairs.css`, exported as `@citrusworx/juiceui/styles/utilities/pairs`:

| Metric | Value |
|---|---|
| Raw | 1.87 MB |
| gzip | 134 KB |
| Brotli | 41 KB |

Not loaded by `./styles`. Pair semantics: `x` is horizontal (left/right), `y` is vertical (top/bottom).

## Manifest

`dist/manifest.json` lists `index.css`, `utilities/pairs.css`, and the 14 theme
stylesheets with byte size and `sha256`. 16 files.

## Themes

14 files; largest 0.06 MB (compressed).

## Notes

- `dist/index.css` is written by **gulp-sass** (`stylesCore` in `gulp.ts`), not Vite. Core, themes, and the pairs entry compile with `style: "compressed"`.
- The tracked `dist` was stale before this work: it lacked the responsive padding scaling the source generates and that npm 1.0.2 already ships. The rebuild matches npm behavior and removes the doubled gap rules.
- Contract tests read CSS through `libraries/juice/test/css-text.ts`. It re-expands compressed output for assertions (declaration spacing, selector lists, `@media`/`@supports` preludes, `.5` → `0.5`, `rgba(0,0,0,0)` → `transparent`). The shipped bytes stay compressed.
- Computed styles are guarded by `libraries/juice/test/computed-style.baseline.json` (13 fixtures × 4 viewports) and have not changed.
- Budgets live in `libraries/juice/src/juice.size.test.ts` and run with `yarn verify:juice`.
