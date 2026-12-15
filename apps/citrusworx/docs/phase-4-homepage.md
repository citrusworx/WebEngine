# Phase 4 — Homepage Implementation

Status: **implemented, validated, and remediated. Awaiting human visual review.**
Phase 5 has not started.

---

## 1. Deliverables

| # | Deliverable | Where |
| --- | --- | --- |
| 1 | Complete homepage | `front/index.html` |
| 2 | Original hero illustration | inline SVG, `#hero-schematic` |
| 3 | Engineering philosophy | `#philosophy` |
| 4 | Verified technology index | `#ecosystem` + `src/content/products.mjs` |
| 5 | WebEngine lifecycle | `#webengine` (`[workflow]` ruled sequence) |
| 6 | Functional Juice demonstration | `#juice` + `partials/juice-demo.html` + `islands/demo.ts` |
| 7 | Research section | `#research` (`surface="cw-research"`) |
| 8 | Journal presentation | `#journal` (honest empty state) |
| 9 | Closing composition | `#closing` |
| 10 | Responsive nav and footer | `partials/nav.html`, `partials/footer.html` |
| 11 | Light and dark validation | `design/review/home-*-{360…1920}.png` |
| 12 | Production build verification | §6 |
| 13 | No-JavaScript validation | §7 |
| 14 | Accessibility results | §8 |
| 15 | Performance measurements | §6 |
| 16 | Visual evidence | 12 full pages + 22 section captures |
| 17 | Updated findings | F-19 … F-21 in `capability-findings.md` |
| 18 | Skill evaluation | §9 |
| 19 | This report | — |
| 20 | Blockers | §10 |

---

## 2. Verified product register

`front/src/content/products.mjs` is the application-owned source of every product claim. Ten entries,
each traceable to a workspace `package.json` and that package's own `docs/<library>/README.md`.
It records `status`, `statusDetail`, `notThis` (what the package explicitly is not), and `href`.

`front/scripts/check-content.mjs` runs inside `yarn build` and fails when:

- a product's name, version or status is missing from the built homepage,
- a research direction is missing,
- any of eleven unverified names appears (`Kiwi Engine`, `KiwiSys`, `MEDIAM`, `KiwiAI`, `KiwiHome`,
  `Citrode`, `Pulp`, `Registry`, `kiwichat`, `kiwimail`, `webstore`),
- placeholder copy appears (`example.com`, `changeme`, lorem ipsum, TODO, `placeholder@`),
- a `<time datetime>` exists while no article has been published.

Current result: `10 products, 8 research directions, 11 unverified names absent.`

The page stays readable HTML; the register is a data file; the check prevents drift. No templating
engine was introduced for content.

---

## 3. Section composition

| Section | Structure | Primitive decisions |
| --- | --- | --- |
| A Navigation | shared partial: brand, six links, mode control, one CTA, mobile toggle, sidebar | `nav sticky`, `[container]`, `[nav-brand]`/`[logo]`, `[nav-links]`, `[nav-actions]`, `nav type="mobile"`, `nav type="sidebar"` |
| B Hero | asymmetric at ≥768: messaging 1fr / schematic 1fr, stacked below | `[hero]` + `[grid="2x1"]`; asymmetry from `#hero` page CSS, not a new attribute |
| C Illustration | three-layer axonometric schematic, citrus dependency path, dimension bracket, mono annotations | inline SVG, `role="img"` + `<title>`/`<desc>` + `<figcaption>` |
| D Philosophy | statement + folio left, five numbered principles right | `[grid="2x1"]`, `[stack space="between"]`, `[eyebrow]` index |
| E Ecosystem | featured panel, then a real `<table>` catalog | `[panel="roomy"]`, `[table-scroll]` + `<table table>`, `[badge]` |
| F WebEngine | three phases as a ruled timeline | `[workflow]`, `[workflow-step]`, `[workflow-connector]` |
| G Juice | source left, live render right, one attribute toggled | `[grid="2x1"]`, `[code-block]`, `[panel]`, `[card]`, `[badge]`, `[eyebrow]` |
| H Research | publication header, eight directions in two columns on a dark band | `surface="cw-research"`, `[grid="2x1"]`, `[eyebrow]` state labels |
| I Journal | empty state with category chips, no dates | `[section-header]`, `[badge]` |
| J Closing | brand statement, two pathways, contact link | `[cta]`, `[cta-title]`, `[cta-note]`, `[cta-actions]` |
| K Footer | four groups as `h2` landmark headings | `[grid="4x1"]`, `[stack]` |

