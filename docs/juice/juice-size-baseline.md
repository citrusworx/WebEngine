# Juice shipped size baseline

Measured 2026-12-07 against `libraries/juice/dist` after Phase 1 (duplicate
`gap-generator()` removed) and Phase 3a (pair shorthands moved to an opt-in entry).

Reproduce:

```bash
node scripts/juice-size.mjs          # human table
node scripts/juice-size.mjs --json   # machine report
node scripts/juice-style-matrix.mjs --write   # refresh the computed-style baseline
node scripts/juice-style-matrix.mjs           # compare against it
```

## `dist/index.css` (default `./styles`)

| Metric | Value | npm 1.0.2 | Before Phase 3 |
|---|---|---|---|
| Raw | 5.44 MB | 8.42 MB | 7.71 MB |
| gzip | 466 KB | 654 KB | 604 KB |
| Brotli | 214 KB | 255 KB | 252 KB |
| Rules | 65,958 | ~96k | 86,158 |
| Rules in `@media` | 33,322 (1.89 MB) | — | 33,322 (1.89 MB) |
| Duplicate rule bodies | 38 | 10,126 | 38 |

## Family bytes (raw)

| Family | Bytes |
|---|---|
| paddingX | 0.37 MB |
| paddingY | 0.37 MB |
| marginX | 0.36 MB |
| marginY | 0.36 MB |
| gap | 0.35 MB |
| padding | 0.31 MB |
| height | 0.29 MB |
| width | 0.28 MB |
| margin | 0.13 MB |

## Opt-in pairs sheet

`dist/utilities/pairs.css`, exported as `@citrusworx/juiceui/styles/utilities/pairs`:

| Metric | Value |
|---|---|
| Raw | 2.27 MB |
| gzip | 138 KB |
| Brotli | 40 KB |
| Rules | 20,200 (10,100 padding + 10,100 margin) |

It is not loaded by `./styles`. Pair semantics now match the naming convention:
`x` is horizontal (left/right), `y` is vertical (top/bottom).

## Themes

14 files; largest 0.08 MB.

## Notes

- `dist/index.css` is written by **gulp-sass** (`stylesCore` in `gulp.ts`), not Vite.
- The tracked `dist` was stale before this work: it lacked the responsive padding scaling the source generates and that npm 1.0.2 already ships. The rebuild matches npm behavior and removes the doubled gap rules (npm still emits 8 blocks for `[gap="0.5"]`; this build emits 4).
- Brotli moves less than raw bytes because the removed rules were highly repetitive. The gain is parse and selector-matching work: 92,609 → 65,958 rules.
- Sass compression is still **not** enabled. A trial reached 6.30 MB / 575 KB / 240 KB, but compressed output removes declaration spaces and attribute quotes and broke 38 formatting-sensitive contract assertions. It moves to the packaged-artifact work with a single test migration.
- The showcase stat blocks use `paddingY`/`paddingX` instead of `padding="x-… y-…"`.
- Budgets live in `libraries/juice/src/juice.size.test.ts` and run with `yarn verify:juice`.
- The computed-style baseline (`libraries/juice/test/computed-style.baseline.json`) records 13 attribute fixtures at 1280 / 900 / 700 / 480 px.
