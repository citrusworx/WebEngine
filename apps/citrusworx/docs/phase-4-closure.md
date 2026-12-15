# Phase 4 — Final Creative Refinement and Closure Report

> **Closed 2026-12-15.** Human review accepted the closure recommendation: the remediated homepage,
> the surface-aware brand mechanism, the refined hero illustration, the revised rhythm, the technology
> row alignment, the research list, the Juice demonstration semantics, and the proposed mark A together
> with the mobile illustration treatment and the remaining lifecycle status disclosure.
>
> Phase 4 is complete. **Phase 5 is not authorized** and has not started. The working tree remains
> uncommitted; a commit requires separate authorization.

Status: **closed.** Awaiting Phase 5 authorization.
Dev server left running at `http://127.0.0.1:5173/`.
Previous remediation baseline intact in `docs/baseline/phase-4/` and
`design/review/baseline-phase-4/`.

---

## 1. Implementation summary

Seven findings were addressed with targeted changes. No section was redesigned, no framework was
introduced, and no shared library, skill or global configuration was touched.

- **Brand identity** is now surface-aware: one token set remapped by the surface an element sits on,
  not by the active theme.
- **The hero illustration** gained slab thickness, heavier structural lines, larger labels, leader
  dashes and a more prominent spine with haloed nodes.
- **Vertical rhythm** was re-derived from its actual sources (native `[cta]` padding, `[section-header]`
  margin, container gaps, footer padding) rather than reduced globally.
- **Technology rows** now bottom-align their metadata through a two-child stack, using Juice only.
- **The research list** keeps its `<ul>` and gets a consistent citrus tick marker, because Juice's
  reset drops native list padding.
- **The Juice demonstration** uses `role="progressbar"` with full ARIA values in markup, a single
  surface, and a source listing that updates when the attribute changes.
- **Brand expression** gained one repeated motif: the short citrus section marker, plus the spine.

---

## 2. Finding-by-finding

### V-01 — Surface-aware brand identity · **Resolved**

**Cause.** Two independent defects. (a) Juice has no base treatment for `[logo="text"]` outside
`[login-brand]`, so the wordmark inherited link ink — olive on graphite in the footer, effectively
invisible. (b) The mark's plate and wedge were aliased to brand tokens at the theme root; custom
property substitution happens at the declaration site, so the inherited alias froze the light-plate
value and the footer plate stayed graphite on graphite.

**Fix.** A surface-aware token group on the theme roots:

```css
--cw-brand-ink, --cw-brand-plate, --cw-brand-wedge, --cw-marker
```

remapped on deep surfaces (`footer`, `[hero]`, `[cta]`, `[surface="cw-research"]`,
`[surface="cw-stage"]`) in **both** themes to chalk ink + citrus plate + carbon wedge + citrus marker.
The mark uses `--cw-brand-*` directly; the alias indirection was removed. Wordmark styling for
`[nav-brand] [logo="text"]` sets heading family, weight, size and `--cw-brand-ink`.

This is not a footer-only patch: the same mechanism covers a dark hero inside the light theme, a
citrus CTA inside the dark theme, and the research band in either mode.

**Evidence.** `home-section-footer-light.png`, `home-section-footer-dark.png`,
`home-section-nav-light.png`, `home-section-nav-dark.png`. Computed values verified: footer plate
`rgb(200,245,74)`, wordmark `rgb(245,246,240)`; nav plate `#20241F` in light.

**Finding raised:** F-26 (`[logo="text"]` is styled only inside `[login-brand]`).

### V-02 — Hero illustration · **Resolved**

Each plane is now a slab: top diamond plus two parallelogram faces at 5 % / 10 % ink, so layers read
as physical plates rather than wireframes. Structural strokes are 1.2 at 34–42 % with 1.5 on the
active module; the spine is 2.25 with a 15 px halo and 9 px core at every layer, and the infrastructure
node is orange as the single warm marker. Labels moved to 9.5 px (layers) and 11 px at 88 % (products)
with leader dashes from each layer label to its plane. The spine is labelled
"WEBENGINE · ORCHESTRATION" along its length and the scene keeps
"conceptual layering · not a dependency graph".

The spine is documented as a reusable motif in `design/brand/graphics.md`.

**Mobile treatment.** Below 768 px the scene renders ~330 px wide, where annotations would be 5–6 px.
In-SVG text is hidden at that width and the figcaption carries the text equivalent; the geometry stays.
Recorded as a deliberate responsive decision, not an omission.

**Evidence.** `home-section-hero-light.png`, `home-section-schematic-light.png`,
`home-light-360.png`, `home-dark-1440.png`.

### V-03 — Vertical rhythm · **Resolved**

**Sources, measured before changing anything:**