Structural choices follow the contract: `grid` for two-dimensional composition, `stack` for vertical,
`row` only where horizontal order is the point. No primitive was disguised as another; the hero's
asymmetry is a page-scoped override of `[hero]`'s centred presentation default, documented in
`home.css`, and the responsive contract (stack below 768) is preserved by `grid`.

### The Juice demonstration source

`partials/juice-demo.html` is included **twice**: once escaped inside `[code-block]` via
`<!-- include-code: … -->`, once live. The displayed source and the rendered result cannot drift,
because they are the same file. The toggle changes `surfaceTone` between `muted` and `strong` and
reports the current value; it is a `<button>` that ships `hidden`.

New plugin directive, ~18 lines, documented in `vite-plugin-citrusworx-site.mjs`. It reads the same
partial and HTML-escapes it. No template engine, no component layer.

---

## 4. Deviations from the brief, and why

| Brief | Implemented | Reason |
| --- | --- | --- |
| Hero 55% / 45% | 50% / 50% via `grid="2x1"` | Percentage widths plus a gap exceed the row and wrap unpredictably; `grid` carries the responsive contract and stacks automatically. The asymmetry is preserved by type size and the schematic's weight. |
| "Isometric or axonometric" illustration | flat exploded layer schematic with dimension bracket and leader lines | A flat technical parts diagram reads precisely at every width and stays legible at 26px–600px. A faux-isometric projection would have been decorative rather than informative. |
| Journal "featured article and listings" | honest empty state with planned categories | No article exists in this repository. Fabricating one would violate the same rule that governs product claims. |
| Road to Kiwi Engine series | omitted | Not present in the repository; nothing to link. |
| Display size 64–88 px | hero display capped at 72 px (`clamp(2.5rem, 4.8vw, 4.5rem)`) | In a two-column hero at 1440 the 88 px setting produced four-line, almost touching headlines. 72 px gives three balanced lines. |
| WebEngine lifecycle "horizontal connected stages" | three ruled phases with stage lists | Nine stages in a single horizontal strip is unreadable at 1024 and impossible below 768. Three phases × three stages keeps the sequence and survives the responsive collapse. |

None of these changes the architecture, the palette, or a verified capability claim.

---

## 5. Theme and extension boundaries

`theme-ext.css` grew by three blocks this phase, each justified in-file:

1. **Heading groups are not surfaces.** The generator paints every `header` element with the surface
   token, so an aligned `[section-header]` sat on a paper block against a muted band. Three selectors
   set `background: transparent` for `[section-header]`, `[page-header]`, `[arch-hero-header]`.
2. **On-deep ink for the research band** (`surface="cw-research"`): headings, body, metadata and links
   use the `--cw-inverse-*` tokens so the band works in either theme.
3. **Footer group headings are `h2`** (landmark level) but stay 15 px.

`home.css` holds page composition only: hero split, hero title measure, ruled lifecycle, the
`min-width: 0` fix for the source column, the stacked-table layout below 768, and the journal rule.

No layout framework was introduced; `theme-ext.css` still paints identity and repairs, never layout.

---

## 6. Production build and performance

```text
npx tsc --noEmit          clean
npx vite build            clean (2.3 s)
node scripts/check-content.mjs   passed
```

| Asset | Raw | gzip | brotli |
| --- | --- | --- | --- |
| `main-*.css` (Juice + both themes + extension + home) | 2,356.4 kB | 262.9 kB | 114.9 kB |
| `main-*.js` (Juice runtimes + mode + demo islands) | 201.2 kB | 44.7 kB | 36.2 kB |
| `index.html` (nav, all sections, footer inlined) | 33.9 kB | 7.4 kB | 6.0 kB |
| 2,021 icon SVGs (emitted, not requested on first load) | 1,857.1 kB | — | — |

First load: **8 requests, 395.8 kB transferred**

- 4 stylesheets (267.4 kB): juice+themes bundle, Adobe kit, Google Fonts, and the font CSS they pull
- 2 font files (76.0 kB): Inter + Korolev
- 1 script (45.0 kB), 1 document (7.4 kB)
- **3 render-blocking stylesheets** (the measurement regex reports 2 because the Google link is
  multi-line in the built HTML; the third is that link)

Laboratory timings, headless Chromium, local preview, unthrottled, single run:

| Metric | Value |
| --- | --- |
| TTFB | 6 ms |
| First contentful paint | 448 ms |
| Largest contentful paint | 568 ms |
| DOMContentLoaded | 422 ms |
| Load | 528 ms |
| Cumulative layout shift | 0.0134 |

