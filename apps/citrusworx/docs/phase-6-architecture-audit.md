# Phase 6.1 — Architectural and declarative compliance

Reviewer: separate pass, `webengine-compliance` criteria. Evidence: source, installed stylesheets,
build output. Measurements come from `design/audit-declarative.mjs` and the build.

---

## 1. Boundaries and library usage

| Question | Finding |
| --- | --- |
| Does the app use the libraries it needs? | Yes: Juice for presentation; Sig.js only through Juice's component runtimes plus two small islands (theme, demo toggle) |
| Does it use libraries it does not need? | No. No Nectarine, Seltzer, GrapeVine, KiwiPress, Stenzil, Sugar or WebEngine at runtime. A static site does not need a database or server |
| Are dependencies directional? | Yes. The app depends on `@citrusworx/juiceui` only (workspace). Juice depends on Sig.js. No library depends on the app |
| Is anything bypassing a contract? | No. The only shared contracts touched are Juice's attribute surface and the theme generator's output; both are consumed as published |

**Verdict: PASS.** The application uses two ecosystem libraries because the site is a
presentation-and-two-islands problem.

## 2. Repository organisation

```text
apps/citrusworx/
  design/     theme sources, generators, checks, evidence scripts, brand
  docs/       engineering records (this file included)
  front/      the application: pages, partials, src, scripts
```

Consistent with `apps/<name>/{design,front}` (miamakes) and `apps/<name>/docs` (new but local to the
app). Generated theme output lives under `front/src/generated/`, sources under `design/` — canonical
definitions are separate from generated artifacts, as governance requires.

**One gap found and fixed this phase:** the application manifest proposed in Phase 1 did not exist as a
file. `design/webengine.yaml` now records it, explicitly labelled as an application record rather than a
WebEngine schema.

**Verdict: CONDITIONAL PASS at baseline; PASS after the manifest was added.**

## 3. Build architecture

- Vite multi-page build, eleven HTML entries + `public/` assets.
- A local plugin expands `<!-- include: … -->` partials and `<!-- include-code: … -->` source listings,
  then injects per-page canonical/OG tags and emits `sitemap.xml`/`robots.txt` from the route table.
- No SSR, no hydration, no router. Each URL is a file.
- Two builds into different output directories produced **2,037 files, byte-identical** (SHA-256 per
  file), confirming the build is reproducible from the same source.

**Strengths:** the route table is the single source for pages, titles, descriptions and sitemap; the
link check resolves every internal href and fragment.
**Weakness:** nav and footer are hand-authored partials; `NAV`/`FOOTER_GROUPS` are verified against them
by `check-content` rather than generating them. A `render` directive would remove the duplication
(recorded as a recommendation, not built).

**Verdict: PASS with a documented improvement.**

## 4. Content model and claim traceability

- `PRODUCTS` (7), `SUPPORTING` (4), `RESEARCH` (8), `VISION` (12) in `src/content/products.mjs`.
- Checks enforce: catalogue blocks per entry, research coverage, VISION placement, nav/footer contract,
  journal shape, internal links and fragments, meta description equality with the route table, duplicate
  ids.
- Versions are workspace versions; five published npm versions differ and are now shown beside the
  workspace version (`phase-6-content-seo-security.md`).

**Verdict: PASS.**

## 5. Runtime and progressive enhancement

- Without JavaScript: all ten routes return 200 with 1,751–7,942 characters of text; the theme is
  applied by an inline pre-paint script; JS-only controls stay hidden.
- With JavaScript: two islands. The theme island reveals the toggle and persists the choice; the demo
  island changes one attribute and rewrites the matching line in the displayed source.
- No imperative DOM manipulation beyond those two islands; no data fetching.

**Verdict: PASS.**

## 6. Declarative engineering audit

Measured across all 19 HTML sources (pages, partials, graphics):

| Metric | Result |
| --- | --- |
| Distinct attributes | 136 |
| Juice attributes used | 88 |
| Theme-provided attributes | 1 (`surface`, for named surfaces) |
| `class` attributes | **0** |
| `style` attributes | **0** |
| Unrecognised attributes | 8 (all deliberate hooks, below) |
| `data-*` hooks | 6 names |

Structural usage is correct by intent: `stack` for vertical composition, `row` for horizontal, `grid`
for two dimensions, `span` inside grids, `padding`/`gap` presets rather than pixel values, `panel`/`card`
only where a surface is the content.

The eight unrecognised attributes:

| Attribute | Classification |
| --- | --- |
| `surface` | Theme-provided named surface (Juice's own mechanism, defined in the generated theme) |
| `app-shell` | Application hook; defined in `pages.css` (min-height + main grows) |
| `skip-link` | Application accessibility convention; styled in `theme-ext.css` (Juice ships no rule) |
| `data-mode-toggle`, `data-demo-tone`, `data-demo-state` | JS hooks for the two islands |
| `data-publication` | Publication-classification marker consumed by the content check |
| `data-specimen`, `data-swatch` | Design-page content markers (a specimen block, a palette chip); no Juice equivalent exists |

`data-specimen` is used 26 times on `/design/`. It is presentation of *content* (a specimen block), not a
substitute for a Juice primitive, but it is the largest hook surface in the app and is recorded as an
accepted deviation with a documented rationale.

**Exceptions reviewed and accepted:**

- Application SVG (hero scene, WebEngine sequence, 23 symbols, mark) — permitted by the brief.
- `theme-ext.css` compatibility repairs (button paint, outline/secondary/text, on-deep ink, skip link,
  error ink, brand tokens) — each has a recorded cause and a bounded selector set.
- `home.css`/`pages.css` page composition (hero split, atlas, sequence figure, catalog stacking,
  in-page index, site shell, anchor offset) — layout only, no structural overrides.

**Verdict: PASS.**

## 7. Deviations and deficiencies, classified

| Item | Class |
| --- | --- |
| Missing manifest file | Architectural/documentation gap (fixed) |
| Hand-authored nav/footer duplication | Architectural improvement opportunity |
| `data-specimen` × 26 | Accepted deviation, documented |
| Scrollable code block not focusable | Application defect (fixed: `tabindex="0"` + label) |
| On-surface link ink overriding button ink | Application defect in `theme-ext.css` (fixed) |
| Error ink invisible in dark theme | **Library/theme-generator defect** (F-31; app override applied) |
| Theme control absent on mobile | Application composition defect (fixed: toggle in the sidebar) |
| npm vs workspace versions conflated | Application content defect (fixed: both shown) |
| VISION check flags the word "registry" | Tooling limitation (reworded copy; recorded) |

No shared library, generator or skill was modified.