| Gap | Cause |
| --- | --- |
| Header → content, every section | `[section-header]` ships `margin-bottom: 3rem`, then a container `gap="comfortable"` added 2rem → 5rem |
| Closing band | `[cta]` ships `padding: 5rem`; an explicit `padding="expansive"` added 6rem → 11rem |
| CTA → footer | the above, plus `footer` `paddingY="roomy"` (4rem) |
| Footer brand → groups | inner `gap="roomy"` (4rem) |
| Research list → features | container gap had been reduced to `snug` for header spacing, which also tightened unrelated boundaries |
| Ecosystem supporting row | same reduced container gap, with no explicit separation |

**Fix.** Container gaps with a section header are `snug` (0.5rem) so the header's own 3rem does the
work. `#closing` uses `padding-block: 3.5rem` instead of the attribute stacking on the native 5rem.
The footer is 3rem with a 2rem inner gap. The research list and the supporting directory carry explicit
2–2.5rem top margins. Section padding remains `roomy` (4rem), so a major boundary is 8rem while internal
content is 0.5–2rem — distinct by an order of magnitude rather than uniformly shrunk.

**Evidence.** Full pages at all six widths; `home-section-journal-light.png`,
`home-section-closing-light.png`, `home-section-ecosystem-light.png`.

### V-04 — Technology entry alignment · **Resolved**

**Cause.** Each entry was a single `stack` of four children, so the metadata row followed the
description and sat at a different height in every cell.

**Fix.** Each entry is now `stack gap="comfortable" space="between"` with two children: a content
`stack` (symbol row, heading, description) and the metadata `row`. Grid items stretch, so the metadata
row sits on the row's baseline. No fixed heights, no custom flex, responsive stacking preserved.

**Capability note.** Juice has no single-attribute "push the last child to the bottom"; a two-child
stack with `space="between"` is the declarative composition. Recorded; no finding raised.

**Evidence.** `home-section-ecosystem-light.png` — versions and Details align per row in both rows.

### V-05 — Research list composition · **Resolved**

**Cause.** Juice's reset sets `* { margin: 0; padding: 0 }` and no rule targets bare `ul`, so native
markers render outside the content box; with a two-column grid and short items, bullets landed
inconsistently and adjacent items were 0.5rem apart.

**Fix.** The `<ul>` is preserved. Markers are removed and replaced with a 0.6rem × 1px citrus tick
(`--cw-marker`) at `0.62em`; items carry 1.15rem of left padding and the grid gap is 1rem.

**Evidence.** `home-section-research-light.png`, `home-section-research-dark.png`; list inspected at
390/768/1440.

**Finding raised:** F-25 (native list markers and the Juice reset).

### V-06 — Juice demonstration semantics · **Resolved**

**Native `<progress>`.** Juice styles the `[progress]` attribute on a `div`; there is no rule for the
native `progress` element (verified in the stylesheet). Native progress cannot carry `[progress-fill]`
styling, so the div implementation stays, and now carries full static semantics:

```html
<div progress role="progressbar" aria-valuenow="62" aria-valuemin="0"
     aria-valuemax="100" aria-label="Project progress">
```

This works without JavaScript, where the runtime would otherwise add the role.

**Row / wrap / space / centered.** Not a library defect and not a markup error: `[row][centered]`
(0,2,0) sets `justify-content: center`, which beats `[space=between]` (0,1,0), so a row carrying both
centres instead of distributing. The combination was removed across the page; heading and badge are
distributed as intended. Recorded as F-22 in the capability register.

**Source/render integrity.** The attribute moved into the component partial, so the listing shows it,
and the island rewrites that one line in the displayed source whenever the value changes. The state
label, the listing and the render cannot disagree.

**Surface count.** `card` was replaced with `panel`: Juice's `[card]` defaults to
`width: min(100%, 30vw)`, which is right for a card grid and wrong for one standalone component — the
card rendered 432 px wide on a 1440 viewport. `[panel]` has no width constraint and fills its column.
Recorded as F-27.

**Controls.** The two actions link to `/products/#juice` and `/design/`, both real destinations, and
the caption now says so: "Illustrative project data. The actions lead to the technology and design
pages". Nothing implies a working application.

**Evidence.** `home-section-juice-light.png`, `home-section-juice-dark.png`; source line matches the
state label after toggling.

### V-07 — Brand expression · **Partially resolved**

Added within the approved direction:

- a short citrus section marker before every section label (citrus ink on light surfaces, citrus on
  deep surfaces), giving section boundaries a repeated, recognizable notation;
- the orchestration spine documented as a reusable motif, with haloed nodes now used in the hero;
- the existing lifecycle ticks, product symbols and research glyphs brought into one grammar.

Not added: background patterns, additional illustrations, product-specific color identities. The
palette, typography and compositions are unchanged, per the preservation requirements. Whether the
result reaches "independent laboratory plus studio" is a human judgement, so this is **partially**
resolved rather than claimed complete.

### Workflow research finding · **Delivered**

`docs/webengine-workflow-research.md` compares the original and revised implementations across
technical correctness, functional completeness, declarative compliance, accessibility, responsive
correctness, visual correctness, creative quality, brand coherence and public communication, and
recommends explicit creative responsibilities. No workflow change was made.