**These are not field measurements and not a Lighthouse score** (Lighthouse is not installed in this
workspace, and throttled network conditions were not applied). The real constraint is the 262.9 kB gzip
stylesheet: on a slow connection it, not the HTML, will set LCP. That remains unmeasured.

`assetsInlineLimit: 0` is preserved (F-14). Juice source was not modified. No stylesheet pruning was
attempted: the runtime import is `@citrusworx/juiceui`, whose JS entry is a single 201 kB module that
includes every auto-enhance runtime; there is no per-component entrypoint to trim, and the navigation
runtime is required. Recorded as an ecosystem investigation, not an application change.

---

## 7. No-JavaScript

Verified with `javaScriptEnabled: false` at 390 px:

- 8,382 characters of body text render; every section is present.
- 21 internal routes are in the document.
- `theme="citrusworx"` is applied by the inline pre-paint script (which is not a module and runs
  without the JS bundle).
- The mode toggle and the demo control stay hidden (0 visible).
- The mobile sidebar is a Juice runtime feature, so on a no-JS phone the footer carries all top-level
  routes. This is a deliberate, documented fallback, not an accident.

---

## 8. Accessibility

`design/audit.mjs` (structural, deterministic checks) passes all 18:

```text
lang, single h1, one main, nav + footer landmarks, no heading-level skips,
every control named, illustration text alternatives, table scopes,
skip link present / first / targets #content / visible on focus,
visible focus ring, no positive tabindex, content without JS,
navigation without JS, theme without JS, JS-only controls hidden
```

Contrast is covered by `verify-theme.mjs` for the token pairs the page uses (14 pairs + ink ladder per
theme). Manual keyboard and screen-reader inspection was **not** performed; automated checks do not
establish WCAG conformance, and none is claimed. Two items need a human pass: the table's stacked
mobile layout under a screen reader, and the mode toggle's announcement (`aria-pressed` plus static
label "Dark mode").

---

## 9. Operational skill evaluation (Phase 4 continuation)

| Observation | Channel |
| --- | --- |
| `[section-header]` paints as a surface on non-page backgrounds | browser inspection (theme validation would not catch it; it is correct per the generator) |
| `btn="text"` loses the cascade like outline/secondary | browser inspection; the skill's non-negotiables warned about bare-element and theme rules, which is why the cause was found quickly |
| `[btn]` anchors lack the button box | capability check before writing markup, then confirmed in the browser |
| `[skip-link]` is unstyled | capability check (attribute inventory lists it; the stylesheet does not) |
| Grid column cannot shrink below a `<pre>` | browser inspection of a real 390 px page; no token or attribute test would find it |
| `[table-scroll]` clips correctly but the four-column table is poor on phones | human-style visual review of the screenshot |
| `header` element used as a heading group is painted | theme validation screenshots |

The skill prevented at least three errors before they were written: inventing a `gap="0"`, using
`fontSize` for display type, and treating `[arch-layer]` values as structural. It did not prevent the
`header`-surface mistake, which is a theme-model subtlety the skill does not cover.

Context consumption was not instrumented; no token counts are claimed. No comparative claim about the
revised skill is made, per §12 of the authorization.

---

## 10. Remaining blockers and decisions

- **D4 contact**: `/contact/` is linked but unbuilt; no address published. The homepage's enquiry line
  points at the route, not at a fabricated address.
- **D6 `/design/`**: still unbuilt; public disposition approved in principle, internal tooling stays
  out of the public route.
- **D7 Korolev**: still served from the Adobe kit; entitlement unconfirmed. Fallback stack is set and
  tested only insofar as the page renders in Chromium.
- **D8 hosting**: unchanged.
- **Phase 5 routes**: the nav and footer point at nine routes; only `/` exists. The build is not
  deployable until those pages exist — this is the largest remaining gap to production.
- **Known limitations**: icon SVGs emitted but unused; 262.9 kB gzip stylesheet; table stacking is a
  visual change only (verified by eye, not by assistive technology).

---

## 11. Review gate

The homepage is ready for human visual review. Evidence is in `design/review/`:

- `home-{light,dark}-{360,390,768,1024,1440,1920}.png` — 12 full pages
- `home-section-{hero,schematic,philosophy,ecosystem,webengine,juice,research,journal,closing,nav,footer}-{light,dark}.png` — 22 closeups

Regenerate with `node design/shoot-home.mjs http://127.0.0.1:4173/ home` while `vite preview` runs.
Phase 5 will not begin until this gate is cleared.
