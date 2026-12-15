# Phase 4 — Visual Remediation

Status: **remediated, validated, awaiting human visual review.** Phase 5 not started.
Baseline: preserved at `docs/baseline/phase-4/` (10 sources, hashes) and
`design/review/baseline-phase-4/` (34 screenshots).

---

## 1. What the review said, and what changed

| Finding | Response |
| --- | --- |
| Resembled an engineering whitepaper | Public copy rewritten; internal verification language removed from the page |
| Insufficient brand expression | Proposed mark, icon theme control, brand footer block, citrus primary action, stronger wordmark |
| Insufficient original graphics | 16-symbol graphic system + a new isometric hero scene |
| Excessively textual compositions | Six principle glyphs, six product symbols, four research illustrations, a workspace component |
| Unbalanced whitespace | Section rhythm re-cut; long voids removed (philosophy, research, journal) |
| Weak product presentation | Flagship spread, six product entries with symbols, supporting directory, no admin table |
| Overly defensive language | Removed: repository paths, "stubs", fabricated-content rationale, evidence requirements |
| Insufficient section distinction | Alternating surfaces plus index rules, a dark research band, a citrus CTA |
| Underdeveloped hero illustration | Replaced with a five-layer exploded isometric stack |
| Administrative ecosystem catalog | Table replaced on the homepage by an editorial hierarchy |

---

## 2. Copy: from verification to communication

Removed from the public page:

- "Every entry below has source and documentation in the CitrusWorx repository today."
- "the source is `engines/webengine`"
- "the methods are named and their bodies are stubs"
- "We would rather publish nothing than seed this page with invented posts…"
- "Codegen is not written" and similar internal caveats in product lines
- "one source, included twice" (an implementation detail)

Replaced with:

- "One engine and six libraries, each useful on its own and stronger together."
- "It holds your architecture as data — a blueprint, an environment, a deployment manifest — and
  turns the sequence into something a person can read and repeat."
- "WebEngine is in early development — the lifecycle below is the shape it is being built to, not a
  shipped runtime."
- "Architecture decisions, releases and investigations, written down as the work produces them."

Honesty is preserved as **status and qualification**, not as repository trivia: every technology still
carries a status word and version, the lifecycle is labelled intended, and research is labelled
investigation or proposed direction.

---

## 3. Hero

- Headline retained.
- Two-paragraph statement from the approved direction.
- Primary action: Citrus fill, `#121510` ink — 14.57:1, measured (`verify-theme` covers the pair).
- Secondary: outline with chalk ink and border.
- The illustration is an original isometric scene (see §4).

`theme-ext.css` gained one bounded rule: hero actions are Citrus in both modes. Previously the light
hero used a chalk fill, which flattened the brand.

---

## 4. Graphic system

`design/brand/graphics.md` documents the language: 24 px grid, 1.25 stroke, 2:1 isometric planes,
three-tone module fills, `currentColor` structure, one citrus accent per composition, mono
annotations, no gradients or glow.

Shipped assets:

| Asset | File | Use |
| --- | --- | --- |
| Hero scene | `partials/graphics/hero-architecture.html` | five planes, cuboid modules, citrus spine, dimension bracket |
| 16 symbols | `partials/graphics-sprite.html` | 6 principles, 6 technologies, 4 stages, 4 research areas |
| Mark proposals | `design/brand/proposals/` | plate, grid, slice — for human selection |

The scene is not a dependency chart: the spine is labelled "WebEngine · orchestration" and the footer
annotation reads "conceptual layering · not a dependency graph". Product names sit on the layer each
library actually serves, which is verified; the vertical relationship is conceptual and says so.

Symbols are `<symbol>` + `<use>`, so one definition serves every instance and `currentColor` carries
theme adaptation. No icon font, no extra dependency.

---

## 5. Section changes

**Navigation.** 30 px mark, larger wordmark, one deliberate CTA, an icon mode control (sun/moon) with
`aria-pressed` and a static accessible name. The two icons swap by structural selector, not classes.

**Philosophy.** Six principles in a 3 × 2 editorial grid with hairline rules, section numbers and
glyphs. The introductory column no longer leaves a 500 px void; the section is roughly 40 % shorter.

