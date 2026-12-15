# Phase 5.1 — Creative and Visual Remediation

Status: **remediated and validated; awaiting human review.** Phase 6 not started.
Homepage, theme pipeline and content checks unchanged in behaviour.

---

## 1. What the review asked for, and what changed

| Finding | Response |
| --- | --- |
| Ecosystem read as text, tables and a reused homepage illustration | Replaced with an **engineering atlas**: a dark reading-order strip and five layer bands on a citrus spine, no reused SVG |
| WebEngine lacked its own identity and visual storytelling | New dark opening with an **original portrait sequence diagram** (four stations, three artifacts, a return path) and an artifacts section explaining blueprint / environment / manifest |
| Research needed a laboratory identity, not repeated cards | **Featured pair + six compact field notes**, R-01…R-08 numbering, a metadata line in the masthead, and one new symbol for native development |
| Journal must stay honest but be ready for content | Empty state preserved; **content model documented and enforced** (`docs/content/journal-articles.md`, `JOURNAL.requiredFields`, build checks) |
| About cards had insufficient padding | **Root cause established** and fixed; see §2 |
| Developers needed better navigation between sections | **In-page index** (`On this page`) linking install, documentation, repositories and releases |

No shared library, theme source, skill or global configuration was modified. The homepage and its
theme were not touched.

---

## 2. About: the padding diagnosis

The finding was investigated before changing anything, per the instruction.

**Measurements, before the final change:** card `padding: 16px`, inner `gap: 16px`, grid `gap: 32px`,
card background `rgb(245, 246, 240)`, no border.

**Cause.** The generated theme paints every `article` as a surface
(`[theme] :where(section, article, …) { background: var(--jx-surface) }`). Juice supplies no padding
with that paint, and the juice-developer skill states the rule directly: *a surface is not padding —
a bordered or surfaced element needs its internal padding decided explicitly*. The cards had inherited a
surface and no padding decision. That is **application composition**, not theme misconfiguration, not a
cascade conflict, and not an unsupported capability. The theme is behaving as designed; the author
omitted the second half of the surface contract.

**Remediation.** `padding="comfortable"` (2 rem) on each card, matching the 2 rem grid gap, so the card
reads as a container rather than a text block with a background. `gap="cozy"` keeps the internal rhythm.
Verified: computed `padding: 32px`, gap `16px`, grid `32px`.

This is recorded as a **usage** finding against the design language, not a library defect. The same
pattern is worth a line in any future theme guidance: a themed article is a surface, so set padding.

---

## 3. Composition decisions

### Ecosystem — engineering atlas

- A short dark **reading-order** strip explains bottom-up traversal and separates conceptual layering
  from verified dependencies in the copy.
- Five **layer bands**, each a `grid="4x1"` of index + name, purpose (spanning two columns), and
  version/status. A 2 px citrus edge per band forms the spine; hairlines separate them.
- The previous page reused the homepage's hero SVG. That reuse is gone; the atlas is a distinct
  composition built from primitives, so the two pages no longer share an illustration.
- The dependency table (verified) remains, now with Sugar and the Sig.js optional peer.

### WebEngine — sequence, artifacts, status

- **Opening**: dark stage, split copy and an original portrait diagram. The portrait aspect is
  deliberate: 13/10.5/10 px labels stay legible when the figure is reduced to a phone column.
- The diagram shows four stations, three artifacts passed between them, and a dashed return path
  labelled `OPERATE FEEDS BACK` — the lifecycle as a loop, not a line. It is captioned
  "intended sequence · scaffold at 0.3.0" inside the drawing.
- **Artifacts section**: blueprint, environment, manifest as three index items, each saying what the
  document contains and what it does not do.
- Status panel, dependency table, "what it is not" and the honesty note about Operate are retained.
- The former four-stage `grid` is removed: the diagram and the artifacts sections carry the sequence
  without saying it twice.

### Research — laboratory index

- Masthead gains a mono metadata line: `R-01 – R-08`, `8 open lines`, `0 released from research`.
- Two **features** with 52 px symbols and two paragraphs each; six **field notes** with 24 px symbols,
  R-numbering and one line. The rhythm differs from the homepage's four-up grid.
