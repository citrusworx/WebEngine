# Juice UI three-view CodePen showcase

Paste-ready panels for a Juice v1 showcase with hash routes:

- `#overview` - Juice intro, live default/compact card pair, matching HTML
- `#components` - layout/surfaces, controls/forms, and a disclosure
- `#example` - Juice UI landing page with a local-only update form

## Panel files

| File | CodePen panel |
| --- | --- |
| `panel.html` | HTML |
| `panel.css` | CSS |
| `panel.js` | JavaScript |

`panel.html` is a body fragment, not a full document. It puts
`theme="kiwipress"` on the root element and includes the Juice runtime module at
the bottom. Do not wrap it in another `<body>`.

`panel.css` is a comment-only file. There are no custom style rules: layout,
spacing, surfaces, controls, code blocks, and the active navigation state all
come from Juice attributes and the KiwiPress theme.

## External resources

Add these two version-pinned stylesheets in **CodePen > CSS > External Stylesheets**,
in this order:

1. `https://cdn.jsdelivr.net/npm/@citrusworx/juiceui@1.0.0/dist/index.css`
2. `https://cdn.jsdelivr.net/npm/@citrusworx/juiceui@1.0.0/dist/themes/kiwipress.css`

The Juice runtime is already referenced at the bottom of `panel.html`:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@citrusworx/juiceui@1.0.0/dist/index.js"></script>
```

It is an ES module. Do not add it under **JS > External Scripts**, which loads classic
scripts. Leave **JS > External Scripts** empty. Use one CSS placement only; do not also
paste `<link>` tags into the HTML panel.

If your CodePen configuration strips module scripts from the HTML panel, remove the
script tag and add this documented runtime import to the top of `panel.js`:

```js
import("https://cdn.jsdelivr.net/npm/@citrusworx/juiceui@1.0.0/dist/index.js");
```

Do not do both at once.

## CodePen settings

- **CSS preprocessor:** None
- **JS preprocessor:** None (plain browser JavaScript)
- **HTML > Stuff for `<head>`:** leave empty; the CSS belongs in External Stylesheets
- **CSS > External Stylesheets:** the two URLs above, core first, theme second
- **CSS panel:** paste `panel.css`; it contains only a comment
- **JS > External Scripts:** empty
- **No React, Tailwind, Sig.js, JSX, or build step**

## What comes from Juice

- `container`, `stack`, `row`, `wrap`, `zone`, and `gap` for page and card layout
- `panel`, `card`, `hero`, `badge`, `surfaceTone`, and `borderStrength` for surfaces
- `field`, `input`, `field-help`, `field-error`, `form actions`, and `btn` for controls
- `code-block` for the HTML snippets, including horizontal scrolling
- `disclosure` for the interaction demo; the Juice runtime wires the trigger and panel
- Juice buttons for the three-view navigation: active route is `btn="flat"` plus
  `aria-current="page"`, inactive routes are `btn="outline"`

## JavaScript scope

`panel.js` contains only the two behaviors the brief requires:

1. Hash routing for `#overview`, `#components`, and `#example`, including the
   default/`replaceState` fallback, hidden-view switching, and active navigation.
2. Local form confirmation with native validity checking, `preventDefault`,
   a `role="status"` message, and `reset()`.

There is no custom scroll, focus, skip-link, disclosure, or visual-state JavaScript.

## Verification performed

Verified against the published `@citrusworx/juiceui@1.0.0` package:

- `dist/index.css` returns `200` with `Content-Type: text/css`
- `dist/themes/kiwipress.css` returns `200` with `Content-Type: text/css`
- `dist/index.js` returns `200` with `Content-Type: application/javascript`
- The examples use selectors present in the published bundle, including
  `[card]`, `[card=compact]`, `[surfaceTone=soft|muted|strong]`,
  `[borderStrength=soft|bold]`, `[zone]`, `[panel=compact]`, `[hero]`,
  `[field]`, `[field-help]`, `[field-error]`, `[input]`, `[btn=flat]`,
  `[btn=outline]`, `[code-block]`, and `[disclosure]`.

Local Chromium preview using the same panel files plus a temporary full-document
wrapper:

- All three routes, direct `#example`, missing hash, and invalid hash
- Back and Forward
- Juice button navigation and active `btn="flat"` / `btn="outline"` state
- Disclosure open and close with the Juice runtime
- Form confirmation, field reset, and unchanged URL
- No console errors and no duplicate IDs
- No horizontal page overflow at 320, 390, 768, 1024, and 1280 px
- Lighthouse best practices and SEO `1.0`

Lighthouse accessibility is `0.95`-`0.96` on the three views because KiwiPress
badge text uses the theme's accent-on-accent-soft pair, which is below 4.5:1 at
13px. I did not add a CSS override for it because the CSS panel is intentionally
Juice-only. Fixing that needs either a theme-level color change or a different
theme.

The temporary preview wrapper was removed; the three panel files are the deliverable.
CodePen itself was not executed. The remaining CodePen-specific check is that your Pen
keeps the external module script in the HTML panel; use the dynamic-import fallback
above if it does not.
