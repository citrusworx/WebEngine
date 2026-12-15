# Phase 5 — Supporting Pages

Status: **built and validated; awaiting human review.** Phase 6 not started.
Homepage unchanged; Phase 4 baseline intact.

---

## 1. What shipped

| Route | Purpose | Composition |
| --- | --- | --- |
| `/ecosystem/` | How the pieces relate | intro → dark diagram band → three layer columns → declared-dependency table → choosing/not-yet spread → CTA |
| `/products/` | Complete catalog | catalog table → per-technology detail blocks with status, "not", docs/repo/npm → supporting grid → CTA |
| `/webengine/` | The engine in depth | what it does vs status panel → four-stage lifecycle → dependency table → "what it is not" / "where to read more" → CTA |
| `/research/` | Investigations | dark masthead → eight classified areas → label definitions → reading / collaborate → footer |
| `/journal/` | Publication index | masthead with categories → "the written record that exists" → publishing / following |
| `/about/` | Company identity | manifesto → six principles → how we work → CTA |
| `/developers/` | Getting started | Juice and Sig.js quick starts with real snippets → documentation list → repositories → releases |
| `/contact/` | Channels | GitHub, direct enquiries, security, expectations → what to include → elsewhere |
| `/design/` | Design system reference | palette with measured contrast → type specimens → spacing/surfaces → elements → forms → modes → usage rules |
| `/404.html` | Not found | short, links to the four likely destinations |

Also new: `public/og.png` (1200 × 630), generated from the shipped stylesheet by `design/og.mjs`.

No page repeats another's composition. The homepage keeps its asymmetric hero; the ecosystem
page is diagram-led; products is a catalog; webengine is a specification page; research is an
index; the journal is a masthead; developers is documentation; the design page is a specimen sheet.

## 2. Architecture additions

- **One route table.** `src/site.config.mjs` now holds path, title, description and `built` for all
  ten pages. The Vite inputs, sitemap and SEO plugin read from it.
- **Per-page metadata.** Every page owns `<title>` and `<meta name="description">`; the plugin injects
  canonical, Open Graph, Twitter and image tags. The 404 is `noindex` and receives none.
- **Link verification.** `check-content.mjs` now resolves every internal `href` against the built
  output, so a nav or footer link cannot ship to a missing page.
- **Per-page audit.** `design/audit.mjs` runs the structural checks on all ten pages and keeps the
  keyboard/no-JS checks on the homepage.
- **Per-page evidence.** `design/shoot-pages.mjs` captures 30 screenshots (10 pages × light/dark/phone).
- **OG image generator.** `design/og.mjs` renders the card with the site's own CSS, so the social
  image follows the theme.
- **Shared composition rules.** `src/pages.css` holds page-level layout only: page-header rhythm,
  the ecosystem scene width, catalog stacking, index rules, specimen layout, list markers.

## 3. Content model