---

## 3. Content verification

- "One engine and six libraries" matches the register: WebEngine plus Juice, Sig.js, Seltzer,
  Nectarine, GrapeVine, KiwiPress. Supporting packages are listed separately as a directory, so the
  featured six are not presented as the whole ecosystem.
- WebEngine is described by intended purpose ("is being built to own that order") and labelled
  `In development` / `Scaffold` in the status panel and lifecycle footer. The duplicated
  "early development" sentence was removed from the lifecycle introduction; one status disclosure
  remains.
- Removed from public copy: "the source is `engines/webengine`", "stub method bodies",
  "Codegen is not written", the fabricated-content rationale.
- Future initiatives are no longer excluded by name; the publication model confines `VISION` names to
  research/planned regions (12 names, checked).
- American English: "behaviour" → "behavior" in both occurrences on the page.

---

## 4. Validation

```text
tsc --noEmit                     clean
vite build                       clean
check-content                    passed (7 products, 4 supporting, 8 research, 12 names confined)
theme drift                      no drift
theme contrast + ladder          passed, both themes
structural accessibility audit   18/18
overflow 360/390/768/1024/1440/1920   none
no-JavaScript                    content, 25 routes, theme, hidden JS-only controls
```

Screenshots: 12 full pages and 22 section captures in `design/review/`, captured against
`http://127.0.0.1:5173/`.

Production build: CSS 2,358.4 kB raw / **263.3 kB gzip** / 116.7 kB brotli; JS 44.8 kB gzip;
HTML 46.1 kB / 9.0 kB gzip; first load 8 requests, 397.9 kB. Lab LCP 532 ms, CLS **0.0115**
(previous pass 0.0253 — the illustration no longer clamps height, and the copy is centred against it).

---

## 5. Deviations from this authorization

| Instruction | Deviation | Reason |
| --- | --- | --- |
| Brand identity "prefer theme-driven or intrinsic SVG inheritance" | Theme-driven CSS custom properties, remapped per surface | SVG has no notion of "surface"; custom properties are the supported mechanism. Intrinsic `currentColor` alone cannot invert a plate and a wedge. |
| Hero refinement only | Also replaced the demo's `card` with `panel` | `[card]`'s 30vw default made a single component 432 px wide; required by V-06's "surface hierarchy" |
| Do not stop the development server | Stopped a preview server on 4174 for production measurement; the dev server on 5173 stayed up throughout | measurement needs the built output, not dev modules |
| Illustrations should be legible | In-SVG annotations hidden below 768 px | at 330 px they render at 5–6 px; the caption carries the text |

---

## 6. Remaining production blockers

1. Nine navigation destinations do not exist (Phase 5). The build is not deployable until they do.
2. No `/og.png`, no `404.html`.
3. `/design/` is linked from the footer and the demo but not built.
4. D4 contact address still pending; the page links to `/contact/` only.
5. D7 Korolev entitlement unconfirmed; fallback untested with fonts blocked.
6. D8 hosting undecided.

---

## 7. Closure record

**2026-12-15 — Phase 4 accepted and closed by human decision.**

| Item | Decision |
| --- | --- |
| Homepage implementation | Accepted |
| Surface-aware brand identity (V-01) | Accepted |
| Hero illustration and its mobile treatment (V-02) | Accepted |
| Vertical rhythm (V-03) | Accepted |
| Technology entry alignment (V-04) | Accepted |
| Research list composition (V-05) | Accepted |
| Juice demonstration semantics (V-06) | Accepted |
| Brand expression refinement (V-07) | Accepted as a foundation; further identity work belongs to future phases |
| Mark | Proposal A retained as the working mark pending a final brand decision |
| Lifecycle status disclosure | Retained |

**What closure means.** The homepage, theme, graphic system and content model are the approved
baseline for the rest of the site. Phase 4 findings are closed; the capability register (F-01…F-27)
stays open as an ecosystem record and is not a Phase 4 task list.

**What closure does not mean.** Phase 5 is not authorized. The site is not deployable: nine
navigation destinations, `/og.png`, `404.html`, the `/design/` showcase and the D4 contact address
remain outstanding. Validation results are not certification.

---

## 8. Closure recommendation (as submitted)

Phase 4 is technically and creatively ready for closure **subject to human approval of**:

1. the mark (A shipped as a proposal; B and C available in `design/brand/proposals/`);
2. the mobile treatment of the hero illustration (text hidden below 768);
3. the remaining status disclosure in the lifecycle band.

If those are accepted, Phase 4 can close and Phase 5 can start on the nine routes, the full technology
catalog that the homepage no longer carries, `/og.png`, `404.html` and the `/design/` showcase.

Validation is not acceptance. The automated suite cannot judge whether this reads as the flagship site
of an engineering studio; that is the review this pass is waiting on.