- `cw-research-native` was added for the native-development line; the other seven reuse the established
  symbols. No generic imagery, no stock icons.

### Journal — honest, ready

- The page is unchanged in substance: no articles, no dates, categories as badges, and pointers to the
  changelogs and research.
- The architecture is now explicit: `JOURNAL.requiredFields`, `collections`, and two build checks that
  will fail if a future entry lacks a field or is not rendered. `docs/content/journal-articles.md`
  documents the intended Markdown-to-HTML path, including why it is not written yet.

### Developers — in-page index

- `<nav id="page-index" aria-label="On this page">` lists install, documentation, repositories and
  releases in mono. It is a nav landmark, deliberately not styled as a second navigation bar (see F-30).
- Installation, quick starts, docs, repositories and releases are unchanged otherwise.

---

## 4. Validation

```text
tsc --noEmit                 clean
vite build                   clean (11 entries)
check-content                passed: 10 pages, 11 catalog entries, 8 research directions,
                             27 links and fragments, nav/footer contract, journal model
structural audit             10 pages × 9 checks + homepage keyboard/no-JS: all pass
responsive overflow          360 / 390 / 768 / 1024: none
```

Screenshots re-captured for all ten pages (light and dark at 1440, light at 390) in
`design/review/page-*`. The homepage is untouched; its Phase 4 captures remain valid.

Not verified by execution: continuous scrolling recordings (the review's own instrument was used),
cross-browser rendering, and screen-reader sessions. The audit's accessibility checks are structural.

---

## 5. Deficiency classification

| Observation | Class |
| --- | --- |
| About cards had no padding | Application composition (surface without a padding decision). Documented Juice rule, not a defect |
| In-page `<nav>` painted as a bar | **Library/theme limitation** — F-30, worked around at application level |
| Ecosystem reused the homepage SVG | Application composition (reuse chosen in Phase 5) |
| Research cards were uniform | Creative decision, not a capability issue |
| WebEngine had no distinct opening | Creative decision |
| `[page-header]` spacing | Theme/primitive composition — F-28 (fixed by authored padding) |
| Theme paints every `article`/`header` | F-23 / F-19 (existing; drives transparent overrides) |

Creative deficiencies were not classified as Juice defects. The only new capability finding from this
pass is F-30.

---

## 6. Remaining limitations

- **No continuous-scroll recording** was produced by this pass; the review used one, and this report
  relies on full-page and per-viewport captures.
- **The atlas is still partly tabular.** It is an index of layers, not an interactive map; a spatial
  atlas would need a bespoke illustration and would risk implying dependencies that do not exist.
- **WebEngine's diagram is conceptual.** It is labelled as intended, but a reader skimming the image
  could still read it as shipped behaviour; the caption and the `scaffold at 0.3.0` line are the only
  guards.
- **Research has no results to show.** The identity is honest but thin until an investigation publishes
  something.
- **Journal cannot be tested** without an article; the model is documented and guarded, not exercised.
- **Fonts** still come from Google and Adobe; D7 remains open.

---

## 7. Recommendations for WebEngine and Juice

1. **Surface padding token.** A generated theme could expose a default `article` padding token, or the
   theme contract could state explicitly that semantic surfaces carry no spacing. One sentence in the
   theme authoring guide would have prevented the About finding.
2. **Scope the nav paint.** `nav[type]` (or `nav[role]`) rather than every `nav` would let in-page
   indexes stay semantic without an override (F-30).
3. **A page-introduction primitive.** `[page-header]` needs a companion spacing rule for the following
   section (F-28); today the author has to reason about three margins.
4. **Composition guidance for diagrams.** The portrait-SVG technique used here (tall viewBox, 10–13 px
   labels) is the practical way to keep a technical illustration legible on a phone; it belongs in the
   skill's visual guidance rather than being rediscovered.
5. **No new framework needed.** Every composition in this pass was built with `stack`, `row`, `grid`,
   `span`, `panel`, `[eyebrow]`, `[badge]`, `[table]` and application SVG.

---

## 8. Gate

Phase 5.1 stops here. Phase 6 (production validation: field performance, manual keyboard and
screen-reader passes, cross-browser checks) has not started and should not begin until this remediation
is reviewed.