**Ecosystem.** The table is gone from the homepage (it belongs in the Phase 5 catalog and remains in
the product register). In its place: a flagship spread with a status panel, six product entries with
symbols and category labels, a supporting-library directory, and a research pointer. Each product
carries status and version as secondary information.

**WebEngine lifecycle.** Four stages (Design, Develop, Deploy, Operate) with symbols, stage numbers
and a segmented citrus rule. On mobile the grid collapses to one column; the DOM order is the
sequence, so the responsive composition needs no overrides.

**Juice demonstration.** A project workspace: title, status, description, progress, metadata, two
actions. The shared-source mechanism is unchanged — the code block is the same partial escaped. The
rendered component sits on one surface instead of a panel inside a panel, and the toggle now moves
between `soft` and `strong`.

**Research.** Four features with 40 px illustrations, classification labels and a two-column list of
the remaining directions, plus a path to the directory. The dark band is retained.

**Journal.** A slim editorial band: intro, four category chips, and two verified links. The defensive
paragraph and the full-viewport empty state are gone.

**Closing and footer.** CTA padding reduced; the footer opens with the mark, wordmark and a one-line
positioning statement, then four groups, then a small legal line.

---

## 6. Content model change

The name blacklist is replaced by **publication classification**:

- `PRODUCTS[]` — published packages, each with version and status.
- `SUPPORTING[]` — compact directory.
- `RESEARCH[]` — investigations and directions, never "available".
- `VISION[]` — the company's stated direction (Kiwi Engine, KiwiSys, MEDIAM, KiwiAI, KiwiHome,
  Citrode, Pulse, Registry, Pulp, Kiwichat, Kiwimail, Webstore). These names are **permitted** in a
  region marked `data-publication="research"` or `"planned"`, and nowhere else.

`check-content.mjs` now verifies placement, not exclusion:

```text
Content check passed: 7 published products, 4 supporting packages,
8 research directions, 12 direction names confined to research regions.
```

A technology absent from this repository is no longer permanently unpublished; it is published only
where it is labelled as direction. Nothing is claimed as shipped.

---

## 7. Validation

```text
tsc --noEmit                clean
vite build                  clean
check-content               passed
structural a11y audit       18/18 passed
theme drift                 no drift
contrast + ink ladder       passed, both themes
overflow 360–1920           none
```

- No-JavaScript: content, 25 internal routes, a theme and hidden JS-only controls.
- Screenshots: 12 full pages + 22 section captures, both themes, `design/review/`.
- Baseline screenshots preserved untouched in `design/review/baseline-phase-4/`.

Measured build (final): CSS 2,357.1 kB raw / 263.1 kB gzip / 115.9 kB brotli; JS 201.2 kB / 44.7 kB;
HTML 44.5 kB / 8.8 kB; first load 8 requests, 397.4 kB. Lab LCP 532 ms (was 568 ms), CLS 0.0253
(was 0.0134 — the larger hero shifts slightly on font swap; still well under 0.1).

---

## 8. Honest remaining weaknesses

1. **The hero scene carries a lot of small type.** At 1024 px the annotations shrink toward 8 px.
   Readable on a desktop, marginal on a tablet held at arm's length.
2. **Six product entries still read as a grid.** The symbols differentiate them; the composition is
   still regular. A second pass could break the 3 × 2 into an asymmetric editorial spread.
3. **No product-specific identities.** None are approved, so all six use one typographic treatment
   with distinct symbols. That is deliberate, but it limits contrast between products.
4. **The journal has no articles.** The band is honest and small, but it is not a publication yet.
5. **Illustration range is narrow.** Glyphs and one scene; there is no larger editorial illustration
   for philosophy or the journal.
6. **The mark is a proposal**, not an approved logo.
7. **CLS 0.025** comes from font swap; a metric-adjusted fallback would reduce it.

---

## 9. Human decisions

- **Mark**: approve A (plate), choose B or C, or supply an existing asset. The site currently ships A.
- **D6** `/design/` public route: still unbuilt; the footer links to it, so it must exist for Phase 5.
- **D7** Korolev entitlement; the page renders with the kit, fallback untested on a blocked network.
- **D8** hosting; **D4** contact address.
- **Phase 5**: nine destinations, `/og.png`, `404.html`, and the full technology catalog that the
  homepage no longer carries.
