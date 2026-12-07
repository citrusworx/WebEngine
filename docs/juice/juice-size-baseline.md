# Juice shipped size baseline

Measured 2026-12-07 against `libraries/juice/dist` after the Phase 1 build
(duplicate `gap-generator()` include removed; the tracked `dist` refreshed from
current source).

Reproduce:

```bash
node scripts/juice-size.mjs          # human table
node scripts/juice-size.mjs --json   # machine report
node scripts/juice-style-matrix.mjs --write   # refresh the computed-style baseline
node scripts/juice-style-matrix.mjs           # compare against it
```

## `dist/index.css`

| Metric | Value | npm 1.0.2 | Stale repo dist |
|---|---|---|---|
| Raw | 7.71 MB | 8.42 MB | 8.56 MB |
| gzip | 604 KB | 654 KB | 637 KB |
| Brotli | 252 KB | 255 KB | 244 KB |
| Rules | 86,158 | ~96k | 92,609 |
| Rules in `@media` | 33,322 (1.89 MB) | — | 37,255 (2.09 MB) |
| Duplicate rule bodies | 38 | 10,126 | 10,126 |

## Family bytes (raw)

| Family | Bytes |
|---|---|
| padding | 1.45 MB |
| margin | 1.23 MB |
| paddingX | 0.37 MB |
| paddingY | 0.37 MB |
| marginX | 0.36 MB |
| marginY | 0.36 MB |
| gap | 0.35 MB |
| height | 0.29 MB |
| width | 0.28 MB |

## Themes

14 files; largest 0.08 MB.

## Notes

- `dist/index.css` is written by **gulp-sass** (`stylesCore` in `gulp.ts`), not Vite.
- The stale repo `dist` lacked the responsive padding scaling that `src/core/mixins.scss` generates and that npm 1.0.2 already ships. The rebuild matches npm's computed behavior and additionally removes the doubled gap rules (npm still emits 8 blocks for `[gap="0.5"]`; the rebuild emits 4).
- Brotli barely changes (255 → 252 KB) because the now-removed duplicate rules compressed almost for free. The gain is raw bytes and 6,451 fewer rules to parse and match.
- Compression is **not** enabled yet. It produced 6.30 MB / 575 KB / 240 KB in a trial build, but Sass compressed output removes declaration spaces and attribute quotes, which breaks 38 assertions in the artifact, icon, and typography contract tests. That migration belongs with the Phase 3 packaged artifact, not with this dedupe.
- Budgets live in `libraries/juice/src/juice.size.test.ts` and run with `yarn verify:juice`.
- The computed-style baseline (`libraries/juice/test/computed-style.baseline.json`) records 14 attribute fixtures at 1280 / 900 / 700 / 480 px.
