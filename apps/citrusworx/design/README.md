# CitrusWorx design source

The visual identity is a contract. This folder is the source; the app consumes generated output.

## Source of truth

- `citrusworx.theme.yaml` — light identity (Chalk page, graphite action, citrus as mark and rule).
- `citrusworx-dark.theme.yaml` — dark identity (Carbon page, graphite surfaces, citrus action).
  Dark is a **separate theme**, not a media-query filter: Juice 2.0.0 has no
  `prefers-color-scheme` mechanism and the generator has no variant support.
- `brand/` — original mark and the notes that accompany it.

## Generated output

Committed, and checked for drift:

```text
front/src/generated/citrusworx-theme.css
front/src/generated/citrusworx-theme.yaml
front/src/generated/citrusworx-dark-theme.css
front/src/generated/citrusworx-dark-theme.yaml
```

Generated references for humans (not consumed at runtime): `citrusworx.theme.md`,
`citrusworx-dark.theme.md`.

```bash
yarn workspace @citrusworx/citrusworx-front theme         # write both themes
yarn workspace @citrusworx/citrusworx-front theme:check   # fail on drift from YAML
yarn workspace @citrusworx/citrusworx-front theme:verify  # contrast + ink ladder
```

## Measured colour decisions

Computed with the WCAG relative-luminance method. `theme:verify` re-checks every pair below.

| Pair | Ratio | Use |
| --- | --- | --- |
| Chalk / Ink `#F5F6F0` / `#171B16` | 16.04 | body on the light page |
| Chalk / Graphite heading `#0B0E09` | 17.88 | light headings |
| Chalk / Olive `#526044` | 6.20 | light muted ink |
| Chalk / soft `#5C6659` | 5.52 | light small text |
| Graphite fill / Chalk ink | 14.49 | light primary button, light hero and CTA |
| Carbon `#121510` / Chalk body `#E3E7DC` | 14.67 | dark body |
| Graphite `#20241F` / Ash `#B9C2B4` | 10.03 | dark muted ink |
| Citrus fill / Carbon ink | 14.57 | dark primary button, dark CTA band |
| `#4C5F14` citrus ink / Chalk | 6.54 | the only citrus-hued **text** allowed on light |
| Citrus / Chalk | 1.16 | **forbidden** as text, icon glyph or focus ring on light |
| Orange / Chalk | 1.86 | **forbidden** as text on light |

Rules that follow from the measurements:

1. On light surfaces Citrus and Orange are fills, rules and marks only.
2. Light primary action is graphite fill with chalk ink; dark primary action is citrus fill with
   carbon ink. Both are AAA and need no adjustment.
3. Status is a word plus a colour, never colour alone.
4. Orange is a secondary accent: at most one warm moment per viewport.

The light theme's ink ladder was corrected during verification: body ink and heading ink started
identical (`#171B16`), which fails the Juice theme quality bar. Headings are now `#0B0E09`.

## Type

- Headings and display: **Korolev Rounded** (`korolev-rounded`, weights 300/500/700), served by the
  project Adobe Fonts kit. The theme sets `font-family: "korolev-rounded"`.
- Body: **Inter**.
- Code and metadata: the platform monospace stack (`ui-monospace, "SF Mono", Menlo, Consolas`).
  A self-hosted JetBrains Mono was considered and rejected: it adds weight and a licence for a role
  the system stack already fills well, and Juice's `[code-block]` already uses it.

**The generator does not emit font links, and `scripts/vite-plugin-font-links.mjs` only scans
`font="…"` attributes.** Every page must therefore carry explicit `<link>` tags for Inter and the
Adobe kit (Phase 3). Casing also matters: the stylesheet defines `[font="Inter"]`, so `font="inter"`
would load the family but not apply it.

Juice's `fontSize` scale tops out at 3rem (48px). Display sizes (64–88px hero) live in
`front/src/theme-ext.css`, scoped to `[hero-title]` and `[page-header] > h1`.

## Extension boundary

`front/src/theme-ext.css` is the only hand-written CSS for the identity. It may contain:

- extension tokens (`--cw-*`: measure, mono, tier washes, citrus)
- button geometry and the outline/secondary repair that generated themes omit
- editorial display sizes
- `[eyebrow]` metadata styling
- paint for `[tier]`, `[arch-layer]`, `[workflow-*]`, `[philosophy-*]`, `[step-*]`
- dark-theme `[hero]` ink, prose links, inline code, focus ring

It may not contain layout primitives, spacing, responsive contracts, structural overrides, class
names, or `!important`. It must load **after** both generated themes: several repairs rely on source
order at equal specificity (Juice's `[btn="outline"]` is 0,1,0 and loses to the theme's button fill).

Two generator gaps are repaired there rather than worked around silently:

1. Generated themes fill **every** `button`, including `btn="outline"` and `btn="secondary"`.
2. Generated themes hardcode `border-radius: 999px` on buttons; the brand is architectural, not pill.

## Brand assets

`brand/citrusworx-mark.svg` — an engineering frame (inherits `currentColor`) with a citrus wedge
(`--cw-citrus`, default `#C8F54A`). The wedge is a fill, never text. `front/public/favicon.svg` is the
same construction on a graphite field for browser chrome.

Wordmark: the name set in Korolev Rounded Bold as live text, not an outlined SVG, so it stays legible
and re-typesettable. The editorial label pattern is `CITRUSWORX / ENGINEERING` in the metadata style.

## Consuming the theme in another CitrusWorx app

1. Copy or reference both generated CSS files from `front/src/generated/`.
2. Import Juice styles first: `@citrusworx/juiceui/styles`.
3. Import the generated theme CSS, then `theme-ext.css` (order matters).
4. Set `theme="citrusworx"` or `theme="citrusworx-dark"` on `<html>`.
5. Add the Inter and Adobe Fonts `<link>` tags; declare `<meta name="color-scheme" content="light dark">`.
6. Resolve the mode before first paint: `localStorage` → `prefers-color-scheme` → light, in an inline
   script, then let the theme-switch island update it.

## Known limitations

- Two themes are required for two modes; the YAML palettes are duplicated by necessity.
- No theme packaging mechanism exists in Juice; this is an app-owned theme, not a published package.
  Promoting it to `libraries/juice/src/themes/citrusworx` is a separate, authorized library change.
- `[tier]` / `[arch-layer]` values are theme-painted by convention, only proven by the KiwiPress theme.
  CitrusWorx uses `application`, `engines`, `infrastructure`.
- Korolev is third-party; entitlement is assumed from the project Adobe kit and must be confirmed
  before public launch. A deliberate fallback stack is set.
- Contrast is verified for the token pairs above, not for arbitrary combinations. New colour pairs
  must be measured, not assumed.
