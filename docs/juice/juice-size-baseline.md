# Juice shipped size baseline

Measured 2026-12-07 against `libraries/juice/dist` after Phase 1 (duplicate
`gap-generator()` removed), Phase 3a (pairs opt-in), Phase 3b (compressed
output), and Phase 2 (shared spacing scale).

Reproduce:

```bash
node scripts/juice-size.mjs          # human table
node scripts/juice-size.mjs --json   # machine report
node scripts/juice-style-matrix.mjs --write   # refresh the computed-style baseline
node scripts/juice-style-matrix.mjs           # compare against it
```

## `dist/index.css` (default `./styles`)

| Metric | Value | npm 1.0.2 | Before Phase 2 |
|---|---|---|---|
| Raw | 2.22 MB | 8.42 MB | 4.43 MB |
| gzip | 227 KB | 654 KB | 439 KB |
| Brotli | 89 KB | 255 KB | 199 KB |
| Rules | 32,740 | ~96k | 65,958 |
| Rules in `@media` | 103 (0.01 MB) | 33,322 | 33,322 |
| Duplicate rule bodies | 38 | 10,126 | 38 |

## How responsive scaling works

Utilities emit one declaration:

```css
[padding="2rem"] { padding: calc(2rem * var(--juice-spacing-scale, 1)); }
```

`src/core/responsive-scale.scss` sets the variable once per breakpoint:

| Width | `--juice-spacing-scale` |
|---|---|
| ≥ 1024px | 1 |
| 768–1023px | 0.8 |
| 640–767px | 0.75 |
| < 640px | 0.5 |

Units that never scaled keep plain declarations: padding/margin `px` and `%`,
width/height `%`, `vw`, and `vh`.

## Family bytes (raw)

| Family | Bytes |
|---|---|
| padding | 0.16 MB |
| paddingX | 0.16 MB |
| paddingY | 0.16 MB |
| marginX | 0.15 MB |
| marginY | 0.15 MB |
| height | 0.15 MB |
| gap | 0.15 MB |
| width | 0.14 MB |
| margin | 0.11 MB |

## Opt-in fonts sheet

`dist/fonts.css`, exported as `@citrusworx/juiceui/styles/fonts`: 3,250 bytes (0.6 KB gzip). It carries the 35 Google Fonts imports and the Typekit kit. `dist/index.css` carries none. See [`juice-fonts.md`](./juice-fonts.md).

## Opt-in pairs sheet

`dist/utilities/pairs.css`: 1.87 MB raw, 134 KB gzip, 41 KB Brotli. Not scaled; not loaded by `./styles`.

## Manifest

`dist/manifest.json` lists `index.css`, `fonts.css`, `utilities/pairs.css`, and 14 theme files with byte size and `sha256` (17 entries).

## Notes

- `dist/index.css` is written by **gulp-sass** (`stylesCore` in `gulp.ts`). Core, themes, and pairs compile with `style: "compressed"`.
- Contract tests read CSS through `libraries/juice/test/css-text.ts`, which re-expands compressed output for assertions.
- Computed styles are guarded by `libraries/juice/test/computed-style.baseline.json`: 25 attributes × 4 viewports, including `gap` in `px`, padding/margin in `px` and `%`, and width/height in `%`, `vw`, and `vh`.
- Budgets live in `libraries/juice/src/juice.size.test.ts` and run with `yarn verify:juice`.
