# Phase 6 — Performance report and stylesheet investigation

## 1. Environment

Chromium 147.0.7727.15 via Playwright, Windows, Node 24.11.1, production build served by
`vite preview` on localhost. Laboratory conditions: no CDN, no real network, no field data.
Lighthouse is not installed; no Lighthouse score exists and none is claimed.

## 2. Asset sizes (production build)

| Asset | Raw | gzip | Brotli | Files |
| --- | --- | --- | --- | --- |
| CSS (Juice + both themes + app) | 2,363.5 kB | **264.1 kB** | 117.4 kB | 1 |
| JavaScript (Juice runtimes + 2 islands) | 201.3 kB | 44.8 kB | 36.3 kB | 1 |
| HTML (11 documents) | 283.6 kB | 58.7 kB | 47.6 kB | 11 |
| `og.png` | 53.1 kB | — | — | 1 |
| Icon SVGs (emitted, not requested on first load) | 1,857.1 kB | — | — | 2,021 |
| sitemap + robots | 0.8 kB | — | — | 2 |

## 3. Load runs

| Run | LCP | FCP | CLS | TTFB | Requests | Transfer |
| --- | --- | --- | --- | --- | --- | --- |
| Cold 1 | 560 ms | 448 ms | 0.0115 | 5 ms | 8 | 398.9 kB |
| Cold 2 | 496 ms | 372 ms | 0.0097 | 3 ms | 8 | 398.9 kB |
| Cold 3 | 504 ms | 376 ms | 0.0097 | 4 ms | 8 | 398.9 kB |
| Warm reload | 40 ms | 40 ms | 0.0000 | 2 ms | 16 | 396.2 kB |
| Slow 4G + 4× CPU | **2,824 ms** | 2,696 ms | 0.0000 | 3 ms | 7 | 351.1 kB |

Cold LCP average **520 ms**. First load is 8 requests: 4 stylesheets, 2 fonts, 1 script, 1 document.
Three of those stylesheets are render-blocking (the Adobe kit, Google Fonts, and the site bundle).

### Against the targets

| Metric | Target | Lab result | Field result |
| --- | --- | --- | --- |
| LCP | ≤ 2.5 s | 0.52 s local; **2.82 s on emulated slow 4G** | not measured |
| INP | ≤ 200 ms | **not measured** (no field harness, no interaction trace) | not measured |
| CLS | ≤ 0.1 | 0.0097–0.0115 | not measured |

**Conclusion:** CLS passes comfortably. LCP passes on a fast local link and **misses the objective on
emulated slow 4G**, where the 264 kB stylesheet dominates. INP is untested; the site has two small
islands, so the risk is low but unproven.

## 4. Juice stylesheet investigation

**How it is produced.** `libraries/juice/dist/index.css` is built from the library's SCSS (gulp + sass +
postcss). The site imports the whole file plus two generated theme files and two app stylesheets; Vite
concatenates them into one 2.36 MB file.

**Composition.**

| Source | Raw | gzip | Share of gzip |
| --- | --- | --- | --- |
| Juice `index.css` (32,743 rules) | 2,326.9 kB | 227.4 kB | ~86 % |
| Two generated themes | 123.3 kB | 16.2 kB | ~6 % |
| App CSS (`theme-ext`, `home`, `pages`) | ~17 kB | ~4 kB | ~2 % |
| Build/minifier overhead | — | rest | — |

**What dominates the library.** 86.7 % of Juice's rules are generated numeric or colour matrices:

| Family | Rules | Share |
| --- | --- | --- |
| `margin*` | 10,920 | 33.4 % |
| `width`, `height`, `padding` | 3,633 / 3,633 / 3,634 | ~11 % each |
| `gap` | 2,527 | 7.7 % |
| `icon` (mask URLs) | 2,022 | 6.2 % |
| colour families (`bgColor`, `fontColor`, `borderColor`, `shadow`, `hover`) | ~1,790 | ~5.5 % |
| everything else (components, layout, themes' base) | ~4,360 | ~13 % |

**Unused share.** Across the ten production pages, **33,982 of 35,842 selector instances (94.8 %)** never
matched any element. This is an upper bound on "unused" — it includes state selectors (`:hover`,
`:focus-visible`), rules for attributes this site does not use, and component variants not present — but
it is measured, not estimated.

**Duplication.** None found: the base stylesheet appears once; both themes are present by design
(16.2 kB gzip total) so the toggle is instant.

**Icon payload.** 2,021 SVGs are emitted because the stylesheet references them by URL. None is requested
on first load (0 image requests), so they cost deployment size, not transfer.

**Can the pipeline optimise safely today?** No. Juice validates nothing; attributes are dynamic; a purge
would need a full attribute inventory per page plus state selectors, and a mistake is silent. There is no
documented capability-aware mode and the generator is a shared library we are not authorised to change.

**Recommendation (investigation only).**

1. **Capability-aware generation** is the highest-value lever: a consumer declares the primitives it
   uses, and the generator emits only those families. Removing unused `margin/width/height/padding/gap`
   matrices alone would touch ~70 % of all rules.
2. **Theme-only delivery** is not the problem: themes are 6 % of the payload.
3. **Icon subsetting** would remove 2,021 files from deploys; a `[icon]` consumer list is enough.
4. **Critical CSS** would help the slow-4G LCP only if the remaining sheet were already far smaller; at
   264 kB gzip it is a second-order fix.
5. **Compression and caching** are already the best available: Brotli 117 kB, one request, immutable
   asset hashing.

No optimisation was implemented.

## 5. What the app already does right

- One CSS request, one JS request; no third-party scripts.
- SVG illustrations are inline (no image requests); the only raster asset is the 53 kB OG card, which is
  not loaded by pages.
- `assetsInlineLimit: 0` prevents icon SVGs from being base64-inlined into the CSS (that would have made
  the sheet ~6.9 MB).
- Fonts are preconnected and limited to two families; the fallback stack works with both providers
  blocked (below).

## 6. Font availability and fallback

With `fonts.googleapis.com`, `fonts.gstatic.com` and `use.typekit.net` blocked at the network layer, the
homepage still renders 7,938 characters with no horizontal overflow and the theme applied. The computed
family becomes Inter → system-ui → Segoe UI. Korolev is not available in that case, which is expected and
documented (D7).

## 7. Historical comparison

| Metric | Phase 5.1 report | Phase 6 measurement |
| --- | --- | --- |
| CSS gzip | 263.9 kB | 264.1 kB (+0.2) |
| First-load transfer | 398.8 kB | 398.9 kB |
| Lab LCP | 564 ms | 520 ms average of three runs |
| CLS | 0.0115 | 0.0097–0.0115 |

The difference is noise plus the accessibility fixes; there is no material change.
