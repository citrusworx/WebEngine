# Capability Findings Register

Findings from building the CitrusWorx theme and specimen on the installed stack.
Each entry is classified as: application defect, documentation defect, skill deficiency,
unsupported capability, library defect, architectural limitation, or enhancement opportunity.

Nothing here was fixed inside a shared library. Every workaround is application-level and lives in
`apps/citrusworx/front/src/theme-ext.css` (or is documented for Phase 3).

Versions: Juice 2.0.0, Sig.js 2.0.0, generated at `libraries/juice/dist/index.css`.

---

## F-01 — Generated app themes fill every button, including outline and secondary

- **Technology**: Juice theme generator 2.0.0 (app-owned themes)
- **Expected**: `btn="outline"` and `btn="secondary"` keep a transparent background, per
  `docs/juice/juice-theme-quality.md` ("Outline chips must not dissolve into the page or inherit the
  primary CTA paint").
- **Observed**: the generator emits `[theme="id"] :where(button) { background: var(--jx-accent) }` and
  no `btn="outline"` override. Juice's own rule is `[btn=outline] { background: rgba(0,0,0,0) }` —
  specificity `(0,1,0)`, equal to the theme rule, and the theme loads later, so outline buttons are
  filled with the accent colour.
- **Evidence**: `libraries/juice/src/tools/theme-generator/index.ts` (~line 946) vs
  `libraries/juice/dist/index.css` `[btn=outline]`. Reproduced in the specimen: outline buttons were
  visually identical to primary ones until repaired.
- **Severity**: high for any app-owned theme that uses more than one button style.
- **Impact**: secondary and tertiary actions become indistinguishable from primary actions; the
  hierarchy of every page is wrong until the theme is patched.
- **Workaround**: explicit repair in `theme-ext.css` for `btn="outline"` / `btn="secondary"`, plus a
  separate repair for buttons on graphite/citrus bands.
- **Proposed action**: emit the `btn` overrides in the generator (as library themes do), or document
  that app themes must add them. Not changed here.

## F-02 — Generated themes hardcode button and surface geometry

- **Technology**: Juice theme generator 2.0.0
- **Expected**: theme YAML can express radius/border character, since geometry is part of identity.
- **Observed**: `border-radius: 999px` on buttons and `0.75rem` on inputs are literal in the template.
  There is no config key for radius, so a pill CTA is the default identity of every generated theme.
- **Evidence**: `index.ts` lines 950, 962, 1028, 1057.
- **Severity**: medium (aesthetic, but identity-defining).
- **Impact**: CitrusWorx requires architectural corners; every button would be a pill.
- **Workaround**: `theme-ext.css` sets `0.25rem` on buttons and `0.375rem` on card/panel/arch-stack/
  workflow-step.
- **Proposed action**: add optional `radius` tokens to the theme contract. Not changed here.

## F-03 — No dark-mode mechanism, no theme variants

- **Technology**: Juice 2.0.0
- **Expected**: a supported way to express light and dark from one theme, or at least documented
  guidance.
- **Observed**: `prefers-color-scheme` and `color-scheme` do not appear in `src/` or `dist/`. The
  generator emits one selector and one token block. There is no `mode`, no variant, no media query.
- **Evidence**: repository-wide search of Juice source and dist; generator config type has no mode
  field.
- **Severity**: high for any product needing both modes.
- **Impact**: dark mode becomes a second theme with a duplicated palette, plus a pre-paint script to
  avoid a flash. Two sources must be kept in sync by discipline and a drift check.
- **Workaround**: `citrusworx` and `citrusworx-dark`, one inline resolver, two-theme drift check.
- **Proposed action**: record as an ecosystem gap; a variant mechanism is a library change and needs
  authorization.

## F-04 — Theme-level fonts are not loaded automatically

- **Technology**: Juice 2.0.0 + `scripts/vite-plugin-font-links.mjs`
- **Expected**: a theme that names `--jx-body-font` gets its families loaded, or the docs warn loudly.
- **Observed**: the font-links plugin scans source for `font="…"` attribute usages only. A family
  declared solely in theme YAML produces a CSS `font-family` with no `@font-face` or `<link>`.
- **Evidence**: `scripts/vite-plugin-font-links.mjs` (`usedValues` matches `/\bfont="([^"]+)"/g`);
  `apps/miamakes/front/index.html` contains no font link for its theme families.
- **Severity**: medium; a silent, visually obvious failure (fallback font with correct layout).
- **Impact**: Korolev and Inter must be linked explicitly on every page; a future app that copies the
  theme but not the links silently loses the identity.
- **Workaround**: documented in `design/README.md`; Phase 3 adds the links.
- **Proposed action**: generator emits a comment listing required families, or the plugin reads theme
  YAML. Not changed here.

## F-05 — `fontSize` caps at 3rem, so display type needs application CSS

- **Technology**: Juice 2.0.0
- **Expected**: a declarative way to reach editorial display sizes (64–88px).
- **Observed**: `fontSize` has exactly five values: 0.75 / 1.25 / 1.5 / 2 / 3 rem. The base `h1`
  clamp tops at 3rem. `[hero-title]` sets only `max-width`.
- **Evidence**: `libraries/juice/src/core/typography.scss`; `components/hero/hero.scss`.
- **Severity**: medium.
- **Impact**: the brand's display scale is impossible without theme CSS; this is exactly what the
  Juice site itself does (`apps/juice/src/shell.css`).
- **Workaround**: `[hero-title]` / `[page-header] > h1` / `[section-header] > h2` clamps in
  `theme-ext.css`.
- **Proposed action**: an explicit display scale (J15-adjacent: bare element defaults). Record only.

## F-06 — `[arch-stack]` border and other component defaults assume a theme paint

- **Technology**: Juice 2.0.0 (`components/how-it-works`)
- **Expected**: structural borders use a neutral token.
- **Observed**: `[arch-stack] { border: 1px solid }` with no colour, so it resolves to `currentColor`
  — full-strength ink. `[stat]`, `[panel]`, `[card]` and `[code-block]` get geometry but little or no
  paint, and generated themes only paint `hero/card/panel/cta/badge/stat`.
- **Evidence**: `dist/index.css` `[arch-stack]{...border:1px solid;...}`, `[code-block]` has no
  background; probe output before repair showed `border=1px solid rgb(23,27,22)`.
- **Severity**: low–medium.
- **Impact**: harsh borders and invisible code blocks unless the theme compensates.
- **Workaround**: `theme-ext.css` sets `border-color: var(--jx-border)`, paints `[code-block]` with the
  deep surface, and restyles `[stat]` as a figure.
- **Proposed action**: note against the J16 primitive-structural-contract investigation.

## F-07 — `[eyebrow]` is inert outside one component

- **Technology**: Juice 2.0.0
- **Expected**: `[eyebrow]` is listed in the presence-attribute inventory, so it should carry base
  styling.
- **Observed**: the only rule is `[quickstart-body] > [eyebrow]`. A bare `[eyebrow]` renders as plain
  text. Same pattern for `[lede]` outside `[section-header]`, `[page-header]`, `[arch-hero-header]`.
- **Evidence**: `dist/index.css`; the specimen's section labels were unstyled until `theme-ext.css`.
- **Severity**: low.
- **Impact**: editorial label hierarchy is theme work, not Juice work.
- **Workaround**: `theme-ext.css` styles `[eyebrow]` (mono, tracked, uppercase, citrus-ink in light).
- **Proposed action**: document the scoping, or promote `[eyebrow]` to a base rule.

## F-08 — `[tier]` / `[arch-layer]` values are theme-defined, not structural

- **Technology**: Juice 2.0.0 (`how-it-works`)
- **Expected**: documentation that tier values are arbitrary and theme-painted.
- **Observed**: the only paint is `[theme="kiwipress"] [tier="content|application|runtime"]`. A new
  theme must define its own values and paint them; `tier` is not in the 117-valued-attribute inventory
  (it appears only in the presence-only list), although `[tier=…]` is used in CSS.
- **Evidence**: `kiwipress.scss` tier rules; attribute reference §2 vs §3.
- **Severity**: low (documentation/completeness).
- **Impact**: CitrusWorx defines `application`, `engines`, `infrastructure` and paints them in
  `theme-ext.css`; nothing structural breaks.
- **Proposed action**: add valued `tier` / `arch-layer` to the capability inventory; document the
  convention.

## F-09 — Capability inventory is not exhaustive for scoped attributes

- **Technology**: `juice-developer` reference set (2.0.0 pin)
- **Expected**: the "117 valued attributes" list includes every valued attribute.
- **Observed**: `tier` is valued in practice (`tier="content"`) but absent from §2. The skill already
  states validator exhaustiveness is unproven; this is a concrete instance.
- **Evidence**: reference §2 and §3; `kiwipress.scss`.
- **Severity**: low.
- **Impact**: an implementer trusting the inventory would not discover `tier` or `arch-layer`.
- **Workaround**: verified against the installed stylesheet instead of the inventory alone.
- **Proposed action**: regenerate the inventory from selector parsing that includes valued
  presence-attributes.

## F-10 — `docs/status.json` disagrees with every package manifest

- **Technology**: repository
- **Expected**: `status.json` is documented as "single source of truth for published versions"; the SEO
  plugin reads `site` from it.
- **Observed**: Juice 1.0.2 vs 2.0.0, Sig 1.1.2 vs 2.0.0, Seltzer 0.12.1 vs 0.11.0, Nectarine 0.8.0 vs
  0.6.0, KiwiPress 1.0.2 vs 0.5.0, WebEngine 0.3.2 vs 0.3.0.
- **Evidence**: `docs/status.json` vs each `package.json`; commit `c213b7fc` bumped Juice/Sig to 2.0.0.
- **Severity**: high for a site that publishes versions.
- **Impact**: the website must not render versions from this file. `scripts/check-status.mjs` would
  need a registry comparison to fix it, which is out of scope here.
- **Workaround**: Phase 1 rule — product versions on the site come from `package.json` and the
  library README, never `status.json`.
- **Proposed action**: repository maintenance task, separate from this application.

## F-11 — The Juice stylesheet is monolithic and large

- **Technology**: Juice 2.0.0 build
- **Expected**: a documented subsetting path for a marketing site.
- **Observed**: `dist/index.css` is 2,326,928 B raw / 227,494 B gzip / 91,629 B brotli, with no
  per-component CSS output (`dist/components/` contains no `.css`).
- **Evidence**: measured on the built dist.
- **Severity**: high for the LCP target.
- **Impact**: a fixed render-blocking cost of ~92 KB brotli on every first visit; must be measured, not
  assumed away.
- **Workaround**: none at application level beyond compression, caching, preload and deferring
  non-critical JS. Phase 6 measures it.
- **Proposed action**: consider layer-level entrypoints in a future Juice release (library change,
  unauthorized here).

## F-12 — Unquoted YAML list items starting with `[` break theme configs

- **Technology**: Juice theme generator (js-yaml)
- **Observed**: `- [hero] ...` in `authoring_rules` is parsed as a flow sequence and throws
  `bad indentation of a sequence entry`.
- **Severity**: low (developer ergonomics).
- **Workaround**: quote such strings.
- **Proposed action**: none required; documented here because it costs a generation cycle.

## F-13 — Track B and J15/J16 evidence is not in the repository

- **Observed**: no file under `docs/` mentions Track B, J15 or J16. The skill installation matches the
  recorded 64 files / 251,868 bytes in both scopes, but the tree digest (`9ABD65E4…`) cannot be
  reproduced because its algorithm is not recorded, and the closure amendment is absent.
- **Severity**: process/evidence only.
- **Impact**: provenance claims for the skill rest on out-of-repository records.
- **Proposed action**: store the closure record and the digest recipe with the repository.

---

## F-14 — A Vite build inlines ~2,000 icon SVGs into the stylesheet

- **Technology**: Juice 2.0.0 stylesheet + Vite 8
- **Expected**: importing the Juice stylesheet produces a stylesheet of roughly its own size.
- **Observed**: `dist/index.css` references ~2,000 icon files (`mask-image: url("./icons/…svg")`).
  With Vite's default `assetsInlineLimit` (4 KB), most are base64-inlined: the built CSS is
  **6,880 kB / 760 kB gzip**. Setting `assetsInlineLimit: 0` produces **2,409 kB / 261 kB gzip**
  plus the SVG files.
- **Evidence**: `dist/assets/main-*.css` before/after the config change; `apps/juice/dist` ships an
  even larger 10.9 MB stylesheet on the same basis.
- **Severity**: high for any performance-sensitive site.
- **Impact**: a naive build ships 760 kB of compressed CSS; even the corrected build is 261 kB gzip
  before the application's own styles.
- **Workaround**: `assetsInlineLimit: 0` in `vite.config.ts`, documented inline.
- **Proposed action**: ship an icon-free or layout-only entrypoint, or move icon masks behind a
  separate stylesheet. Library change; not done here.

## F-15 — `btn="text"` also loses to the generated theme's button fill

- **Technology**: Juice theme generator 2.0.0
- **Observed**: same cascade as F-01. The mode toggle rendered as a citrus primary button instead of a
  quiet control. `[btn=text]` is `(0,1,0)` and the theme rule is `(0,1,0)` and later.
- **Severity**: medium.
- **Impact**: controls that must stay quiet become primary actions.
- **Workaround**: `btn="text"` added to the extension's repair list.
- **Proposed action**: include text/secondary/outline in the generator output.

## F-16 — `[skip-link]` is not styled anywhere in Juice

- **Technology**: Juice 2.0.0
- **Expected**: a conventional accessibility primitive is styled, or at least documented.
- **Observed**: no `skip-link` rule exists in the stylesheet. An unstyled skip link is a visible
  "Skip to content" text block at the top of every page.
- **Evidence**: `dist/index.css` has no match; the specimen rendered it inline at the top.
- **Severity**: medium (visual, and it undermines the a11y intent of the primitive).
- **Workaround**: fixed, transform-hidden until focus, `prefers-reduced-motion` aware, in `theme-ext.css`.
- **Proposed action**: add a base rule, or document that it is an application responsibility.

## F-17 — `[btn]` paints but does not provide the button box

- **Technology**: Juice 2.0.0
- **Observed**: the padding, inline-flex layout and font are on the `button` element; `[btn]` variants
  only set colour, border and text alignment. An `<a btn>` therefore looks like an unstyled link with
  a background.
- **Severity**: medium for static sites, where navigation actions must be links.
- **Impact**: either JavaScript-driven `<button>` navigation or application CSS for link buttons.
- **Workaround**: a documented `a[btn]` block in `theme-ext.css` that supplies the box and the three
  variants used (default, outline, text), including deep-surface inversions.
- **Proposed action**: make the box attribute-driven (`[btn]` on any element), not element-driven.

## F-18 — No documented layout-only Juice stylesheet entrypoint

- **Technology**: Juice 2.0.0 package exports
- **Observed**: `./styles` is the whole stylesheet, icons included. There is no `./styles/core`,
  `./styles/layout` or similar, and the icon masks cannot be excluded from a CSS import.
- **Severity**: medium (performance ergonomics).
- **Impact**: every consumer pays for the icon system whether or not it uses `[icon]`.
- **Workaround**: none at application level beyond compression and `assetsInlineLimit`.
- **Proposed action**: consider additional entrypoints in a future release.

---

## Measured build output (Phase 3 scaffold, after the fixes)

| Asset | Raw | gzip |
| --- | --- | --- |
| `dist/assets/main-*.css` (Juice + both themes + extension) | 2,408.9 kB | 261.4 kB |
| `dist/assets/main-*.js` (Juice runtimes + mode island) | 205.6 kB | 46.1 kB |
| `dist/index.html` (nav, hero, principles, CTA, footer inlined) | 9.7 kB | 2.8 kB |

No images, no icon fetches on first paint. Fonts are two stylesheets from Google and Adobe.

---

## F-19 — Semantic element defaults paint every `header` as a surface

- **Technology**: Juice theme generator 2.0.0
- **Expected**: heading groups are not surfaces.
- **Observed**: generated themes emit `[theme="id"] :where(section, article, aside, nav, header, footer, form) { background: var(--jx-surface) }`. A `[section-header]` is a `<header>`, so on a `surfaceTone="muted"` band the heading group renders as a paper block. Visible in the first ecosystem and Juice screenshots.
- **Evidence**: generated CSS; screenshot comparison before/after the fix.
- **Severity**: medium (identity/visual, affects every aligned section header on a non-page surface).
- **Workaround**: three selectors set `background: transparent` for `[section-header]`, `[page-header]`, `[arch-hero-header]` in `theme-ext.css`.
- **Proposed action**: scope semantic defaults away from heading groups, or document `header` as a painted landmark only.

## F-20 — A `<pre>` inside a grid forces page-level horizontal overflow

- **Technology**: CSS Grid + Juice `[code-block]`
- **Expected**: `[code-block] { overflow-x: auto }` contains long lines.
- **Observed**: a grid column is `minmax(auto, 1fr)`, so the `<pre>`'s min-content width sets the column and the document scrolls sideways (`scrollWidth` 537 at 390 px). `[table-scroll]` had the correct `max-width: 100%`; the grid did not.
- **Evidence**: `document.scrollingElement.scrollWidth` measured at 360/390/768/1024 before and after; element list identified the source column as the offender.
- **Severity**: high for any documentation or demo page (mobile reflow failure).
- **Workaround**: `#juice [grid] > * { min-width: 0 }` in `home.css`.
- **Proposed action**: document the grid min-width rule in the Juice layout guidance, or apply `min-width: 0` to grid children in the library.

## F-21 — A four-column table has no mobile composition

- **Technology**: Juice `[table-scroll]` guidance
- **Expected**: documented guidance for narrow viewports.
- **Observed**: `[table-scroll]` scrolls correctly, but a four-column catalog at 390 px is only usable by horizontal scrolling. No primitive or documented pattern provides a stacked record layout.
- **Severity**: medium (usability, not a defect).
- **Impact**: the page's central content is awkward on phones unless the application restyles the table.
- **Workaround**: a `max-width: 767px` block that displays `tr`/`th`/`td` as blocks with the header row visually hidden but present for assistive technology.
- **Proposed action**: consider a documented responsive table pattern (stacked cells with `data-label`) in the Juice docs.

## F-22 — `[row][centered]` silently overrides `space="between"`

- **Technology**: Juice 2.0.0 layout utilities
- **Expected**: `row space="between" centered` spreads children and centres them vertically.
- **Observed**: `[row][centered]` (0,2,0) also sets `justify-content: center`, which beats
  `[space=between]` (0,1,0). The row centres instead of spreading — no warning, markup looks correct.
- **Evidence**: computed styles in the remediation probe; ecosystem rows and lifecycle headers aligned
  centrally until the combination was removed.
- **Severity**: medium (silent, affects any two-axis row).
- **Workaround**: never combine them; use `row space="between"` and rely on stretch, or set
  alignment in page CSS.
- **Proposed action**: document the precedence, or split alignment and distribution into utilities
  that cannot collide.

## F-23 — The theme paints every `article` as a surface

- **Technology**: Juice theme generator 2.0.0
- **Expected**: `article` used as an index item is transparent.
- **Observed**: generated themes paint `section, article, aside, nav, header, footer, form` with
  `--jx-surface`. Editorial index items therefore appear as paper blocks on a muted band, defeating
  hairline-rule layouts. Same family as F-19.
- **Evidence**: probe showed `#flagship` at `rgb(245,246,240)` on a Mist section until set transparent.
- **Severity**: medium.
- **Workaround**: `background: transparent` on index articles in page CSS.
- **Proposed action**: document the semantic default, or offer a `surfaceTargets` config key.

## F-24 — Native `<progress>` is not styled; only `[progress]` on a div

- **Technology**: Juice 2.0.0 progress component
- **Expected**: either the native element is styled, or the limitation is stated where authors look.
- **Observed**: the stylesheet targets `[progress]`, `[progress-fill]`, `[progress-label]`; there is no
  bare `progress` selector. The docs do say authors write `<div progress>`, but the markup is not
  semantic and needs `role="progressbar"` plus `aria-valuemin`/`aria-valuemax` supplied by hand when the
  runtime is absent.
- **Evidence**: `dist/index.css`; the demonstration now ships those attributes statically.
- **Severity**: low (documented, but the semantic gap is easy to miss).
- **Proposed action**: document the required ARIA trio alongside the div pattern.

## F-25 — Native list markers collide with the Juice reset

- **Technology**: Juice 2.0.0 reset
- **Expected**: a plain `<ul>` keeps usable markers.
- **Observed**: `* { margin: 0; padding: 0 }` removes list padding while `list-style` remains, so markers
  render outside the content box. In a two-column grid with short items they appear inconsistently and
  crowd adjacent text.
- **Evidence**: research list before/after; computed `padding-left: 0`.
- **Severity**: low–medium (affects any authored list).
- **Workaround**: keep the `<ul>`, remove markers, draw a 1px marker with `::before`.
- **Proposed action**: a base `ul, ol { padding-left: … }` rule in the reset, or documented guidance.

## F-26 — `[logo="text"]` is styled only inside `[login-brand]`

- **Technology**: Juice 2.0.0 navigation
- **Expected**: a documented brand/logo treatment for `nav`.
- **Observed**: `[nav-brand]` is layout only; the only `[logo=text]` rule is `[login-brand] [logo=text]`
  (font-weight 700, 1.5rem). A nav wordmark therefore inherits link ink — olive on graphite in a dark
  footer, effectively invisible.
- **Evidence**: stylesheet search; the Phase 4 footer screenshot; fixed by the surface-aware brand tokens.
- **Severity**: high for identity (the company name disappears on any deep surface).
- **Proposed action**: add a base logo treatment, or document `[logo=text]` as author-supplied.

## F-27 — `[card]` defaults to `min(100%, 30vw)`

- **Technology**: Juice 2.0.0 card component
- **Expected**: a card placed alone in a column fills the column.
- **Observed**: `[card] { width: min(100%, 30vw); margin: 0 auto }` — at 1440 the single demonstration
  card rendered 432 px inside a 576 px column. Correct for a card grid, wrong for one component.
- **Severity**: low–medium (surprising for a standalone card).
- **Workaround**: use `[panel]` for a single surfaced component; or `card-large` for 50vw.
- **Proposed action**: document the default width, or scope it to a card container.

## F-28 — `[page-header]` has no companion rule for the following section

- **Technology**: Juice 2.0.0 page header
- **Expected**: a page introduction followed by content reads as one block.
- **Observed**: `[page-header]` ships `margin-bottom: 2rem`; when it sits in its own section, that
  section's vertical padding is added on both sides, so the gap between the introduction and the first
  content block is the sum of three spacings. On ten pages the same 8–9 rem gap appeared.
- **Evidence**: Phase 5 page screenshots before the fix; computed margins.
- **Severity**: low (composition, not correctness).
- **Workaround**: author `padding-top="roomy"` on the introduction section and no bottom padding.
- **Proposed action**: document the pattern, or provide a page shell primitive that owns the
  introduction-to-content spacing.

## F-29 — Sticky navigation overlaps deep-link targets

- **Technology**: Juice 2.0.0 navigation + anchors
- **Expected**: `/products/#juice` lands with the heading visible.
- **Observed**: `[sticky]` fixes the nav to the viewport; no rule in Juice, the themes or the application
  sets `scroll-margin-top`, so every fragment link lands with the target heading under the bar. The site
  publishes many fragment links: product anchors, developer sections, footer groups.
- **Evidence**: fragment audit in `check-content.mjs` (targets exist); visual check on `/products/#juice`.
- **Severity**: medium (navigation usability, affects every deep link).
- **Workaround**: `[id] { scroll-margin-top: 5rem }` in the application stylesheet.
- **Proposed action**: ship a sticky-nav offset token, or document the requirement beside `[sticky]`.

## F-30 — Every `nav` is painted as a navigation bar

- **Technology**: Juice 2.0.0 navigation + generated theme
- **Expected**: an in-page index (`<nav aria-label="On this page">`) can be a nav landmark without
  looking like the site header.
- **Observed**: generated themes paint `nav` with `--jx-surface-strong`, a bottom border and
  `backdrop-filter: blur(18px)`. Any `<nav>` placed inside content therefore renders as a second
  navigation bar. The only options are a non-semantic `div` or an application override.
- **Evidence**: `/developers/` in-page index before `#page-index` overrode the paint; theme rule in
  `src/generated/citrusworx-theme.css`.
- **Severity**: low–medium (semantics vs appearance conflict).
- **Workaround**: `#page-index { background: transparent; border: none; backdrop-filter: none }`.
- **Proposed action**: scope the nav paint to `nav[type]`, or document that `nav` is a bar by default.

## F-31 — Error ink is bound to `page-deep` and disappears in dark themes

- **Technology**: Juice theme generator 2.0.0
- **Expected**: error text and error borders are legible on every surface.
- **Observed**: generated themes bind `--jx-banner-error: var(--jx-page-deep)`. Light themes are fine
  (page-deep is dark ink on a light page); dark themes bind it to the deepest surface, so error text is
  near-black on carbon. Axe reported a contrast violation on `/design/` in dark mode for the field error.
- **Evidence**: `src/generated/citrusworx-dark-theme.css` (`--jx-banner-error: var(--jx-page-deep)`);
  axe result before remediation; measured fix: light `#8F2F1E` (7.45:1 on Chalk), dark `#FF9B8A`
  (≈8.4:1 on Graphite).
- **Severity**: high (an error message nobody can read).
- **Workaround**: override the `--juice-banner-error`, `--juice-toast-error` and `--juice-field-error-ink`
  roles per theme in the application.
- **Proposed action**: derive error ink from a dedicated status colour, not from page depth.

## F-32 — One 264 kB gzip stylesheet, 95 % of it unused by this site

- **Technology**: Juice 2.0.0 stylesheet distribution
- **Expected**: a consumer can ship the capabilities it uses.
- **Observed**: `dist/index.css` is 32,743 rules (2.33 MB raw, 227 kB gzip). 86.7 % of the rules are
  generated numeric/colour matrices (`margin*` 33.4 %, `width`/`height`/`padding` ~11 % each, `gap` 7.7 %,
  `icon` 6.2 %). Across the ten site pages, 33,982 of 35,842 selector instances (94.8 %) never match. The
  whole sheet is render-blocking; on emulated slow 4G the site's LCP is 2.82 s against a 2.5 s target.
- **Evidence**: `phase-6-performance.md` §2–4; `design/review/phase-6/css-coverage.json`.
- **Severity**: medium (performance, not correctness).
- **Workaround**: none at application level beyond compression (Brotli 117 kB) and caching. No purge was
  attempted: attributes are dynamic and a wrong purge is silent.
- **Proposed action**: a capability-aware generation mode (declare primitives → emit those families) and
  icon subsetting. Investigation only; the generator is a shared library.

---

## Application defects fixed during this phase

| Observed | Cause | Fix |
| --- | --- | --- |
| Specimen had no layout at all | stylesheet path was two levels short (`../../libraries` vs `../../../libraries`) | corrected |
| Primary and outline buttons invisible on the graphite hero | theme fills both with graphite on a graphite band | hero button repair, inverted ink |
| CTA button invisible on the CTA band | accent fill equals the band colour | CTA button repair using `--jx-text-inverse` / `--jx-cta-background` |
| Footer headings and links unreadable on dark | theme heading ink and olive link ink used on a deep surface | `--cw-inverse-ink` / `--cw-inverse-muted` tokens and footer rules |
| Code specimen was transparent | `[code-block]` ships no paint | painted with the deep surface |
| Light ink ladder had body = heading | both `#171B16` | heading moved to `#0B0E09`; `theme:verify` now enforces the ladder |
| Stats looked like three generic cards | generator's `[stat]` treatment | borderless figures with a top rule |
| Skip link visible on every page | Juice ships no rule | fixed-position, hidden until focus |
| Mode toggle looked like a primary action | `btn="text"` lost the cascade (F-15) | added to the repair list |
| CTA link in dark mode was white on citrus | wrong token for the dark band | `--jx-text-inverse` fill with citrus ink |
| CSS bundle was 6.9 MB | Vite inlined 2,000 icon SVGs (F-14) | `assetsInlineLimit: 0` |
| Aligned section headers sat on a paper block | generator paints every `header` (F-19) | heading groups set transparent |
| Page scrolled sideways at ≤1024 px | `<pre>` set the grid column's min-content width (F-20) | `min-width: 0` on the source column |
| Ecosystem table was scroll-only on phones | no responsive table composition (F-21) | stacked record layout below 768 |
| Hero headline broke into four tight lines | 88 px display in a half-width column | 72 px cap, wider measure |
| Research section had a 500 px void | two-column split with a short left side | full-width header, two-column index |
| Lifecycle read as three generic cards | workflow recipe's card chrome | ruled timeline with mono stage numbers |
| Footer group headings were `h4` after an `h2` | heading-level skip | `h2` with a 15 px footer size |

### Final creative refinement (2026-12-15)

| Observed | Cause | Fix |
| --- | --- | --- |
| Wordmark invisible on the dark footer | `[logo="text"]` has no base style and inherits link ink (F-26) | surface-aware brand tokens + wordmark treatment |
| Mark plate invisible on deep surfaces | custom-property alias resolved at the theme root, so the inherited value never remapped | mark reads `--cw-brand-*` directly; aliases removed |
| Hero illustration read as wireframe boxes | equal-weight 1px outlines, no thickness, 9px labels | slab faces, 1.2–1.5 strokes, 11px labels, leader dashes, 2.25 spine with halos |
| Hero copy floated with dead space beneath | copy column top-aligned against a taller illustration | copy centred in its grid cell |
| Closing band absorbed half a viewport | `[cta]` ships 5rem and an explicit `expansive` added 6rem | `padding-block: 3.5rem` |
| Header-to-content gaps were 5rem | `[section-header]` margin 3rem plus a 2rem container gap | container gap `snug`; the header margin does the work |
| Research list marks inconsistent, items crowded | Juice reset drops list padding (F-25) | semantic `<ul>`, citrus tick marker, 1rem gaps |
| Supporting directory hugged the product grid | container gap reduced for the header also separated unrelated blocks | explicit 2rem top margin |
| Technology metadata sat at four different heights | single stack put the metadata row after each description | two-child stack with `space="between"` |
| Demo card 432 px wide in a 576 px column | `[card]` width `min(100%, 30vw)` (F-27) | `[panel]` for a single component |
| Demo source and render could disagree | the toggled attribute only existed on the wrapper | attribute moved into the partial; the island rewrites the listing line |
| Progress had no static role | the runtime adds `role="progressbar"`, the markup did not | role and `aria-valuemin/max` in markup |

### Phase 5 (supporting pages)

| Observed | Cause | Fix |
| --- | --- | --- |
| `/developers/` overflowed at ≤768 | `<pre>` set the grid column's min-content width (F-20 recurring) | site-wide `min-width: 0` on grid children |
| Page introductions doubled the section gap | `[page-header]` margin plus two sections' padding (F-28) | `:has([page-header])` removes the extra bottom padding |
| Ecosystem diagram dominated its band | portrait scene at full container width | 44rem centred figure |
| Ecosystem layer lists mixed conventions | inline separators and statuses | three `<ul>` lists, name + version + status |
| Research index mixed symbol and plain items | only four symbols defined | symbols removed from the index |
| Research/journal index items sat on paper blocks | theme paints every `article` (F-23) | transparent items with hairlines |
| Journal categories read as a debug list | stacked uppercase spans | category badges |