`src/content/products.mjs` gained `docs`, `repo` and `npm` per package (verified locations; `null`
where the repository has none, e.g. Sugar's documentation), plus `CATALOG` and `GITHUB` helpers.
`check-content.mjs` verifies that the products page carries every entry's name, version, status and
anchor, and that the research page carries all eight directions.

Publication classification is unchanged and now tested across all pages: `VISION` names are permitted
only inside `data-publication="research"` or `"planned"` regions. No vision name is published; the
research page says so in one line rather than listing unverifiable names.

## 4. Validation

```text
tsc --noEmit                     clean
vite build                       clean (11 HTML entries)
check-content                    passed: 10 pages, 11 catalog entries, 8 research
                                 directions, 27 internal links and fragments resolved,
                                 12 direction names confined, nav/footer contract matched
theme drift / contrast           passed, both themes
structural audit                 10 pages × 9 checks + homepage keyboard/no-JS: all pass
responsive overflow              360 / 390 / 768 / 1024 / 1440 / 1920: none
```

Production build: CSS 2,361.3 kB raw / **263.7 kB gzip** / 116.9 kB brotli; JS 44.8 kB gzip;
11 HTML files, 284.8 kB raw; first load 8 requests, 398.4 kB. Lab LCP 544 ms, CLS 0.0115
(localhost, unthrottled; not a Lighthouse score).

Screenshots: `design/review/page-<slug>-<mode>-<width>.png`.

## 5. Defects found and fixed during review

| Observed | Cause | Fix |
| --- | --- | --- |
| `/developers/` scrolled sideways at ≤768 | a `<pre>` set its grid column's min-content width (F-20 recurring) | `min-width: 0` on grid children, now a site-wide rule |
| Page intros doubled the section gap | `[page-header]`'s own margin plus two sections' padding | header sections drop their bottom padding via `:has()` |
| Ecosystem diagram filled the whole band | the scene is drawn portrait | 44rem centred figure |
| Ecosystem layer lists were inconsistent | mixed inline separators and statuses | three `<ul>` lists with name + version + status |
| Research index mixed symbol/no-symbol items | only four symbols existed | symbols removed from the index; kept on the homepage features |
| Research "method" and journal "elsewhere" items sat on paper blocks | the theme paints every `article` (F-23) | transparent index items |
| Journal categories read as a debug list | stacked uppercase spans | category badges |
| Contact page discussed its own implementation | copy leaked process | reworded to what a visitor needs |
| About principle cards had no inset | surfaced items with no padding decision | `padding="cozy"` on each of the six |

## 6. Deviations

- **No CMS.** The journal is static, as decided in Phase 1. A real publishing flow (KiwiPress or
  otherwise) is a separate decision.
- **Contact has no email.** D4 is unresolved; the page says the channel is GitHub and does not
  fabricate an address. This is the one page with a known, deliberate gap.
- **`/design/` is public** as approved in principle (D6); it contains no internal tooling, diagnostics
  or engineering records.
- **Vision names are omitted**, not because they are excluded permanently, but because no authoritative
  source describes them. The page states that they will appear when they can be described.

## 7. Architectural deficiencies and opportunities recorded

- The theme paints every `header` and `article` as a surface (F-19, F-23). Three pages needed
  `background: transparent` to build index layouts. A theme-scoped list of surface targets would fix
  this at the source.
- `[page-header]` has no companion spacing rule for a following section (F-28).
- Juice has no "push the last child to the bottom" primitive; a two-child stack with `space="between"`
  is the declarative pattern (used on product entries).
- The site has no build-time content rendering; ten pages of authored HTML is manageable at this size
  but is the practical ceiling before a generator or CMS is justified.

## 8. Independent review

A separate review pass ran against the Phase 5 diff using the `webengine-compliance` criteria
(attribute validity against the shipped stylesheet, silent-failure combinations, links/ids/headings,
content honesty against the register, semantics, CSS scope, design-language consistency). It did not
edit files. Its verdicts and disposition:

| Area | Verdict | Disposition |
| --- | --- | --- |
| Juice attribute/value validity | PASS | No invalid attribute or value found |
| Silent-failure combinations | CONDITIONAL PASS | `row ... centered` + `space="between"` avoided throughout (F-22) |
| Links, ids, headings, names | CONDITIONAL PASS | **Fixed**: footer fragment had no target; fragments now verified by the content check |
| Content claims vs register | FAIL | **Fixed**: WebEngine badge and descriptions said "In development" where the status is `Scaffold`; catalog entries now checked per block |
| Semantic HTML | CONDITIONAL PASS | **Fixed**: radiogroup named; catalog stacking keeps column labels; duplicate theme toggle removed |
| `pages.css` scope | FAIL | **Fixed**: the `:has()` spacing override replaced by authored `padding-top`; specimen `<h3>` override deleted; dead rules removed; `data-token` replaced by `[eyebrow]` |
| Design-language consistency | CONDITIONAL PASS | **Fixed**: swatch hexes moved from inline styles to page-scoped CSS; ecosystem now shows five layers matching the figure; dependency table completed |

Findings acted on beyond those above: nav/footer exports were dead and are now verified against the
rendered partials; the sprite is only included on the three pages that use symbols; `app-shell` and
anchor offset are defined rather than inert; the catalogue's mobile layout labels its cells; products
copy corrected (verbless summary, stray space, link text); contact licensing claim softened to what the
packages actually declare.

Findings recorded rather than fixed:

- **`data-specimen` / `data-swatch`.** They mark specimen content (a bordered specimen block, a palette
  chip) for which Juice has no primitive. They are documented as content markers in `pages.css`, not as
  a presentation layer. Any further reduction would require inventing attributes.
- **Nav active state.** The nav is a static partial, so it cannot mark the current route without a
  renderer. Deferred; the duplicate-link-list risk is now caught by the nav/footer contract check.
- **Shared partial rendering.** Nav and footer remain hand-authored (three and one copies of the link
  lists). A `render` directive in the existing include plugin would remove the duplication; recorded as
  an architectural recommendation rather than built in this pass.

All review findings are either fixed or recorded. The review verified attribute validity and claim
traceability; it did not assess visual quality, and its verdicts are not acceptance.

## 9. Remaining blockers

1. D4 contact address.
2. D7 Korolev entitlement; fallback untested with fonts blocked.
3. D8 hosting and deployment configuration (Phase 7).
4. Real journal articles; the index is honest but empty.
5. Phase 6 validation: field performance, manual keyboard and screen-reader passes, cross-browser.
