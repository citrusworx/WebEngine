# Phase 2 — Creative Direction and Theme Implementation Plan (preliminary)

Translates the supplied creative vision into a Juice-verified implementation.
**Plan only.** No theme has been built yet.

---

## 1. What the vision becomes, in Juice terms

| Vision | Juice mechanism | Status |
| --- | --- | --- |
| editorial composition, not card soup | `section` + `container` + `stack`/`row`/`grid`, `[section-header]`, `[eyebrow]`, `[lede]` | verified |
| asymmetric hero | `[hero]` overridden by page-scoped CSS (precedent: `apps/juice/src/shell.css` scopes to `[sell]`) | verified pattern |
| architecture diagram | `[tier-diagram]` / `[tier="…"]` / `[arch-stack]` + original SVG | **Emerging** — one page of evidence |
| lifecycle diagram | `[workflow]` / `[workflow-step]` / `[workflow-connector]` (collapses ≤768px) | **Emerging** |
| restrained surfaces, thin borders | `surfaceTone="soft|muted|strong"`, `borderStrength="soft|bold"`, `[panel]`, `[card]` | verified |
| citrus as accent, not wash | theme accent tokens; light mode needs a derived dark-citrus for text | measured, §3 |
| big display type | `fontSize` tops out at 3rem (48px) — display sizes need theme-scoped CSS | **gap**, §4 |
| dark mode | second theme (`theme="citrusworx-dark"`) — no built-in mode | verified absence |
| readable long-form | `content="page"` / container measure + theme-scoped `--jx-measure` | to verify in Phase 2 |
| motion restraint | `[motion]` values + `prefers-reduced-motion` already honoured by Juice | verified |

---

## 2. Brand assets (all original; none exist today)

| Asset | Plan |
| --- | --- |
| Mark | 24×24 grid, a citrus quadrant (quarter-circle) cut by two structural rules — reads as a slice and as a system node. Single path, `currentColor`, works at 16px. |
| Wordmark | typographic `citrusworx` set in Korolev Rounded Bold, not outlined; paired mark + wordmark lockup for the nav. |
| Editorial label | `CITRUSWORX / ENGINEERING` in mono, uppercase, tracked — the site's recurring context label, as the brief specifies. |
| Favicon | the mark in Citrus on Graphite, 32px SVG, plus a mask-icon variant. |
| OG image | 1200×630, Graphite field, wordmark, one line of positioning, thin citrus rule. Generated as a static PNG in `public/og.png`. |
| Icons | Juice's Font Awesome subset (`lib="solid"`), no new icon system. |

