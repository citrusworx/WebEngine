# Phase 6.1 — Remaining manual-equivalent validation

Complements `phase-6-accessibility.md` (axe, structural audit) and `phase-6-performance.md`
(load performance). Everything here was executed in Chromium 147 via Playwright against the production
build; no assistive technology was driven by a human.

## 1. Keyboard navigation and focus

`design/a11y-extras.mjs` — all checks pass:

| Check | Result |
| --- | --- |
| First Tab stop | skip link |
| Focus ring on every sampled stop | 2 px solid, 12/12 stops |
| Focused elements scrolled into view | yes (fixed-position skip link excluded; it is asserted by `audit.mjs`, which measures `top=0` after the 120 ms slide) |
| Skip link visible on focus | pass (`audit.mjs`: `top=0`) |
| Demo toggle operable from the keyboard | Enter toggles `surfaceTone` (strong → soft); the state label matches the render |
| Mobile menu opens with Enter | `aria-expanded="false" → "true"`, sidebar `hidden` removed |
| Tab after opening reaches the menu links | yes — focus lands inside the sidebar |
| Escape closes the menu | `aria-expanded="false"`, sidebar hidden |
| Focus returns to the opener on close | yes |
| Theme control reachable on mobile by keyboard | yes — in the sidebar, toggles the theme |

**Note on disclosure behaviour.** Opening the mobile menu does not move focus into it; the next Tab
does. That is an acceptable disclosure pattern (it is not a modal), and Escape returns focus to the
toggle.

## 2. Zoom and reflow

| Condition | Routes | Result |
| --- | --- | --- |
| 200 % zoom (1280×1024 viewport at device scale 2 → 640×512 CSS) | `/`, `/products/`, `/design/` | no horizontal overflow; content present |
| 400 % reflow (320 CSS px wide) | `/`, `/products/`, `/design/` | no horizontal overflow; content present |

The 400 % reflow case is WCAG 1.4.10's 320 CSS px equivalent. Tables scroll inside their container
rather than widening the page.

## 3. Forced colours and reduced motion

| Check | Result |
| --- | --- |
| Forced colours (`forcedColors: active`) | content present (7,938 chars), no overflow, theme control visible |
| Reduced motion | skip-link transition is `0s`; the stylesheet's `prefers-reduced-motion` rule applies |

The theme control remains reachable under forced colours because it is a real `<button>` with a border,
not a background-only affordance.

## 4. Interactive demonstration

- The progress indicator carries `role="progressbar"`, `aria-valuenow/min/max` and a label in markup, so
  it is announced without JavaScript.
- The source listing is focusable and labelled; the island rewrites the attribute line when the value
  changes, so the listing and the render cannot disagree.
- The toggle ships `hidden` and is revealed only after binding.
- The demo's actions point at real routes (`/products/#juice`, `/design/`), and the caption calls the data
  illustrative.

## 5. Interaction latency (laboratory)

`design/interaction-timing.mjs`, Chromium, localhost, dispatch → observed DOM change (includes Playwright
dispatch overhead; approximate):

| Interaction | Latency |
| --- | --- |
| Theme switch (light → dark) | 89 ms |
| Juice demo surface toggle | 34 ms |
| Mobile menu open | 61 ms |
| Mobile menu close (Escape) | 9 ms |
| Design page checkbox toggle | 75 ms |
| Design page select change | 6 ms |

Event Timing: no `click` or `keydown` entry exceeded the 16 ms threshold; the entries above it were
`pointerover`/`pointerenter` at 32 ms duration with **0 ms processing** — presentation delay, not handler
cost. No long tasks were observed during these interactions.

**This is not INP.** INP is a field metric over a population of real interactions; these are six
controls on a local machine. The site has two small islands, so the risk is low, but it is unmeasured in
the field.

## 6. What still requires a human

- A screen-reader session (NVDA or VoiceOver): reading order, announcements for the progress indicator,
  the theme control, the mobile menu and the form specimens.
- OS-level forced-colours modes (Windows High Contrast) rather than engine emulation.
- Physical zoom and trackpad/touch behaviour.
- Any formal WCAG 2.2 AA conformance judgement. None is claimed.
