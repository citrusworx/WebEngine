# KiwiEngine design source

The visual identity is a contract. This folder is the source; the app consumes generated output.

KiwiEngine is the public face of WebEngine at `web.kiwiengine.org`. The site root is the
engine; each library lives at a path beneath it (`/juice/`, `/sigjs/`, and so on).

## Derivation from CitrusWorx

This identity is a **copied config with recolored accents**, not a shared package and not a
Juice library change (decision D6). It was derived from `apps/citrusworx/design/`:

- the YAML structure, ink ladder, surface tones, type roles and named-surface roles are unchanged;
- the graphite primary action family and the orange secondary are unchanged;
- the citrus fill and ink were replaced with the KiwiEngine green fill and ink;
- the extension custom-property prefix became `--kw-` (from `--cw-`);
- named surfaces were renamed `cw-*` to `kw-*`.

There is no merge script and no generated base theme. If the two identities need to share a
future contract, that is a separate, authorized library change.

## Source of truth

- `kiwiengine.theme.yaml` — light identity (Chalk page, graphite action, green as mark and rule).
- `kiwiengine-dark.theme.yaml` — dark identity (Carbon page, graphite surfaces, green action).
  Dark is a **separate theme**, not a media-query filter: Juice 2.0.0 has no
  `prefers-color-scheme` mechanism and the generator has no variant support.

## Generated output

Committed, and checked for drift:

```text
front/src/generated/kiwiengine-theme.css
front/src/generated/kiwiengine-theme.yaml
front/src/generated/kiwiengine-dark-theme.css
front/src/generated/kiwiengine-dark-theme.yaml
```

Generated references for humans (not consumed at runtime): `kiwiengine.theme.md`,
`kiwiengine-dark.theme.md`.

```bash
yarn workspace @citrusworx/kiwiengine-front theme         # write both themes
yarn workspace @citrusworx/kiwiengine-front theme:check   # fail on drift from YAML
yarn workspace @citrusworx/kiwiengine-front theme:verify  # contrast + ink ladder
```

`theme` must run before `theme:check`: the drift check compares generated output to YAML.

## Accent tokens

| Token | Value | Role |
| --- | --- | --- |
| Green fill | `#3DDC84` | Fill, mark, rule, focus-independent accent chip. |
| Green ink (light) | `#146B3A` | The only green-hued **text** token on the light page. |
| Graphite action (light) | `#20241F` fill / `#121510` strong | Primary action family, unchanged. |
| Orange secondary | `#F6A623` | Secondary accent, unchanged. |
| Extension prefix | `--kw-` | Replaces `--cw-` in `front/src/theme-ext.css`. |

## Measured colour decisions

Computed with the WCAG relative-luminance method. `theme:verify` recomputes every
pair in the table and fails when a documented ratio differs by more than 0.05.

| Pair | Ratio | Use |
| --- | --- | --- |
| `#3DDC84` / `#121510` | 10.32 | dark accent link, primary button and CTA band |
| `#146B3A` / `#F5F6F0` | 6.05 | the only green-hued text token on light |
| `#F5F6F0` / `#20241F` | 14.49 | light primary button and hero |
| `#121510` / `#3DDC84` | 10.32 | ink on a green fill |
| `#3DDC84` / `#F5F6F0` | **1.64** | **forbidden** as text, icon glyph or focus ring on light |
| `#F6A623` / `#3A2A0C` | 6.86 | dark warm badge ink on its soft wash |

Rules that follow from the measurements:

1. On light surfaces the green fill is a fill, rule and mark only.
2. Light primary action is graphite fill with chalk ink; dark primary action is green fill with
   carbon ink.
3. The light green text token is `#146B3A`; never use `#3DDC84` as text on light.
4. Status is a word plus a colour, never colour alone.
5. Orange is a secondary accent: at most one warm moment per viewport.

## Type

- Headings and display: **Korolev Rounded** (`korolev-rounded`).
- Body: **Inter**.
- Code and metadata: the platform monospace stack (`ui-monospace, "SF Mono", Menlo, Consolas`).

**Phase 1 does not load either web font.** The generator does not emit font links, and the
Phase 1 `head-common.html` deliberately omits them. Until the font links are added, the theme
falls back to the system stack.

## Extension boundary

`front/src/theme-ext.css` is the only hand-written CSS for the identity. It may contain:

- extension tokens (`--kw-*`: measure, mono, tier washes, green, on-deep ink)
- button geometry and the outline/secondary repair that generated themes omit
- editorial display sizes
- `[eyebrow]` metadata styling
- paint for `[tier]`, `[arch-layer]`, `[workflow-*]`, `[philosophy-*]`, `[step-*]`
- dark-theme `[hero]` ink, prose links, inline code, focus ring

It may not contain layout primitives, spacing, responsive contracts, structural overrides, class
names, or `!important`. It must load **after** both generated themes: several repairs rely on
source order at equal specificity.

Two generator gaps are repaired there rather than worked around silently:

1. Generated themes fill **every** `button`, including `btn="outline"` and `btn="secondary"`.
2. Generated themes hardcode `border-radius: 999px` on buttons; this identity is architectural,
   not pill.

## Known limitations

- Two themes are required for two modes; the YAML palettes are duplicated by necessity.
- No theme packaging mechanism exists in Juice; this is an app-owned theme, not a published
  package. Promoting it to `libraries/juice/src/themes/kiwiengine` is a separate, authorized
  library change.
- `[tier]` / `[arch-layer]` values are theme-painted by convention, not verified for this app.
- Fonts are not linked in Phase 1, so Korolev and Inter are not loaded yet.
- There is no KiwiEngine mark in Phase 1. The name is set as live text. `front/public/favicon.svg`
  is a flat placeholder required by the shared SEO helper; it is not a designed mark.
- The static server is copied from `apps/citrusworx/server` only as far as it compiles. It is not
  deployed, and the droplet does not exist.
- `native.` is proposed and `sys.` is future. Neither subdomain is built or hosted.
- Contrast is verified for the token pairs above, not for arbitrary combinations. New colour
  pairs must be measured, not assumed.