Deliverable: `apps/citrusworx/design/brand/` with SVG sources + a short usage note (clear space, minimum size, do/don't).

---

## 3. Colour system — measured, not assumed

WCAG contrast computed on the supplied palette (relative-luminance method, AA = 4.5, AAA = 7):

| Pair | Ratio | Verdict |
| --- | --- | --- |
| Chalk `#F5F6F0` / Ink `#171B16` | **16.04** | AAA |
| Chalk / Olive `#526044` | **6.20** | AA |
| Chalk / Mineral `#788176` | **3.72** | AA-large only |
| Chalk / Citrus `#C8F54A` | **1.16** | **fails — never text on light** |
| Chalk / Orange `#F6A623` | **1.86** | **fails — never text on light** |
| Paper `#FFFFFF` / Ink | **17.43** | AAA |
| Paper / Olive | **6.74** | AA |
| Graphite `#20241F` / Chalk | **14.49** | AAA |
| Graphite / Ash `#B9C2B4` | **8.58** | AAA |
| Graphite / Citrus | **12.46** | AAA |
| Graphite / Orange | **7.80** | AAA |
| Carbon `#121510` / Ash | **10.03** | AAA |
| Carbon / Citrus | **14.57** | AAA |
| Slate `#30362E` / Chalk | **11.41** | AAA |
| Slate / Ash | **6.76** | AA |
| Mist `#E4E8DF` / Ink | **14.03** | AAA |
| Mist / Olive | **5.43** | AA |
| Citrus fill / Graphite ink | **12.46** | AAA → dark-mode primary button |
| Graphite fill / Chalk ink | **14.49** | AAA → light-mode primary button |

**Derived colours required by the measurements** (candidates, to be finalised in Phase 2):

| Token | Candidate | Purpose | Measured |
| --- | --- | --- | --- |
| `--cw-citrus-ink` | `#4C5F14` | citrus-hued **text/links on light** | 6.54 on Chalk, 7.11 on Paper |
| light success | `#1F6B3A` | status ink | 6.00 on Chalk |
| light warning | `#8A5A00` | status ink | 5.45 on Chalk |
| light error | `#8F2F1E` | status ink | 7.45 on Chalk |
| light info | `#1D5FA8` | status ink | 5.94 on Chalk |

Rules that follow directly from the table:

1. On light surfaces, Citrus and Orange are **fills, rules, and marks only** — never text, never an
   icon glyph that conveys meaning, never a focus ring on a light field without a dark outline.
2. Light-mode primary action = **Graphite fill, Chalk ink** (14.49). Dark-mode primary action =
   **Citrus fill, Graphite ink** (12.46). Both are AA/AAA without tweaking.
3. Mineral is a border/divider neutral, not body text (3.72).
4. Status is always a word plus a colour, never colour alone.
5. `Orange` stays a secondary accent: at most one warm moment per viewport.

### 3.1 Semantic token map (both themes)

```text
page            Chalk        | Carbon
page-tint/deep  Mist/Graphite| Slate/Graphite
surface         Paper        | Graphite
surface-muted   Mist         | Slate
surface-strong  Paper        | Slate
border          Mineral@22%  | Ash@18%
text            Ink          | Chalk
text-muted      Olive        | Ash
text-soft       Mineral      | Ash@78%
heading         Ink          | Chalk
accent          Graphite     | Citrus        # in-family accent
accent-strong   Carbon       | Citrus
accent-soft/tint Mist        | Slate
warm            Orange       | Orange
text-inverse    Chalk        | Graphite
```

The generator takes `primary/primaryStrong/secondary/secondaryStrong/soft/tint/warm/warmSoft/warmTint`.
Both themes bind the *entire* required chrome matrix automatically; §1 of the quality bar (ink ladder,
surface stack, in-family CTA, outline chips not inheriting CTA paint) is the Phase 2 acceptance test.

---

## 4. Typography — verified values and one real gap

### 4.1 Verified mechanics

| Mechanism | Verified behaviour |
| --- | --- |
| `[font="…"]` | 44 catalog values, applied by exact attribute value |
| `fontSize="sm\|md\|lg\|xl\|xxl"` | 0.75 / 1.25 / 1.5 / 2 / 3 rem — **max 48px** |
| `lineHeight` | unit-carrying values (`1rem`, `2rem`, …) |
| `fontWeight` | numeric values 100–900 |
| base `h1` | `clamp(1.8rem, 2.5vw, 3rem)` — a bare-element default (J15 territory) |
| theme fonts | `--jx-body-font` / `--jx-heading-font` from the theme YAML |
| font loading | only `font="…"` usages are auto-linked; theme families need an explicit `<link>` |

**Attribute-value casing matters:** the stylesheet defines `[font="Inter"]` (capital I) while the catalog
key is `inter`. `font="inter"` would load Inter but not apply it. Verified values to use:

| Role | Attribute | Family actually applied |
| --- | --- | --- |
| Brand / display / section headings | theme `typography.heading` + `font="korolev-rounded-bold"` where an explicit attribute is wanted | Korolev Rounded 700 |
| Body | theme `typography.body` + `font="Inter"` | Inter |
| Metadata / labels | `font="Inter"` + `fontSize="sm"` + uppercase tracking (theme CSS) | Inter |
| Code | `font="jetbrains-mono"` — **not in the catalog** → self-hosted `@font-face` in the app, one woff2 | JetBrains Mono |

JetBrains Mono is an app-level addition (two files + `@font-face`), not a Juice change. If a catalog
entry is preferred, that is a library change and needs separate authorization.

### 4.2 The display-size gap

The brief asks for 64–88px hero, 48–64px secondary, 40–56px page headings. Juice's largest declarative
size is 48px, and the base `h1` clamp tops at 48px. The Juice site itself solves this with app CSS
(`apps/juice/src/shell.css`, `[sell] h1[hero-title]`).

**Plan:** a theme-scoped editorial layer in `theme-ext.css`:

```css
[theme="citrusworx"] [hero-title],
[theme="citrusworx-dark"] [hero-title] { font-size: clamp(2.75rem, 6vw, 5.5rem); line-height: 0.98; letter-spacing: -0.03em; }
[theme="citrusworx"] [page-header] > h1, … { font-size: clamp(2.25rem, 4vw, 3.5rem); }
```

Constraints on this layer: only type scale, measure, and the primitives the generator does not paint
(`[tier]`, `[arch-layer]`, `[workflow-*]` accents). No layout primitives, no structural overrides,
no `!important`, no specificity war with Juice. This is a documented, bounded exception — recorded as a
capability finding against Juice's type scale, not hidden.

### 4.3 Type scale (implementation targets)

| Role | Size | Mechanism |
| --- | --- | --- |
| Hero display | `clamp(2.75rem, 6vw, 5.5rem)` | theme-ext |
| Secondary display | `clamp(2rem, 3.5vw, 3.5rem)` | theme-ext |
| Page heading | `clamp(2.25rem, 4vw, 3.5rem)` | theme-ext |
| Section heading | `clamp(1.5rem, 2vw, 2.25rem)` | theme-ext / h2 default |
| Subsection | `fontSize="lg"` (1.5rem) | Juice |
| Lead | `[lede]` + `fontSize="md"` | Juice |
| Body | 1rem (base) / `--jx-body` | theme |
| Supporting | `fontSize="sm"` (0.75rem) | Juice |
| Metadata | `fontSize="sm"` + mono + tracking | Juice + theme-ext |

Line heights: display 0.98–1.05, headings 1.1–1.15, body 1.6, metadata 1.4.

---

## 5. Spacing, layout, measure

- Scale: 4/8/12/16/24/32/48/64/96/128 via `snug/cozy/comfortable/roomy/expansive` presets and the
  numeric spacing scale; presets already respond (×0.8/0.75/0.5 below 1024/768/640).
- Rhythm: section vertical padding alternates `roomy` and `expansive`; no section gets identical padding
  to its neighbour by default.
- Widths: `[container]` for standard content; primary max ~1440 via the app shell; long-form measure
  via a theme `--jx-measure` (~68ch) on article bodies.
- 12-column intent implemented as `grid="3x1"`/`"2x1"`/`"2x2"` with `span` where a real 2D composition
  exists — not as a CSS grid rewrite.
- Borders: 1px `borderStrength="soft"` default; `bold` reserved for the one surface that must separate.
- Radii: `rounded="sm"` (and `md` only for media/panels). **Buttons are not pills**; `[badge]` is the only
  pill-shaped element.

---

## 6. Theme architecture

```text
design/citrusworx.theme.yaml        → front/src/generated/citrusworx-theme.css      (selector: theme="citrusworx")
design/citrusworx-dark.theme.yaml   → front/src/generated/citrusworx-dark-theme.css (selector: theme="citrusworx-dark")
design/check-theme.mjs              → regenerates both to temp, diffs both committed files
front/src/theme-ext.css             → bounded editorial/chrome layer (documented, §4.2)
```

- Named surfaces for the few branded recipes that repeat: `cw-hero`, `cw-stage`, `cw-code`,
  `cw-diagram`, `cw-research`, `cw-close`. Everything else uses Juice primitives.
- Mode: `<html theme="citrusworx" data-…>` is **not** proposed; the switch sets `theme` on `<html>`
  from `localStorage` → `prefers-color-scheme` → light, in a pre-paint inline script (no flash),
  plus `<meta name="color-scheme" content="light dark">`. A small Sig island drives the control.
- `prefers-reduced-motion` is honoured by Juice; the app adds no motion that ignores it.
- Portability: the two CSS files + YAML are the deliverable contract; the README documents integration
  (import both, import the theme CSS, set `theme` on the root, include the font links), extension
  boundaries, and the known limitations (two themes, no variant support, no packaging mechanism).

---

## 7. Composition plan per region (homepage)

| Region | Structure | Identity moment |
| --- | --- | --- |
| Header | `nav sticky` → `[app-shell]`, `[container]`, `[nav-brand]`+`[logo]`, `[nav-links]`, `[nav-actions]` (mode switch + one action), `nav type="sidebar"` for mobile | wordmark + thin citrus rule; no shadow |
| Hero | `[hero]` + `[container]` + `[hero-eyebrow]` + `[hero-title]` + `[hero-subtitle]` + `[hero-actions]`, scoped 2-column CSS at ≥1024 | the architecture illustration sits in the right column on Graphite, drawn in SVG with citrus highlights |
| Philosophy | `section` + `[section-header]` + asymmetric `row` (statement) / `grid` (principles, unequal spans) | one large statement in Korolev, principles as an index — not five identical cards |
| Ecosystem | `section` + `[arch-stack]`/`[arch-layer-wrap]` layered listing + status words | layer labels in mono, product names leading, one Citrus rule per layer |
| WebEngine | `section` + `[workflow]` (horizontal desktop, stacked mobile) | honest "scaffold" status badge on the section |
| Juice proof | `section` + `row`: real markup in `[code-block]` beside its rendered result, both live | one attribute toggled by the visitor changes the rendered side |
| Research | dark `section` (`surfaceTone="strong"`) + `[stats]`/list | schematic SVG, publication-style metadata |
| Journal | `section` + featured article (`card` = feature) + `divided` list | dates in mono, no three-up card grid |
| Close | `[cta]`-like composition on Graphite | single citrus rule, two actions |
| Footer | `footer` + `[container]` + `grid="4x1"` | grouped links, status line |

Non-home pages get their own composition map in Phase 5 (publication index for Journal, layered index
for Ecosystem, doc-style for WebEngine/Developers). They will not repeat the homepage rhythm.

### 7.1 Hero illustration

Original inline SVG, `role="img"` + `<title>`/`<desc>`, plus a visible text summary and a
`<figcaption>`-style note. Composition: a Graphite field; three stacked layer bands (application,
libraries, infrastructure) drawn as thin outlines; product nodes placed on the bands; directional
connectors only where a relationship is real (Juice/Sig → WebEngine → app; KiwiPress → Nectarine;
GrapeVine → infrastructure). No invented relationships, no glowing network. Theme-aware via
`currentColor` + two citrus strokes.

---

## 8. Design showcase (`/design/`)

Foundations (mark, palette with measured ratios, type scale, spacing, borders, surfaces, motion),
Elements, Forms (input/select/textarea/checkbox/radio/field states), Composition (nav, editorial, product
list, table, diagram, article, hero, footer), and a Theme validation matrix: light × dark ×
360/768/1280 × hover/focus/active/disabled/invalid.

Purpose: human review, visual regression baseline, future theme work. Internal by default (D6).

---

## 9. Validation for Phase 2 exit

- 42 required chrome role families present in **both** themes (generator guarantees; drift check proves
  the committed files match).
- Ink ladder reads soft < muted < body < heading in both modes, verified by screenshot not by token names.
- Surface stack visibly stepped (page → muted → strong → deep) in both modes.
- Outline buttons do not inherit CTA paint; a drawer close reads as a control, not a button.
- Every text/background pair used on the built pages is in the measured table above; anything new gets
  measured before use.
- Screenshots at 360/390/768/1024/1440/1920 in both modes, reviewed by a human.

---

## 10. Observations to record, not fix (J15 / J16)

- `h1` base clamp max 48px is a **bare-element default** (J15-shaped: theme cannot raise it without CSS).
- `[hero]` is structurally centered with fixed padding; an asymmetric hero requires a page-scoped
  override — a **presentation default** overridden deliberately, which the skill permits, but the
  boundary is worth recording against J16 (primitive structural contracts).
- `[tier]` / `[arch-layer]` values are painted only by KiwiPress, so a new theme must supply them; that is
  a theme-ext gap, not a structural contract violation.
- `font` attribute value casing (`Inter` vs catalog key `inter`) is a silent-failure trap worth a finding.
- Theme-level fonts are not auto-linked: a real documentation/tooling gap.

None of these will be fixed inside Juice. They will be recorded with reproductions in the findings register.

---

## 11. Phase 2 exit gate for the human

Approve: mark/wordmark direction, the measured palette (especially "no citrus text on light"), Korolev
via Adobe Fonts, the bounded `theme-ext.css` exception for display type, and the dark theme as a second
selector. Once approved, Phase 2 builds the themes + showcase specimen; Phase 3 starts the app.

---

## 12. Implementation status (2026-12-14)

D1–D5 were approved as recommended. The theme source, generated artifacts, mark and a validation
specimen now exist. The showcase and the site pages do not — those are Phase 3/4.

### Built

| File | What |
| --- | --- |
| `design/citrusworx.theme.yaml` | light identity source |
| `design/citrusworx-dark.theme.yaml` | dark identity source (independent, not inverted) |
| `design/build-theme.mjs` | regenerates both themes in one pass |
| `design/check-theme.mjs` | regenerates to temp and fails on drift (CSS + YAML, both themes) |
| `design/verify-theme.mjs` | contrast pairs + ink ladder, read from the generated CSS |
| `design/screenshots.mjs` | full-page captures, light + dark, six viewports |
| `design/inspect.mjs` | computed-style probe used to settle layout/colour questions |
| `design/brand/citrusworx-mark.svg` | framed square with a citrus wedge; wedge uses `--cw-citrus` |
| `front/public/favicon.svg` | the mark on a graphite field |
| `front/specimen.html` | theme validation page: nav, hero, stats, tier diagram, arch stack, workflow, code-vs-render proof, CTA, footer |
| `front/src/generated/*` | two theme CSS files and two generated YAML contracts |
| `front/src/theme-ext.css` | the bounded identity layer (9 documented sections) |

### Commands and results

```text
node ../design/check-theme.mjs   → CitrusWorx themes match their YAML source.
node ../design/verify-theme.mjs  → All theme contrast and ladder checks passed.
node ../design/screenshots.mjs   → 12 captures, 360/390/768/1024/1440/1920 × light/dark
```

`verify-theme` checks 14 token pairs per theme plus the ladder. It caught one real defect
(light body and heading ink were identical) before any page used them.

### What the visual pass changed

The screenshots are the useful artifact. Reading them found seven problems that no token test would
have:

1. **Outline buttons inherited the primary fill.** A generator gap (F-01), invisible in the YAML.
2. **Primary and outline buttons disappeared on the graphite hero.** The accent is graphite, so
   graphite fill on a graphite band. Dark-surface buttons now invert.
3. **The CTA button disappeared on the CTA band** for the same reason.
4. **Footer headings and links were unreadable on the deep surface**, because theme heading ink and
   olive link ink were used on graphite.
5. **The code specimen had no surface at all** — `[code-block]` ships geometry but no paint.
6. **The mark's wedge rendered as a thin crescent** because of an arc-sweep mistake in the inline SVG.
   Replaced with an unambiguous quadratic.
7. **The stats read as three generic cards.** Now borderless figures under a single rule.

Two specimen markup mistakes were mine, not the library's: a wrong relative stylesheet path and a
two-column row whose percentage widths plus gap exceeded the row, causing a wrap.

### Decisions taken inside the approved scope

- Code and metadata use the platform monospace stack. Self-hosting JetBrains Mono was dropped: it adds
  weight and a licence for a role the system stack fills, and `[code-block]` already uses it.
- Light-mode primary action is graphite on chalk; dark-mode is citrus on carbon. Both AAA, no
  adjustment needed.
- The citrus signature on light pages is the `[eyebrow]` ink (`#4C5F14`, 6.54:1) plus tier washes and
  the mark, never body text or focus rings.
- `[section-header]` centres by default; `align="left"` is the variant for editorial rhythm.

### Still open for the human review gate

- The specimen's hero is centred. Phase 4 replaces it with the approved asymmetric composition and the
  architecture illustration.
- The dark CTA band is a full-bleed citrus field. It is the one loud moment, but it may be better as an
  inset panel. Phase 4 decision.
- No page has been reviewed by a human yet; the images are evidence, not acceptance.

### Not done (deliberately)

Theme showcase route, mode-switch island, mobile-nav island, font `<link>`s in real pages, OG image,
and every site page. Phase 3 scaffolding comes next, then Phase 4 homepage.
