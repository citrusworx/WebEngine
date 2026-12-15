# J15 investigation handoff — native elements, defaults and cascade

For a subsequent J15 investigation. **Not implemented here.** Each entry records observed behaviour,
expected behaviour, reproduction, installed version, the application workaround, architectural
implications and regression risk, and classifies the cause.

Installed version for all findings: **Juice 2.0.0** (`libraries/juice/dist/index.css`), generated CitrusWorx
themes from the same generator.

---

## F-19 — Every `header` element is painted as a surface

| | |
| --- | --- |
| Observed | `[theme] :where(section, article, aside, nav, header, footer, form) { background: var(--jx-surface) }`. A `<header>` used as a heading group (`[section-header]`, `[page-header]`) renders as a paper block on a banded section. |
| Expected | Landmark headers are surfaces; heading groups are not. Or the default is documented. |
| Reproduction | Any generated theme; put `<header section-header align="left">` inside a `surfaceTone="muted"` section. Visible in Phase 4 captures. |
| Workaround | `[section-header], [page-header], [arch-hero-header] { background: transparent }` in `theme-ext.css`. |
| Implications | Semantic HTML (`<header>` for a heading group) collides with the theme's landmark default. Authors either avoid `<header>` or add CSS. |
| Regression risk | Low: transparent background only. If the theme starts using the header surface for something meaningful, the override hides it. |
| Class | **Library/theme default**, arguably intentional. Related to J15 (native element defaults). |

## F-22 — `[row][centered]` overrides `space="between"`

| | |
| --- | --- |
| Observed | `row space="between" centered` centres its children: `[row][centered]` (0,2,0) sets `justify-content: center` and beats `[space=between]` (0,1,0). |
| Expected | Distribution and alignment are independent axes. |
| Reproduction | `<div row space="between" centered>` with two children — they cluster. Seen in Phase 5's ecosystem rows and lifecycle headers. |
| Workaround | Never combine them; use `row space="between"` and page CSS for alignment. |
| Implications | Silent; markup looks correct. A two-axis row is the natural way to place a label and a value. |
| Regression risk | Low once avoided; a future author can reintroduce it. |
| Class | **Cascade/utility interaction** — a documentation and design question for J15/J16. |

## F-23 — Every `article` element is painted as a surface

| | |
| --- | --- |
| Observed | Same semantic default as F-19. Index items written as `<article>` render as paper blocks on a muted band, defeating hairline-rule layouts. |
| Expected | A surface is chosen by the author (panel/card), not implied by the element. |
| Reproduction | `/research/`, `/journal/`, `/ecosystem/` before the transparent overrides; `/about` cards are the intended use. |
| Workaround | `background: transparent` on index articles; `/about` keeps the surface and adds padding. |
| Implications | The theme decides an element's surface role. Index-style layouts need overrides on every page. |
| Regression risk | Low; new index sections must remember the rule. |
| Class | **Library/theme default**; the About padding finding is the *application* half of the same principle ("a surface is not padding"). |

## F-30 — Every `nav` is painted as a navigation bar

| | |
| --- | --- |
| Observed | Generated themes paint `nav` with `--jx-surface-strong`, a bottom border and `backdrop-filter: blur(18px)`. An in-page index `<nav aria-label="On this page">` becomes a second navigation bar. |
| Expected | Only the site navigation is a bar; an in-page index is a landmark, not a bar. |
| Reproduction | `/developers/`: add `<nav>` inside `<main>` before the fix. |
| Workaround | `#page-index { background: transparent; border: none; backdrop-filter: none }`. |
| Implications | Semantics vs appearance: the accessible choice (nav landmark) creates a visual duplicate. Candidate fix: paint `nav[type]` only. |
| Regression risk | Medium if changed: every site currently relying on the `nav` default would need `type` or CSS. |
| Class | **Library/theme default**; the `nav[type]` proposal is a candidate, not approved. |

## F-31 — Error ink is bound to `page-deep`

| | |
| --- | --- |
| Observed | `--jx-banner-error: var(--jx-page-deep)`. In a dark theme, page-deep is the darkest surface, so error text/borders are near-invisible (axe contrast failure on `/design/` dark). |
| Expected | Error ink is a status colour legible on every surface. |
| Reproduction | Generated dark theme; put `[field][invalid]` with `[field-error]` on the page. |
| Workaround | Override `--juice-banner-error`, `--juice-toast-error`, `--juice-field-error-ink` per theme: light `#8F2F1E` (7.45:1), dark `#FF9B8A` (≈8.4:1). |
| Implications | Status colour derived from surface depth cannot be mode-safe. Affects banners, toasts and fields. |
| Regression risk | Low; overrides are explicit tokens. If the generator fixes it, the overrides become redundant, not harmful. |
| Class | **Library/generator defect** (correctness, not taste). |

## Historical findings relevant to the same investigation

| Finding | One line | Class |
| --- | --- | --- |
| F-20 | A `<pre>` inside a grid forces the column's min-content width; `min-width: 0` required | Native/CSS interaction |
| F-21 | Four-column tables have no stacked composition without application CSS | Missing pattern |
| F-24 | Native `<progress>` is not styled | Missing capability |
| F-25 | Native list markers collide with the `* { padding: 0 }` reset | Reset/default interaction |
| F-26 | `[logo="text"]` is styled only inside `[login-brand]` | Scoping/default |
| F-27 | `[card]` defaults to `min(100%, 30vw)` | Component default |
| F-28 | `[page-header]` has no companion spacing for the following section | Missing pattern |
| F-32 | 32,743-rule monolithic stylesheet; 94.8 % unmatched here | Distribution/architecture (Track D) |

## Suggested J15 questions

1. Which of these are intentional defaults, and which are accidents of the selector's specificity?
2. Can semantic element defaults be expressed as theme *choices* (surface targets) rather than fixed lists?
3. Should alignment and distribution be independent utility axes (F-22)?
4. Should chrome paint be scoped to component attributes (`nav[type]`, `[header]` variants) rather than elements?
5. What is the migration cost of each change for existing consumers (including the library sites in this repository)?

**Not implemented. No shared Juice behaviour was changed.**
