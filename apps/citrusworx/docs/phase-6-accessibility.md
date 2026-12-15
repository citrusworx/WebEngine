# Phase 6 — Accessibility and cross-browser

## 1. Scope and method

- **Automated:** axe-core 4.10.2 injected into every route, light and dark, tags `wcag2a`, `wcag2aa`,
  `wcag21a`, `wcag21aa`, `wcag22aa`. Raw results: `design/review/phase-6/axe.json`.
- **Structural:** `design/audit.mjs` — language, one `h1`, one `main`, landmarks, heading order, control
  names, illustration alternatives, image `alt`, table scopes, positive `tabindex`, skip link, keyboard
  focus on the homepage, and the no-JavaScript document.
- **Manual:** keyboard walkthrough of the primary flows; visual focus inspection. A screen-reader
  session, 200 % zoom and forced colours were **not** performed (recorded below).
- **Cross-browser:** Chromium 147, Firefox 148, WebKit 26.4 via Playwright, production build.

## 2. Axe results

| Theme | Routes with violations | Violation count |
| --- | --- | --- |
| Light | 0 of 10 | 0 |
| Dark | 0 of 10 | 0 |

Before remediation this pass, four violations existed, all fixed:

| Route / theme | Rule | Cause | Fix |
| --- | --- | --- | --- |
| `/` light + dark | `scrollable-region-focusable` | the Juice demonstration's `<pre>` scrolls horizontally but was not focusable | `tabindex="0"` + `aria-label` on the code block |
| `/webengine/` dark | `color-contrast` | an on-surface link rule (`surface="cw-stage"`) overrode the button's ink, leaving chalk on citrus | on-surface link ink scoped with `:not([btn])` |
| `/design/` dark | `color-contrast` | the theme generator binds error ink to `page-deep`, which is near-black on a dark page | error ink overridden per theme (F-31) |

## 3. Structural audit

Ten pages × nine checks pass, plus the homepage keyboard and no-JavaScript checks:

```text
language, one h1, one main, nav + footer landmarks, heading order,
controls named, illustrations labelled, images have alt, tables scoped,
no positive tabindex
skip link: present, first focusable, target exists, visible on focus
focus ring: 2px solid, visible
no-JS: content (1,751–7,942 chars), 25 routes, theme applied, JS-only controls hidden
```

## 4. Specific components

**Juice demonstration.** The progress indicator ships `role="progressbar"`, `aria-valuenow`,
`aria-valuemin`, `aria-valuemax` and a label in markup, so it is announced without JavaScript. The toggle
is a `<button>` with `aria-pressed`; it ships `hidden` and is revealed only when it works. The source
listing is focusable and labelled; the island rewrites the attribute line in the listing when toggled, so
the announced state and the visible source cannot disagree.

**Theme control.** One control per viewport: in the header on desktop, in the sidebar on mobile (the
header actions are hidden below 960 px, which had left mobile with no theme control before this phase).
Both carry `aria-pressed` and the accessible name "Dark theme"; the icons are `aria-hidden`.

**Diagrams.** The hero scene, the WebEngine sequence and every symbol are SVG. Meaningful diagrams use
`role="img"` with `<title>`/`<desc>` and a visible caption; decorative glyphs are `aria-hidden`.

**Forms (design page).** Native `input`, `select`, `textarea` with associated `<label for>`; the
checkbox/radio use Juice's primitives with `aria-checked`; the radiogroup now has an accessible name; the
invalid field carries `invalid` and an error message.

## 5. Cross-browser

24 checks (4 routes × 2 viewports × 3 engines):

| Engine | Result |
| --- | --- |
| Chromium 147 | 8/8 passed |
| Firefox 148 | 8/8 passed |
| WebKit 26.4 | 8/8 passed |

Each check verified: HTTP 200, an `h1`, no horizontal overflow, fonts `loaded`, zero console errors, and
the theme toggle flipping `theme` and `aria-pressed`. Mobile runs opened the sidebar first, which is how
the control is reached at 390 px.

**Limitations:** engines are Playwright builds, not physical devices. Safari/iOS behaviour is represented
by WebKit, not by a device. No real-device testing was performed.

## 6. Not tested (explicit)

- Screen-reader sessions (NVDA, VoiceOver, TalkBack).
- 200 % text zoom and browser zoom beyond default.
- Windows High Contrast / forced colours.
- Reduced-motion behaviour under an OS setting (the stylesheet includes a `prefers-reduced-motion` rule
  for the skip link; Juice's own respects it, but this was read, not observed).
- Automated INP or interaction traces.
- Form submission flows: there are none on the public site.

## 7. Assessment

Automated and structural evidence is clean and reproducible. That is **not** WCAG 2.2 AA conformance: the
manual screen-reader, zoom and forced-colour passes above are outstanding, and no conformance claim is
made.
