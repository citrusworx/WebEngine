# Juice Theme Contract

Canonical required-versus-optional checklist for Juice themes.

[Theme authoring](./juice-theme-authoring.md) and the [theme manual](./juice-theme-manual.md) keep how-to detail. This page is the list those docs point at.

It documents the chrome that already ships. `libraries/juice/src/juice.theme-contract.test.ts` is the machine check.

| Area | What this page lists |
| --- | --- |
| Surface language A–C | `surfaceTone`, `borderStrength`, standalone `blur` |
| Depth slices A–C | `shadowTone`, `overlay`, `variant` |
| Dialog and overlay chrome | `--juice-modal-*`, `--juice-drawer-*`, `--juice-toast-*`, `--juice-banner-*`, `--juice-popover-*`, `--juice-tooltip-*` |
| Form and menu chrome | `--juice-combobox-*`, `--juice-menu-*`, `--juice-switch-*`, `--juice-slider-*`, `--juice-checkbox-*`, `--juice-radio-*` |
| Navigation and status chrome | `--juice-breadcrumb-*`, `--juice-progress-*`, `--juice-pagination-*`, `--juice-disclosure-*`, `--juice-spinner-*` |
| Field chrome | `--juice-select-*`, `--juice-input-*`, `--juice-textarea-*` |
| Flow chrome | `--juice-wizard-*` |

Behavior for each surface is on its [runtime page](./juice-runtime-behavior.md#components).

## 1. Layer rule

Juice owns structure. Themes own identity.

A theme decides brand voice, type pair, page/text/accent/surface color, semantic defaults, named surfaces, and chrome paint. It does not redefine `stack`, `row`, `grid`, `gap`, padding, sizing primitives, or responsive layout. Authors consume the type pair through the [Typography Contract](./juice-typography-contract.md).

Role completeness is not identity quality. Required binds on this page prove chrome roles exist; they do not prove headings are readable, surfaces are stepped, or CTAs stay in-family. Ship and promote against the [Theme Quality](./juice-theme-quality.md) bar as well.

## 2. Shipped references

Treat these library themes as equal references. Each lives at `libraries/juice/src/themes/<id>/` as `<id>.scss` + `<id>.yaml` and ships as `@citrusworx/juiceui/styles/themes/<id>`. The retro themes are ten separate entrypoints. There is no `retro.css` bundle.

| id | Character | Identity prefix |
|---|---|---|
| `aquaflux` | light hospitality / wellness | `--aqua-*` |
| `kiwipress` | richest product / publishing reference | `--kw-*` |
| `citrusmint` | mint / citrus marketing | `--cm-*` |
| `tide` | dark product / SaaS, teal/lagoon | `--tide-*` |
| `retro-afterburn` | charcoal, steel blue, safety orange | `--afb-*` |
| `retro-arcade-glow` | violet, magenta, hot pink, bright yellow | `--acg-*` |
| `retro-boardwalk` | coral, sunshine yellow, mint, ocean blue | `--bdw-*` |
| `retro-denim-dial` | denim blue with a warm-orange accent | `--dnd-*` |
| `retro-forest-radio` | midnight navy, forest green, mustard, fog | `--frr-*` |
| `retro-orchard-club` | olive, sage, chartreuse, brick red | `--orc-*` |
| `retro-poolside-pop` | tomato red, orange, cream, bright cyan | `--psp-*` |
| `retro-signal-garden` | signal red, butter yellow, garden green, black | `--sgn-*` |
| `retro-sunset-motel` | ivory, coral, denim blue, dark cocoa | `--ssm-*` |
| `retro-violet-parlor` | deep indigo, violet, apricot, cream | `--vpr-*` |

**Blush** remains `_draft` (`src/themes/_draft/blush/`). It is YAML-only, unpublished, and not a reference for this contract. Package `exports` still block `@citrusworx/juiceui/themes/_draft/*`.

Both published spellings are Frozen for 1.0: `@citrusworx/juiceui/themes/<id>.css` and `@citrusworx/juiceui/styles/themes/<id>`. The wildcard exports `./themes/*.css` and `./styles/themes/*` are Frozen too. A wildcard match does not require the file to exist. `@citrusworx/juiceui/themes/index.css` matches the pattern and is not one of the fourteen theme files. The classification is the [public contract](./juice-public-contract.md#frozen-theme-paths).

App-owned themes can be written in CSS and loaded after core. Workspace-generated themes use the `--jx-*` identity prefix. See [Theme authoring](./juice-theme-authoring.md) for both workflows.

## 3. Required YAML / identity

This section describes the **Draft / Post-v1** workspace generator. The published authoring contract is the theme selector and CSS role bindings below.

Do not invent a second schema. The generator already has one: `ThemeGeneratorConfig` in `libraries/juice/src/tools/theme-generator/index.ts`. `normalizeConfig()` requires `id`, `name`, `typography`, and `palette`. Missing those fields fail generation.

Required shape (same as the authoring “Required config shape”):

```yaml
id: mytheme
name: My Theme
selector: theme="mytheme"   # optional in the generator; defaults to theme="<id>"

typography:
  body:
    family: '"noto-sans"'
    fallback: sans-serif
  heading:
    family: '"citrus-gothic"'
    fallback: sans-serif

palette:
  page:
    background: "#f4f0e8"
  text:
    default: "#211c1b"
    muted: "#6f6660"
    heading: "#211c1b"
  accents:
    primary: "#ff7716"
  surfaces:
    default: "#fffdf8"
    border: "rgba(33, 28, 27, 0.12)"
```

Minimum palette keys the generator reads:

| Group | Required | Optional extras the generator already accepts |
|---|---|---|
| `page` | `background` | `tint`, `deep` |
| `text` | `default`, `muted`, `heading` | `soft`, `inverse` |
| `accents` | `primary` | `primaryStrong`, `secondary`, `secondaryStrong`, `soft`, `tint`, `warm`, `warmSoft`, `warmTint` |
| `surfaces` | `default`, `border` | `muted`, `strong`, `deep`, `borderStrong`, `hero`, `cta`, `panel`, `shadow`, `shadowStrong` |

Optional config sections (not chrome roles): `selector`, `summary`, `philosophy`, `recommended_use_cases`, `authoring_rules`, `typography.variants`, `named_surfaces`, `version`, `example`.

**Named surfaces** are required only when the theme has a branded recipe that Juice primitives (`[hero]`, `[card]`, `[panel]`) should not invent a second layout system for. Aquaflux (`aqua-card` / `aqua-panel` / `aqua-hero`) and Tide (`tide-card` / `tide-panel`) ship them. KiwiPress paints Juice primitives instead. Citrusmint has none.

Library companion YAML (`<id>.yaml` next to `<id>.scss`) records theme identity. Hand-authored library YAML may use token names and extra sections (`warm`, `semantic_elements`). Use the schema above when trying the Draft generator in the workspace. Use the `--juice-*` bind list below when authoring CSS.

## 4. Required `--juice-*` binds

Set every name in this section on `[theme="…"]` for every shipped library theme. Bind from existing identity tokens.

Do not invent a new hue family for chrome. Accordion triggers, tab triggers, `[modal-close]`, `[drawer-close]`, `[toast-close]`, `[banner-close]`, `[popover-close]`, `[combobox-trigger]`, `[menu-button]`, `[switch]`, and `[slider-thumb]` stay surface/text controls, not the CTA button gradient.

Breadcrumb links stay ink, not the CTA button gradient. Wizard step indicators stay surfaces the same way.

Core CSS reads `--juice-*`. Identity aliases (`--aqua-*`, `--kw-*`, `--cm-*`, `--tide-*`, `--jx-*`) are how themes name the same values.

### Accordion core

| Role | Job |
|---|---|
| `--juice-accordion-trigger` | idle trigger fill |
| `--juice-accordion-trigger-hover` | hover fill |
| `--juice-accordion-trigger-open` | expanded trigger fill |
| `--juice-accordion-chevron` | chevron pigment |
| `--juice-accordion-panel-rule` | panel divider |
| `--juice-accordion-focus-ring` | focus outline |

Consumed by `accordion.scss`. Every shipped library theme and generated `--jx-*` themes all bind this set.

### Tabs core

| Role | Job |
|---|---|
| `--juice-tabs-trigger` | idle trigger fill |
| `--juice-tabs-trigger-hover` | hover fill |
| `--juice-tabs-trigger-active` | selected trigger fill |
| `--juice-tabs-text` | idle label |
| `--juice-tabs-text-hover` | hover label |
| `--juice-tabs-text-active` | selected label |
| `--juice-tabs-indicator` | selected underline |
| `--juice-tabs-list-rule` | strip bottom rule |
| `--juice-tabs-focus-ring` | focus outline |

Consumed by `tabs.scss`. Every shipped library theme plus generated `--jx-tabs-*`.

### Modal chrome

Structural dialog paint. Required names:

| Role | Job |
|---|---|
| `--juice-modal-overlay` | dimming scrim on `[modal-overlay]` |
| `--juice-modal-panel` | elevated panel fill |
| `--juice-modal-panel-border` | panel hairline |
| `--juice-modal-panel-shadow` | panel elevation |
| `--juice-modal-close` | close-button fill |
| `--juice-modal-close-color` | close-button ink |
| `--juice-modal-close-hover` | close-button hover fill |
| `--juice-modal-focus-ring` | close-button focus outline |

Consumed by `modal.scss` with light fallbacks. Every shipped library theme and generated `--jx-modal-*` themes all bind this set from existing surface / page / text tokens. Do not invent a new hue family. Close stays a surface control, not the CTA button gradient.

This is **not** the surface `overlay="frost|tint"` utility. `[modal-overlay]` is a dialog scrim. Optional `surfaceTone` on `[modal]` is allowed; do not force it. Closed vs open uses the native `hidden` attribute so static open markup demos stay visible. Openers pair through `aria-controls`. The dialog runtime auto-enhances that markup — see [Modal Runtime](./juice-modal-runtime.md).

Tide must stay a dark scrim and dark panel, not a white glass dialog.

### Drawer chrome

Structural sliding-panel paint. Required names:

| Role | Job |
|---|---|
| `--juice-drawer-overlay` | dimming scrim on `[drawer-overlay]` |
| `--juice-drawer-panel` | edge-docked panel fill |
| `--juice-drawer-panel-border` | panel hairline |
| `--juice-drawer-panel-shadow` | panel elevation |
| `--juice-drawer-close` | close-button fill |
| `--juice-drawer-close-color` | close-button ink |
| `--juice-drawer-close-hover` | close-button hover fill |
| `--juice-drawer-focus-ring` | close-button focus outline |

Consumed by `drawer.scss` with light fallbacks. Every shipped library theme and generated `--jx-drawer-*` themes all bind this set from existing surface / page / text tokens. Do not invent a new hue family. Close stays a surface control, not the CTA button gradient.

This is **not** the surface `overlay="frost|tint"` utility. `[drawer-overlay]` is a drawer scrim. Optional `surfaceTone` on `[drawer]` is allowed; do not force it. Closed vs open uses the native `hidden` attribute so static open markup demos stay visible. Openers pair through `aria-controls`. The dialog runtime auto-enhances that markup — see [Drawer Runtime](./juice-drawer-runtime.md).

Edge and size are separate so they compose: `[drawer]` / `[drawer="right"]` / `[drawer="left"]` dock the panel (bare or unspecified is right). Optional `[drawer-size="sm|lg"]` sets width (default `22rem`, `sm` `16rem`, `lg` `32rem`). Do not put size on the `drawer` attribute — that slot is the edge.

Tide must stay a dark scrim and dark panel, not a white glass drawer.

### Sheet chrome (optional override)

Sheet paint is not a required role family. There is no `REQUIRED_SHEET_ROLES` entry. `[sheet-overlay]` / `[sheet]` / `[sheet-close]` read optional `--juice-sheet-*` names that fall through to the drawer role of the same name:

`--juice-sheet-overlay`, `--juice-sheet-panel`, `--juice-sheet-panel-border`, `--juice-sheet-panel-shadow`, `--juice-sheet-close`, `--juice-sheet-close-color`, `--juice-sheet-close-hover`, and `--juice-sheet-focus-ring`.

Shipped themes already bind the drawer names, so a sheet looks like the drawer panel until an author sets a sheet role. Do not declare `--juice-sheet-*` on `:root` or `[theme]` in core CSS. That would block the drawer fallback. Do not add a sheet hue family, and do not edit a theme to bind sheet.

The drawer shadow points down. Set `--juice-sheet-panel-shadow` to a shadow with a negative Y offset to aim it up. That override does not require a theme edit.

Layout roles (`--juice-sheet-offset`, `--juice-sheet-peek`, `--juice-sheet-half`, `--juice-sheet-full`, `--juice-sheet-max-height`, `--juice-sheet-radius`, `--juice-sheet-handle-width`, `--juice-sheet-handle-height`) stay on `:root` only. They are not restated on `[theme]`.

`[sheet-overlay]` is `z-index: 1000`, the same band as modal and drawer. This is not the surface `overlay="frost|tint"` utility, and not `[drawer]`. Optional `surfaceTone` on `[sheet]` is allowed. The runtime auto-enhances that markup — see [Sheet](./juice-sheet-runtime.md) and the [chrome contract](./juice-sheet.md). Sheet is the thirty-second Emerging auto-enhance runtime and shipped in 0.9.6. npm `@citrusworx/sigjs` **1.1.2** `bind()` names sheet.

### Toast chrome

Structural non-modal feedback paint. Required names:

| Role | Job |
|---|---|
| `--juice-toast-panel` | notification panel fill |
| `--juice-toast-panel-border` | panel hairline |
| `--juice-toast-panel-shadow` | panel elevation |
| `--juice-toast-ink` | body / title text |
| `--juice-toast-close` | close-button fill |
| `--juice-toast-close-color` | close-button ink |
| `--juice-toast-close-hover` | close-button hover fill |
| `--juice-toast-focus-ring` | close-button focus outline |
| `--juice-toast-success` | success accent (left bar) |
| `--juice-toast-success-soft` | success soft panel tint |
| `--juice-toast-error` | error accent |
| `--juice-toast-error-soft` | error soft panel tint |
| `--juice-toast-info` | info accent |
| `--juice-toast-info-soft` | info soft panel tint |
| `--juice-toast-warning` | warning accent |
| `--juice-toast-warning-soft` | warning soft panel tint |

Consumed by `toast.scss` with light fallbacks. Every shipped library theme and generated `--jx-toast-*` themes all bind this set from existing surface / page / text / accent tokens. Do not invent a new hue family. Status remaps identity tokens (accent, warm, page-deep, secondary) — not a second semantic palette. Close stays a surface control, not the CTA button gradient.

This is **not** a dialog overlay and **not** the surface `overlay="frost|tint"` utility. There is no toast scrim.

Optional `surfaceTone` on `[toast]` is allowed; do not force it. The stack (`[toast-region]`) stays in the DOM.

Closed vs open for an individual `[toast]` uses the native `hidden` attribute so static open markup demos stay visible. The toast runtime auto-enhances that markup — see [Toast Runtime](./juice-toast-runtime.md).

Region position: `[toast-region]` / `[toast-region="top-right"]` (default), `"top-left"`, `"bottom-right"`, `"bottom-left"`. Status: bare `[toast]` is neutral; `[toast="success|error|info|warning"]` paints a 4px left accent bar plus the matching soft tint.

Tide must stay a dark panel, not a white glass toast.

### Banner chrome

Structural inline-alert / callout paint. Required names:

| Role | Job |
|---|---|
| `--juice-banner-panel` | callout fill |
| `--juice-banner-panel-border` | callout hairline |
| `--juice-banner-ink` | body text |
| `--juice-banner-close` | close-button fill |
| `--juice-banner-close-color` | close-button ink |
| `--juice-banner-close-hover` | close-button hover fill |
| `--juice-banner-focus-ring` | close-button focus outline |
| `--juice-banner-success` | success accent (left bar) |
| `--juice-banner-success-soft` | success soft panel tint |
| `--juice-banner-error` | error accent |
| `--juice-banner-error-soft` | error soft panel tint |
| `--juice-banner-info` | info accent |
| `--juice-banner-info-soft` | info soft panel tint |
| `--juice-banner-warning` | warning accent |
| `--juice-banner-warning-soft` | warning soft panel tint |

Consumed by `banner.scss` with light fallbacks. Every shipped library theme and generated `--jx-banner-*` themes all bind this set from existing surface / page / text / accent tokens.

Do not invent a new hue family. Status remaps identity tokens (accent, warm, page-deep, secondary) — not a second semantic palette.

Close stays a surface control, not the CTA button gradient. There is no `--juice-banner-panel-shadow`; banner is inline, not an elevated snackbar.

Banner is an **inline alert / callout**. It is **not** a toast stack, **not** a dialog overlay, and **not** the surface `overlay="frost|tint"` utility.

There is no scrim and no `[banner-region]`. Optional `surfaceTone` on `[banner]` is allowed; do not force it.

Closed vs open uses the native `hidden` attribute so static open markup demos stay visible. The banner runtime auto-enhances that markup (`show` / `dismiss`, `[banner-close]`, optional `banner-persist`) — see [Banner Runtime](./juice-banner-runtime.md).

Layout and status stay on separate attributes so `full` does not collide: `[banner]` / `[banner="full"]` (bare is inset; `full` is edge-to-edge). Optional `[banner-tone="info|success|warning|error"]` paints a 4px left accent bar plus the matching soft tint. Bare `[banner]` without `banner-tone` is neutral. Do not put status on the `banner` attribute.

Tide must stay a dark panel, not a white glass banner.

### Popover chrome

Structural anchored-panel paint. Required names:

| Role | Job |
|---|---|
| `--juice-popover-panel` | floating panel fill |
| `--juice-popover-panel-border` | panel hairline |
| `--juice-popover-panel-shadow` | panel elevation |
| `--juice-popover-ink` | header / body text |
| `--juice-popover-close` | close-button fill |
| `--juice-popover-close-color` | close-button ink |
| `--juice-popover-close-hover` | close-button hover fill |
| `--juice-popover-focus-ring` | close-button focus outline |

Consumed by `popover.scss` with light fallbacks. Every shipped library theme and generated `--jx-popover-*` themes all bind this set from existing surface / page / text tokens. Do not invent a new hue family. Close stays a surface control, not the CTA button gradient.

This is **Juice chrome**, not the native HTML Popover API. Never use a bare `popover` attribute for the panel — `popover=""` / `popover="manual"` activates the platform API. Juice names are `[popover-root]` (positioning wrapper), `[popover-panel]` (the surface), optional `[popover-header]` / `[popover-body]`, and `[popover-close]`.

Popover is **not** a modal dialog, **not** a drawer, **not** a toast stack, and **not** the surface `overlay="frost|tint"` utility. There is no scrim.

Optional `surfaceTone` on `[popover-panel]` is allowed; do not force it. Closed vs open uses the native `hidden` attribute on `[popover-root]` so static open markup demos stay visible.

Placement is `[popover-root]` / `[popover-root="bottom"]` (default), `"top"`, `"left"`, `"right"` — CSS stubs transform-origin and a small offset; the runtime positions the root and flips once to the opposite side if the preferred side overflows. The popover runtime auto-enhances that markup — see [Popover Runtime](./juice-popover-runtime.md).

Tide must stay a dark panel, not a white glass popover.

### Tooltip chrome

Structural hover/focus tip paint. Required names:

| Role | Job |
|---|---|
| `--juice-tooltip-panel` | tip fill |
| `--juice-tooltip-panel-border` | tip hairline |
| `--juice-tooltip-panel-shadow` | tip elevation |
| `--juice-tooltip-ink` | tip text |

Consumed by `tooltip.scss` with light fallbacks. Every shipped library theme and generated `--jx-tooltip-*` themes all bind this set from existing surface / page / text tokens. Do not invent a new hue family.

This is **Juice chrome**, not the native HTML `title` attribute. Do not restyle or replace `title`. Juice names are `[tooltip-root]` (positioning wrapper) and `[tooltip-panel]` (the tip surface, `role="tooltip"` in markup). Do not use a bare `[tooltip]` attribute.

Tooltip is a **thin cousin of popover**: hover/focus only, no interactive content, no close button, no focus trap, no status variants. It is **not** a popover, **not** a modal dialog, **not** a drawer, **not** a toast stack, and **not** the surface `overlay="frost|tint"` utility.

There is no scrim. Optional `surfaceTone` on `[tooltip-panel]` is allowed; do not force it.

Closed vs open uses the native `hidden` attribute on `[tooltip-root]` so static open markup demos stay visible. Placement is `[tooltip-root]` / `[tooltip-root="top"]` (default), `"bottom"`, `"left"`, `"right"` — CSS stubs transform-origin and a small offset; the runtime positions the root and flips once to the opposite side if the preferred side overflows.

Core CSS paints `[tooltip-root]` at **z-index 1060** (slightly above popover `1050`, below toast `1100`) so a tip can float over an open panel. The tooltip runtime auto-enhances that markup — see [Tooltip Runtime](./juice-tooltip-runtime.md).

Tide must stay a dark tip, not a white glass tooltip.

### Combobox chrome

Structural input + listbox-popup paint. Required names:

| Role | Job |
|---|---|
| `--juice-combobox-input` | text-field fill |
| `--juice-combobox-input-border` | text-field hairline |
| `--juice-combobox-input-ink` | text-field text |
| `--juice-combobox-list` | popup list fill |
| `--juice-combobox-list-border` | popup list hairline |
| `--juice-combobox-list-shadow` | popup list elevation |
| `--juice-combobox-option` | idle option fill |
| `--juice-combobox-option-hover` | hovered option fill |
| `--juice-combobox-option-selected` | selected / active option fill |
| `--juice-combobox-option-ink` | option text |
| `--juice-combobox-trigger` | optional chevron-button fill |
| `--juice-combobox-trigger-ink` | optional chevron-button ink |
| `--juice-combobox-focus-ring` | input / trigger focus outline |

Consumed by `combobox.scss` with light fallbacks. Every shipped library theme and generated `--jx-combobox-*` themes all bind this set from existing surface / page / text tokens. Do not invent a new hue family. Trigger stays a surface control, not the CTA button gradient.

This is **Juice chrome**, not a native `<select>` restyle. Do not restyle or replace `<select>`.

Juice names are `[combobox]` (composite root), `[combobox-input]` (text field, `role="combobox"` in markup), optional `[combobox-trigger]` (chevron button), `[combobox-list]` (popup, `role="listbox"` in markup), and `[combobox-option]` (row, `role="option"` in markup). Use role in markup; attrs own Juice structure.

Do not style `[role="listbox"]`.

Combobox is an **input + listbox popup**. It is **not** a native select, **not** a popover, **not** a tooltip, **not** a modal dialog, and **not** the surface `overlay="frost|tint"` utility.

Optional `surfaceTone` on `[combobox-list]` is allowed; do not force it. Closed vs open uses the native `hidden` attribute on `[combobox-list]` so static open markup demos stay visible.

Selected / active paint hooks for static demos are `[combobox-option][aria-selected="true"]` and `[combobox-option="active"]`. Core CSS paints `[combobox-list]` at **z-index 1050** (same band as popover, below tooltip `1060` and toast `1100`).

Placement is CSS-only (absolute under the field); there is no Floating UI. The combobox runtime auto-enhances that markup — see [Combobox Runtime](./juice-combobox-runtime.md).

Tide must stay a dark field and dark list, not a white glass combobox.

### Menu chrome

Structural APG menu-button paint. Required names:

| Role | Job |
|---|---|
| `--juice-menu-panel` | menu panel fill |
| `--juice-menu-panel-border` | menu panel hairline |
| `--juice-menu-panel-shadow` | menu panel elevation |
| `--juice-menu-ink` | item / label text |
| `--juice-menu-item` | idle item fill |
| `--juice-menu-item-hover` | hovered item fill |
| `--juice-menu-item-active` | keyboard / visual-focus item fill |
| `--juice-menu-separator` | divider rule |
| `--juice-menu-focus-ring` | opener / item focus outline |
| `--juice-menu-opener` | optional `[menu-button]` fill |
| `--juice-menu-opener-ink` | optional `[menu-button]` ink |

Consumed by `menu.scss` with light fallbacks. Every shipped library theme and generated `--jx-menu-*` themes all bind this set from existing surface / page / text tokens. Do not invent a new hue family. `[menu-button]` stays a surface control, not the CTA button gradient.

This is **Juice chrome** for the APG **Menu Button** pattern (an opener toggles a menu of menuitems). It is **not** a popover, **not** a combobox, **not** a native `<select>` restyle, and **not** a menubar or context menu (those stay later).

Juice names are `[menu-root]` (composite wrapper), optional `[menu-button]` (opener chrome), `[menu]` (the panel), `[menuitem]` (row), optional `[menu-separator]`, and optional `[menu-label]`. Use role in markup; attrs own Juice structure.

Do not style bare `[role="menu"]` or `[role="menuitem"]`.

A boolean `[menu]` attribute is fine: there is no HTML global `menu` attribute, and unlike `popover=""` it has no platform behavior. HTML `<menu>` is a list container; Juice `[menu]` is an attribute selector. Authors should write `<div menu>`, not `<menu>`.

Pairing is wrapped: `[menu-root]` contains the opener and `[menu]`. Closed vs open uses the native `hidden` attribute on `[menu]` (not the root — hiding the root would hide the button).

Placement is `[menu-root]` / `[menu-root="bottom"]` (default), `"top"`, `"left"`, `"right"` — CSS stubs transform-origin and a small offset; there is no Floating UI. Keyboard / visual focus is `[menuitem="active"]` with roving tabindex.

Optional `surfaceTone` on `[menu]` is allowed; do not force it. Core CSS paints `[menu]` at **z-index 1050** (same band as popover / combobox, below tooltip `1060` and toast `1100`).

The menu runtime auto-enhances that markup (`open` / `close` / `toggle` / `select`) — see [Menu Runtime](./juice-menu-runtime.md).

Tide must stay a dark panel, not a white glass menu.

### Switch chrome

Structural APG switch (toggle) paint. Required names:

| Role | Job |
|---|---|
| `--juice-switch-track` | idle track fill |
| `--juice-switch-track-checked` | on / checked track fill |
| `--juice-switch-thumb` | idle thumb fill |
| `--juice-switch-thumb-checked` | on / checked thumb fill |
| `--juice-switch-focus-ring` | control focus outline |

Consumed by `switch.scss` with light fallbacks. Every shipped library theme and generated `--jx-switch-*` themes all bind this set from existing surface / page / text / accent tokens. Do not invent a new hue family. `[switch]` stays a surface track, not the CTA button gradient.

This is **Juice chrome** for the APG **Switch** pattern (a toggle with `role="switch"` and `aria-checked`). It is **not** a tri-state form checkbox, **not** a native `<input type="checkbox">` restyle as the only story, and **not** a menu `menuitemcheckbox`.

Juice name is `[switch]` (boolean attr) on the control root. Primary host is `<button type="button" switch>`.

A checkbox-backed host (`<input type="checkbox" switch>`) is allowed; `:checked` paints that path. Use role in markup; attrs own Juice structure.

Do not style bare `[role="switch"]`.

A boolean `[switch]` attribute is fine: there is no HTML global `switch` attribute. WebKit's checkbox `switch` attr is an opt-in on `<input type="checkbox">`, not a global; Juice `[switch]` on that host restyles with Juice chrome (`appearance: none`).

Track and thumb are CSS pseudo-elements on `[switch]` (the host is the track; `::after` is the thumb). There are no `[switch-track]` / `[switch-thumb]` children.

This slice does not size the control: no `switch-size`, and `scale="sm|lg"` does not change track/thumb geometry (`scale` is ordinary button padding; `*-size` is a layout attr). Visible labels live beside the control (`<label>`, `aria-label`, or `aria-labelledby`).

Checked paint for static demos is `aria-checked="true"` so chrome and runtime share one story. There is no `switch="on"`.

Core CSS treats this as an **inline** control — no floating overlay z-index band. Thumb slide honors `prefers-reduced-motion`.

The runtime auto-enhances button and checkbox `[switch]` hosts (`createSwitch` / `toggle` / `setChecked`). v1 is binary: `aria-checked="mixed"` coerces to `"false"`. Authors must supply the accessible name.

See [Switch Runtime](./juice-switch-runtime.md).

Tide must stay a dark track, not a white pill.

### Slider chrome

Structural APG slider paint. Horizontal only. Required names:

| Role | Job |
|---|---|
| `--juice-slider-track` | groove fill on the host |
| `--juice-slider-track-border` | groove hairline |
| `--juice-slider-fill` | completed portion (`[slider-fill]`) |
| `--juice-slider-thumb` | thumb fill |
| `--juice-slider-thumb-border` | thumb hairline |
| `--juice-slider-thumb-shadow` | thumb shadow |
| `--juice-slider-focus-ring` | host / thumb focus outline |

Consumed by `slider.scss` with light fallbacks. Every shipped library theme and generated `--jx-slider-*` themes all bind this set from existing surface / page / text / accent tokens. Do not invent a new hue family. `[slider-thumb]` stays a surface control, not the CTA button gradient.

This is **Juice chrome** for the APG **Slider** pattern (a horizontal slider with `aria-valuenow` / `aria-valuemin` / `aria-valuemax`). It is **not** a native `<input type="range">` restyle as the only story, **not** a progress meter, and **not** a scrollbar.

Juice names are `[slider]` (track host), `[slider-fill]` (completed portion), and `[slider-thumb]` (thumb child). Use role in markup; attrs own Juice structure.

Do not style bare `[role="slider"]`.

A boolean `[slider]` attribute is fine: there is no HTML global `slider` attribute. `slider="horizontal"` is the same story. `slider="vertical"` is later and is not painted. There is no `[slider-track]` child — the host is the track. There is no `slider-size`, and `scale` does not change track or thumb geometry.

Integer `aria-valuenow` from 0 through 100 paints the fill and thumb when min/max are omitted or are `0` / `100`, on the host or on `[slider-thumb]` (the thumb wins). Other ranges set the structural paint hook `--juice-slider-ratio` (unitless 0–1) on `[slider]`.

That hook is not a theme role and not an author attribute named `slider-value`. Core CSS treats this as an **inline** control — no floating overlay z-index band.

The thumb uses z-index 1 so it stays above the fill. Fill and thumb motion honor `prefers-reduced-motion`.

The runtime auto-enhances `[slider]` hosts that own a `[slider-thumb]` (`createSlider` / `setValue` / `increment` / `decrement`). Focus is the thumb (`role="slider"`). v1 is horizontal only: no vertical, no multi-thumb, no native `<input type="range">` restyle, and no Escape.

Authors must supply the accessible name. `--juice-slider-ratio` stays in sync.

See [Slider Runtime](./juice-slider-runtime.md).

Tide must stay a dark track, not a white groove. The thumb stays light (`--tide-heading`), not the page color.

### Checkbox chrome

Structural APG checkbox paint. Binary only. Required names:

| Role | Job |
|---|---|
| `--juice-checkbox-control` | unchecked box fill |
| `--juice-checkbox-control-checked` | checked box fill |
| `--juice-checkbox-border` | unchecked box hairline |
| `--juice-checkbox-border-checked` | checked box hairline |
| `--juice-checkbox-mark` | checkmark |
| `--juice-checkbox-focus-ring` | control focus outline |

Consumed by `checkbox.scss` with light fallbacks. Every shipped library theme and generated `--jx-checkbox-*` themes all bind this set from existing surface / page / text / accent tokens. Do not invent a new hue family. `[checkbox]` stays a surface box, not the CTA button gradient. There is no ink role: the label sits beside the control and is author-owned.

This is **Juice chrome** for the APG **Checkbox** pattern (a binary check with `aria-checked`). It is **not** `[switch]`, **not** a native `<input type="checkbox">` restyle as the only story, and **not** a menu `menuitemcheckbox`.

Juice name is `[checkbox]` (boolean attr) on the control root. Primary host is `<button type="button" checkbox>`.

A native host (`<input type="checkbox" checkbox>`) is allowed; `:checked` paints that path. Use role in markup; attrs own Juice structure.

Do not style bare `[role="checkbox"]`.

A boolean `[checkbox]` attribute is fine: there is no HTML global `checkbox` attribute.

The box is the host. The checkmark is `::after`. There is no `[checkbox-box]` child. This slice does not size the control: no `checkbox-size`, and `scale` does not change box geometry. Visible labels live beside the control (`<label>`, `aria-label`, or `aria-labelledby`).

Checked paint for static demos is `aria-checked="true"` so chrome and runtime share one story. v1 does not paint `aria-checked="mixed"`. Core CSS treats this as an **inline** control — no floating overlay z-index band.

Check motion honors `prefers-reduced-motion`. The runtime auto-enhances button and native `[checkbox]` hosts (`createCheckbox` / `toggle` / `setChecked`). v1 is binary: `aria-checked="mixed"` coerces to `"false"`.

Authors must supply the accessible name. See [Checkbox Runtime](./juice-checkbox-runtime.md).

Tide must stay a dark box (`--tide-surface-strong`), not a white square. The checkmark stays `--tide-heading`, not the page color.

### Radio chrome

Structural APG radio paint. Required names:

| Role | Job |
|---|---|
| `--juice-radio-control` | unchecked disc fill |
| `--juice-radio-control-checked` | checked disc fill |
| `--juice-radio-border` | unchecked disc hairline |
| `--juice-radio-border-checked` | checked disc hairline |
| `--juice-radio-mark` | inner dot |
| `--juice-radio-focus-ring` | control focus outline |

Consumed by `radio.scss` with light fallbacks. Every shipped library theme and generated `--jx-radio-*` themes all bind this set from existing surface / page / text / accent tokens. Do not invent a new hue family. `[radio]` stays a surface disc, not the CTA button gradient. There is no ink role: the label sits beside the option and is author-owned.

`[radiogroup]` is the group root and is **layout only**. There is no `--juice-radiogroup-*` family. Authors stack options with `stack` / `row` / `gap`. Core CSS resets native fieldset chrome (`margin`, `padding`, `border`) and does not set a gap.

This is **Juice chrome** for the APG **Radio** pattern (an option in a radiogroup, checked with `aria-checked`). It is **not** `[switch]`, **not** `[checkbox]`, and **not** a native `<input type="radio">` restyle as the only story.

Juice names are `[radiogroup]` (group root) and `[radio]` (one option). Primary host is `<button type="button" radio>`.

A native host (`<input type="radio" radio>`) is allowed; `:checked` paints that path. Use role in markup; attrs own Juice structure.

Do not style bare `[role="radio"]` or `[role="radiogroup"]`.

A boolean `[radio]` attribute is fine: there is no HTML global `radio` attribute. Group name and exclusive selection belong to the radio runtime.

The disc is the host. The dot is `::after`. There is no `[radio-dot]` child. This slice does not size the control: no `radio-size`, and `scale` does not change disc geometry. Visible labels live beside the control (`<label>`, `aria-label`, or `aria-labelledby`).

Checked paint for static demos is `aria-checked="true"` so chrome and runtime share one story. Core CSS treats this as an **inline** control — no floating overlay z-index band.

Dot motion honors `prefers-reduced-motion`. The runtime auto-enhances `[radio]` options inside `[radiogroup]` (`createRadio` / `select` / `getChecked`, roving tabindex, arrows plus Space/Enter/click).

Orphans outside a group are ignored. Authors must supply the accessible name.

See [Radio Runtime](./juice-radio-runtime.md).

Tide must stay a dark disc (`--tide-surface-strong`), not a white ring. The dot stays `--tide-accent`, not the page color.

### Breadcrumb chrome

Structural APG-inspired breadcrumb paint. Required names:

| Role | Job |
|---|---|
| `--juice-breadcrumb-ink` | ancestor crumb text |
| `--juice-breadcrumb-ink-current` | current page (`aria-current="page"`) |
| `--juice-breadcrumb-ink-hover` | ancestor hover text |
| `--juice-breadcrumb-separator` | decorative separator |
| `--juice-breadcrumb-focus-ring` | link focus outline |
| `--juice-breadcrumb-surface` | trail background |

Consumed by `breadcrumb.scss` with light fallbacks. Every shipped library theme and generated `--jx-breadcrumb-*` themes all bind this set from existing text / heading / accent / border tokens. Do not invent a new hue family. Crumb links stay ink, not the CTA button gradient.

`surface` is the trail background. Shipped themes bind `transparent` so the trail stays inline. Point that role at an existing surface token when crumbs sit on a bar.

This is **Juice chrome** for an APG-inspired **Breadcrumb** trail. It is **not** the site `[nav]` / navigation runtime, **not** `nav[type="breadcrumb"]` (that older layout pattern stays in `nav.scss`), **not** tabs, **not** the wizard step tracker, and **not** pagination.

Juice names are `[breadcrumb]` (root: `<nav breadcrumb>` or `<ol breadcrumb>`), `[breadcrumb-item]` (one crumb), optional `[breadcrumb-link]` (anchors inside the trail are enough), and optional `[breadcrumb-separator]`. The separator is `::after` on every item except the last: a decorative chevron with empty content so it is not announced.

An explicit `[breadcrumb-separator]` suppresses that chevron; authors should aria-hide a custom glyph. This slice does not invent ARIA.

A boolean `[breadcrumb]` attribute is fine: there is no HTML global `breadcrumb` attribute. Do not style bare `[aria-current="page"]` outside the trail. Current-page paint is `aria-current="page"` on the last item or its link. The runtime keeps a single `aria-current="page"` inside the trail.

Core CSS treats this as **inline** nav chrome — no floating overlay z-index band. Color transitions honor `prefers-reduced-motion`.

The runtime auto-enhances `[breadcrumb]` (`createBreadcrumb` / `sync` / `setCurrent`). An unlabeled navigation landmark is named `Breadcrumb`.

Lists stay lists. It does not remove `href`, trap focus, steal Escape, or listen to history.

No Sig Breadcrumb factory. See [Breadcrumb Runtime](./juice-breadcrumb-runtime.md).

Tide keeps a dark inline trail: ink is `--tide-text-muted`, current is `--tide-heading`, and surface stays `transparent` (not a light bar, not the page color).

### Progress chrome

Structural APG-inspired progressbar paint. Determinate and indeterminate. Required names:

| Role | Job |
|---|---|
| `--juice-progress-track` | groove fill on the host |
| `--juice-progress-track-border` | groove hairline |
| `--juice-progress-fill` | completed portion (`[progress-fill]`) |
| `--juice-progress-ink` | optional value label |
| `--juice-progress-focus-ring` | host focus outline when something is focused |

Consumed by `progress.scss` with light fallbacks. Every shipped library theme and generated `--jx-progress-*` themes all bind this set from existing surface / page / text / accent tokens. Do not invent a new hue family. The fill is an accent (Citrusmint uses heading, same as slider fill), not the CTA button gradient. Ink is text, not the accent.

This is **Juice chrome** for an APG-inspired **Progressbar**. It is **not** a slider (no thumb, not interactive), **not** a spinner-only loader, and **not** a native `<progress>` restyle as the only story.

Juice names are `[progress]` (track host), `[progress-fill]` (filled portion), and optional `[progress-label]`. There is no `[progress-bar]` and no `[progress-track]` — the host is the track.

Use role in markup; attrs own Juice structure. Do not style bare `[role="progressbar"]`.

A boolean `[progress]` attribute is fine: there is no HTML global `progress` attribute. `[progress]` is an attribute selector, not the type selector `progress` (same distinction menu draws for `<menu>`).

Authors write `<div progress>`, not `<progress>`. Do not restyle the HTML `<progress>` element alone.

`<progress progress>` matches the attribute, but the UA does not show a `[progress-fill]` child, so the Juice fill does not paint on the native element. Native `value` / `max` are not the paint hook.

Determinate is the boolean attribute. Integer `aria-valuenow` from 0 through 100 on the host paints the fill when min/max are omitted or are `0` / `100`. Other ranges set the structural paint hook `--juice-progress-ratio` (unitless 0–1) on `[progress]`. That hook is not a theme role and not an author attribute named `progress-value`. Missing `aria-valuenow` is an empty determinate bar (ratio 0), not indeterminate.

Indeterminate is `progress="indeterminate"` only. That flag wins over a stale `aria-valuenow` for paint.

CSS slides `[progress-fill]`. The host clips that motion.

`prefers-reduced-motion` stops the animation and leaves a static partial fill. The host is usually not focusable; `focus-ring` paints only on `:focus-visible`.

Core CSS treats this as **inline** status chrome — no floating overlay z-index band. The progress runtime auto-enhances that markup (`setValue` / `getValue` / `setIndeterminate`): `role="progressbar"`, `aria-valuemin` / `aria-valuemax` / `aria-valuenow`, and `--juice-progress-ratio`.

APG omits `aria-valuenow` while `progress="indeterminate"`. The runtime does not invent `aria-valuetext`.

No Sig Progress factory. See [Progress Runtime](./juice-progress-runtime.md).

Tide must stay a dark track (`--tide-surface-muted`), not a white groove. The fill stays `--tide-accent`, not the page color. Ink stays `--tide-text`.

### Pagination chrome

Structural APG-inspired pagination paint. Required names:

| Role | Job |
|---|---|
| `--juice-pagination-surface` | idle page-control fill |
| `--juice-pagination-surface-hover` | hover fill |
| `--juice-pagination-surface-current` | current page fill (`aria-current="page"`) |
| `--juice-pagination-ink` | idle control text |
| `--juice-pagination-ink-hover` | hover text |
| `--juice-pagination-ink-current` | text on the current page |
| `--juice-pagination-ink-disabled` | disabled prev/next text |
| `--juice-pagination-border` | control hairline |
| `--juice-pagination-focus-ring` | control focus outline |
| `--juice-pagination-ellipsis` | gap marker |

Consumed by `pagination.scss` with light fallbacks. Every shipped library theme and generated `--jx-pagination-*` themes all bind this set from existing surface / page / text / accent tokens.

Do not invent a new hue family. Idle controls are surfaces, not the CTA button gradient.

The current page is an accent fill (Citrusmint uses heading, same as slider fill). Ink on that fill is page text (Tide uses heading; generated themes use inverse text).

Disabled ink is muted text.

This is **Juice chrome** for an APG-inspired **Pagination** control. It is **not** the site `[nav]` / navigation runtime, **not** `nav[type="pagination"]` (that older layout pattern stays in `nav.scss`), **not** a breadcrumb trail, **not** tabs, and **not** the wizard step tracker.

Juice names are `[pagination]` (root: `<nav pagination>` or `<ol pagination>`), `[pagination-item]` (one cell, layout only), optional `[pagination-link]` (anchors and buttons inside the control are enough), `[pagination-prev]`, `[pagination-next]`, optional `[pagination-ellipsis]`, and optional `[pagination-status]`. The trail background stays transparent.

`surface` is the page control, not a bar. Use `aria-current` in markup; attrs own Juice structure.

Do not style bare `[aria-current="page"]`.

A boolean `[pagination]` attribute is fine: there is no HTML global `pagination` attribute. Current-page paint is `aria-current="page"` on the control or its item. Disabled prev/next paint is `aria-disabled="true"`, native `disabled`, or `[disabled]`.

Core CSS treats this as **inline** nav chrome — no floating overlay z-index band. Color transitions honor `prefers-reduced-motion`.

The pagination runtime auto-enhances that markup (`sync` / `setCurrent`): an unlabeled navigation landmark is named `Pagination`, `<nav>` does not get a redundant role, `<ol pagination>` stays a list, one `aria-current="page"` is kept (author current wins; otherwise the first page control), and prev/next disable at ends when that is inferable. Author-owned disabled is kept.

Arrow / Home / End move focus among enabled controls. Enter and Space stay with the browser.

It does not remove `href`, trap focus, or steal Escape. No Sig Pagination factory.

Pagination is the nineteenth Emerging auto-enhance runtime. See [Pagination Runtime](./juice-pagination-runtime.md).

Tide must stay dark chips (`--tide-surface-strong`), not a light bar and not `--tide-page`. Current fill stays `--tide-accent`. Ink on that fill stays `--tide-heading`, not the page color.

### Disclosure chrome

Structural APG Disclosure paint. One trigger, one panel. Required names:

| Role | Job |
|---|---|
| `--juice-disclosure-surface` | panel fill |
| `--juice-disclosure-border` | root and panel hairline |
| `--juice-disclosure-trigger` | idle trigger fill |
| `--juice-disclosure-trigger-hover` | hover fill |
| `--juice-disclosure-trigger-open` | expanded trigger fill (`aria-expanded="true"`) |
| `--juice-disclosure-ink` | trigger and panel text |
| `--juice-disclosure-chevron` | expanded-affordance chevron |
| `--juice-disclosure-focus-ring` | trigger focus outline |

Consumed by `disclosure.scss` with light fallbacks. Every shipped library theme and generated `--jx-disclosure-*` themes all bind this set from existing surface / border / text / accent tokens.

Do not invent a new hue family. The trigger is a surface, not the CTA button gradient.

Citrusmint has no accent token: heading stands in for the chevron and focus ring. The panel surface is an existing surface token, not the page color.

This is **Juice chrome** for the APG **Disclosure** pattern. It is **not** an accordion.

Accordion is a multi-item root (`[accordion]` / `[accordion-item]`, multi-open). Disclosure is a standalone one-trigger / one-panel expand-collapse.

Juice names are `[disclosure]` (root), `[disclosure-trigger]` (the button), and `[disclosure-panel]` (the controlled region). Pair the panel with `aria-controls` on the trigger, or place it as the next sibling of the trigger.

Both paint. Expanded paint is `aria-expanded="true"` on the trigger.

The chevron is `::after` on the trigger and rotates when expanded — the same affordance accordion uses, scoped to disclosure so accordion chrome stays untouched. Closed panels use the native `hidden` attribute.

The disclosure runtime toggles that attribute together with `aria-expanded` and `aria-hidden`. It never writes layout `content=`.

A boolean `[disclosure]` attribute is fine: there is no HTML global `disclosure` attribute. Do not style bare `[aria-expanded]`, `<details>`, or `<summary>`. Do not style `[accordion]`.

Core CSS treats this as **inline** chrome — no floating overlay z-index band. Chevron motion honors `prefers-reduced-motion`.

The disclosure runtime auto-enhances that markup (`sync` / `expand` / `collapse` / `toggle`): one trigger toggles one panel, orphans outside `[disclosure]` are ignored, and Escape collapses the focused or last-opened disclosure and yields to an open modal, drawer, sheet, or popover. There is no exclusive group, no arrow roving, and no layout `content=`.

No Sig Disclosure factory. Disclosure is the twentieth Emerging auto-enhance runtime and shipped in 0.9.2.

See [Disclosure Runtime](./juice-disclosure-runtime.md).

Tide must stay a dark panel (`--tide-surface`) and a dark trigger (`--tide-surface-strong`), not `--tide-page` and not a light card.

### Spinner chrome

Structural indeterminate busy indicator. Not a valued bar. Required names:

| Role | Job |
|---|---|
| `--juice-spinner-track` | inactive ring stroke on the host (`::before`) |
| `--juice-spinner-indicator` | leading arc (`border-top-color`); CSS spins it |
| `--juice-spinner-ink` | optional `[spinner-label]` text |
| `--juice-spinner-focus-ring` | host focus outline when something is focused |

Consumed by `spinner.scss` with light fallbacks. Every shipped library theme and generated `--jx-spinner-*` themes all bind this set from existing border / text / accent tokens.

Do not invent a new hue family. The track is the border token, not a new hue and not the CTA button gradient.

The indicator is an accent (Citrusmint uses heading, same as progress fill). Ink is text, not the accent.

The host stays transparent so the surface shows through the ring.

This is **Juice chrome** for a standalone **spinner**. It is **not** a progress bar.

Progress is `[progress]` / `[progress-fill]` (determinate or `progress="indeterminate"`). Spinner is a ring with no value.

Juice names are `[spinner]` (host) and optional `[spinner-label]`. There is no `[spinner-track]` and no `[spinner-indicator]` — the host `::before` is the ring.

Use role in markup; attrs own Juice structure. Do not style bare `[role="status"]` or `[aria-busy]`.

A boolean `[spinner]` attribute is fine: there is no HTML global `spinner` attribute, and there is no `<spinner>` element.

CSS owns the spin (`juice-spinner-spin` on the ring). `prefers-reduced-motion` stops that animation and leaves the indicator (the leading arc stays).

The host is usually not focusable; `focus-ring` paints only on `:focus-visible`. Core CSS treats this as **inline** status chrome — no floating overlay z-index band.

The spinner runtime auto-enhances that markup (`sync` / `show` / `hide` / `isShown`): a shown host is `role="status"` and `aria-busy="true"`, and `hide` sets native `hidden` and clears both so a hidden spinner does not announce as busy. A visible `[spinner-label]` is author text.

The runtime does not invent `aria-label` when there is no visible label. No value, no keyboard, no Escape, and no focus trap.

No Sig Spinner factory. Spinner is the twenty-first Emerging auto-enhance runtime and shipped in 0.9.2.

See [Spinner Runtime](./juice-spinner-runtime.md).

Tide must stay a dark ring (`--tide-border`), not a white disc and not `--tide-page`. The indicator stays `--tide-accent`. Ink stays `--tide-text`.

### Select chrome

Structural paint for a native dropdown. Not a custom listbox. Required names:

| Role | Job |
|---|---|
| `--juice-select-surface` | closed control fill |
| `--juice-select-border` | control hairline |
| `--juice-select-ink` | value text and optional `[select-label]` |
| `--juice-select-chevron` | dropdown affordance (background image on the host) |
| `--juice-select-focus-ring` | host focus outline |

Consumed by `select.scss` with light fallbacks. Every shipped library theme and generated `--jx-select-*` themes all bind this set from existing surface / border / text / accent tokens.

Do not invent a new hue family. The field is a surface, not the CTA button gradient.

Surface and border match that theme's combobox input field (Aquaflux and the retro themes use surface-strong and border-strong; KiwiPress and Citrusmint use surface and border; Tide uses surface-strong and border). The chevron is an accent (Citrusmint uses heading, same as disclosure chevron).

Ink is text, not the accent. Focus ring is the same accent (Citrusmint uses heading).

This is **Juice chrome** for a styled native **`<select>`**. It is **not** a combobox.

Combobox is `[combobox]` / `[combobox-input]` / `[combobox-list]` (an input plus a listbox popup). Select is the platform control.

Juice names are `[select]` on the element (`<select select>`) and optional `[select-label]`. There is no `[select-list]` and no `[select-option]` — the open list is the native popup.

Use the attribute in markup; do not restyle a bare `select`. Do not style `[combobox]`.

A boolean `[select]` attribute is fine: there is no HTML global `select` attribute. The element is still `<select>`.

The chevron is a `background-image` on the host, not `::after` and not a child. Pseudo-elements do not reliably paint on `<select>`, and a covering element would take the click that opens the native popup.

Theme overrides set `background-color`, not the `background` shorthand, so that image stays. `[multiple]` and `size` other than `1` drop the chevron and keep the native list.

`appearance: none` removes only the UA arrow on the closed dropdown. Core CSS treats this as **inline** field chrome — no floating overlay z-index band.

The select runtime auto-enhances that markup (`sync`): a visible associated label, wrapping label, or `[select-label]` names the control when the author has not set `aria-label` or `aria-labelledby`. A separate label is referenced with `aria-labelledby`.

A wrapping label is copied into `aria-label` as its visible text excluding the select, so the selected option is not part of the name. Hidden or empty labels are skipped.

No name is invented when nothing visible is there. Change events and the keyboard stay native.

There is no listbox, no Escape handler, no focus trap, and no Sig Select factory. `[multiple]` and `size` listboxes stay native selects.

Combobox stays a different component. Select is the twenty-second Emerging auto-enhance runtime and shipped in 0.9.2.

See [Select Runtime](./juice-select-runtime.md).

Tide must stay a dark field (`--tide-surface-strong`), not `--tide-page`. The chevron stays `--tide-accent`. Ink stays `--tide-text`.

### Input chrome

Structural paint for a native text field. Not a custom control. Required names:

| Role | Job |
|---|---|
| `--juice-input-surface` | field fill |
| `--juice-input-border` | field hairline |
| `--juice-input-ink` | value text and optional `[input-label]` |
| `--juice-input-placeholder` | placeholder text |
| `--juice-input-focus-ring` | host focus outline |

Consumed by `input.scss` with light fallbacks. Every shipped library theme and generated `--jx-input-*` themes all bind this set from existing surface / border / text / accent tokens.

Do not invent a new hue family. The field is a surface, not the CTA button gradient.

Surface and border match that theme's combobox input field (Aquaflux and the retro themes use surface-strong and border-strong; KiwiPress and Citrusmint use surface and border; Tide uses surface-strong and border). Placeholder follows the ink that theme already uses for `input::placeholder` (KiwiPress, Afterburn, Arcade Glow, and Boardwalk use soft text; the others use muted text).

Ink is text, not the accent. Focus ring is accent (Citrusmint uses heading).

This is **Juice chrome** for a styled native **`<input>`**. It is **not** a combobox and **not** a select. Combobox is `[combobox]` / `[combobox-input]` / `[combobox-list]`. Select is `<select select>`. Juice names are `[input]` on the element (`<input input>`) and optional `[input-label]`. Use the attribute in markup; do not restyle a bare `input`. Do not style `[combobox-input]`. Do not style `<select select>`.

Text-like controls only: a missing `type`, an empty `type`, and `text`, `email`, `password`, `search`, `tel`, `url`, and `number`. Checkbox, radio, range, file, date, time, datetime-local, month, week, color, hidden, button, submit, reset, and image stay unstyled.

A boolean `[input]` attribute is fine: there is no HTML global `input` attribute. The element is still `<input>`.

`:where()` holds the 1px border fallback so KiwiPress can keep its 2px control border. Theme overrides set `background-color` and `border-color`, not the `background` or `border` shorthands.

`appearance: none` clears the platform search decoration and number spinner so the surface stays visible. The value and the keyboard stay native.

Core CSS treats this as **inline** field chrome — no floating overlay z-index band. Invalid, helper, and error chrome are out of this slice.

The legacy form layout in `libraries/juice/src/components/form/form.scss` stays as it is. The input runtime auto-enhances that markup (`sync`): a visible associated label, wrapping label, or `[input-label]` names the control when the author has not set `aria-label` or `aria-labelledby`.

A separate label is referenced with `aria-labelledby`. A wrapping label is copied into `aria-label` as its visible text excluding the input's own value.

Hidden or empty labels are skipped. No name is invented when nothing visible is there.

Typing, change, and the keyboard stay native. There is no mask, no validation engine, no floating label, no Escape handler, no focus trap, and no Sig Input factory.

Combobox and select stay different components. Textarea and the `[field]` wrapper are not this runtime.

Input is the twenty-third Emerging auto-enhance runtime and shipped in 0.9.2. See [Input Runtime](./juice-input-runtime.md).

Tide must stay a dark field (`--tide-surface-strong`), not `--tide-page`. Placeholder stays `--tide-text-muted`. Ink stays `--tide-text`.

### Textarea chrome

Structural paint for a native multiline field. Not a custom control. Required names:

| Role | Job |
|---|---|
| `--juice-textarea-surface` | field fill |
| `--juice-textarea-border` | field hairline |
| `--juice-textarea-ink` | value text and optional `[textarea-label]` |
| `--juice-textarea-placeholder` | placeholder text |
| `--juice-textarea-focus-ring` | host focus outline |

Consumed by `textarea.scss` with light fallbacks. Every shipped library theme and generated `--jx-textarea-*` themes all bind this set from existing surface / border / text / accent tokens.

Do not invent a new hue family. The field is a surface, not the CTA button gradient.

Surface and border match that theme's combobox input field (Aquaflux and the retro themes use surface-strong and border-strong; KiwiPress and Citrusmint use surface and border; Tide uses surface-strong and border). Placeholder follows the ink that theme already uses for `textarea::placeholder` (KiwiPress, Afterburn, Arcade Glow, and Boardwalk use soft text; the others use muted text).

Ink is text, not the accent. Focus ring is accent (Citrusmint uses heading).

This is **Juice chrome** for a styled native **`<textarea>`**. It is **not** an input, **not** a select, and **not** a combobox.

Input is `<input input>`. Select is `<select select>`.

Combobox is `[combobox]` / `[combobox-input]` / `[combobox-list]`. Juice names are `[textarea]` on the element (`<textarea textarea>`) and optional `[textarea-label]`.

Use the attribute in markup; do not restyle a bare `textarea`. Do not style `[combobox-input]`.

Do not style `<input input>`. Do not style `<select select>`.

A boolean `[textarea]` attribute is fine: there is no HTML global `textarea` attribute. The element is still `<textarea>`.

`:where()` holds the 1px border fallback so KiwiPress can keep its 2px control border. Theme overrides set `background-color` and `border-color`, not the `background` or `border` shorthands.

`appearance: none` clears leftover platform field chrome so the surface stays visible. `resize: vertical` keeps the native grip.

There is no auto-grow. The value and the keyboard stay native.

Core CSS treats this as **inline** field chrome — no floating overlay z-index band. Invalid, helper, and error chrome are out of this slice.

The legacy form layout in `libraries/juice/src/components/form/form.scss` stays as it is. The textarea runtime auto-enhances that markup (`sync`): a visible associated label, wrapping label, or `[textarea-label]` names the control when the author has not set `aria-label` or `aria-labelledby`.

A separate label is referenced with `aria-labelledby`. A wrapping label is copied into `aria-label` as its visible text excluding the textarea's own value.

Hidden or empty labels are skipped. No name is invented when nothing visible is there.

Typing, change, and the keyboard stay native. There is no auto-grow, no character count, no validation engine, no floating label, no Escape handler, no focus trap, and no Sig Textarea factory.

Input, select, and combobox stay different components. The `[field]` wrapper is not this runtime.

Textarea is the twenty-fourth Emerging auto-enhance runtime and shipped in 0.9.2. See [Textarea Runtime](./juice-textarea-runtime.md).

Tide must stay a dark field (`--tide-surface-strong`), not `--tide-page`. Placeholder stays `--tide-text-muted`. Ink stays `--tide-text`.

### Field chrome

Structural paint for a wrapper around a control. Not a validation engine and not a control restyle. Required names:

| Role | Job |
|---|---|
| `--juice-field-surface` | wrapper fill |
| `--juice-field-gap` | stack gap between the label, control, help, and error |
| `--juice-field-label-ink` | optional `[field-label]` |
| `--juice-field-help-ink` | optional `[field-help]` |
| `--juice-field-error-ink` | optional `[field-error]` |
| `--juice-field-invalid-border` | `[field][invalid]` wrapper border |

Consumed by `field.scss` with light fallbacks. Every shipped library theme and generated `--jx-field-*` themes all bind this set from existing surface / text / banner-error tokens.

Do not invent a new hue family. The wrapper is a surface, not the CTA button gradient.

Surface matches that theme's field surface (Aquaflux, Tide, and the retro themes use surface-strong; KiwiPress and Citrusmint use surface). Label ink is text.

Help ink follows the muted or soft text that theme already uses (KiwiPress, Afterburn, Arcade Glow, and Boardwalk use soft text; the others use muted text). Error ink and the invalid border reuse that theme's banner error, not the accent.

Citrusmint does not use heading for either. Gap is `0.5rem`, except KiwiPress, which uses `0.35rem`.

This is **Juice chrome** for a wrapper around a control. It is **not** an input, **not** a textarea, **not** a select, and **not** a combobox.

Input is `<input input>`. Textarea is `<textarea textarea>`.

Select is `<select select>`. Combobox is `[combobox]` / `[combobox-input]` / `[combobox-list]`.

Juice names are `[field]` on the wrapper, optional `[field-label]`, `[field-help]`, and `[field-error]`, and `[invalid]` on the wrapper. `[field-label]` is chrome only.

Name the control with an associated `<label for>`, a wrapping `<label>`, or the control's own label part (`[input-label]`, `[textarea-label]`, `[select-label]`).

A boolean `[field]` attribute is fine: there is no HTML global `field` attribute. Any value, including `field="group"`, is still a field.

`:where()` holds the 1px invalid border so KiwiPress can keep a 2px width. Theme overrides set `background-color`, `border-color`, and `gap`, not the `background` or `border` shorthands, and they do not set `flex-direction`.

`[invalid]` paints the wrapper border. It does not restyle the nested control.

The legacy form layout in `libraries/juice/src/components/form/form.scss` stays as it is. Core CSS treats this as **inline** wrapper chrome — no floating overlay z-index band.

The field runtime auto-enhances that markup (`sync` / `destroy`): visible `[field-help]` and `[field-error]` describe the first input, textarea, or select when the author has not set `aria-describedby`. `[invalid]` sets `aria-invalid="true"` when the author has not set `aria-invalid`.

Hidden or empty parts are skipped. Author values are kept.

There is no validation engine, no floating label, no Escape handler, no focus trap, and no Sig Field factory. `[field-label]` does not name the control.

Field is the twenty-fifth Emerging auto-enhance runtime and shipped in 0.9.2. See [Field Runtime](./juice-field-runtime.md).

Tide must stay a dark wrapper (`--tide-surface-strong`), not `--tide-page`. Label ink stays `--tide-text`. Help ink stays `--tide-text-muted`. Error ink and the invalid border stay `--tide-banner-error`.

### Wizard chrome

Structural multi-step onboarding paint. Required names:

| Role | Job |
|---|---|
| `--juice-wizard-shell` | page fill on `[wizard-shell]` |
| `--juice-wizard-header` | sticky header fill |
| `--juice-wizard-header-border` | header bottom hairline |
| `--juice-wizard-rail` | left / right rail fill |
| `--juice-wizard-rail-border` | rail divider |
| `--juice-wizard-step` | idle / pending step-indicator fill |
| `--juice-wizard-step-border` | idle / pending step-indicator outline |
| `--juice-wizard-step-ink` | idle / pending step-indicator ink |
| `--juice-wizard-step-current` | active step-indicator fill and outline |
| `--juice-wizard-step-complete` | completed step-indicator fill and outline |
| `--juice-wizard-step-on` | ink on current / complete indicators |
| `--juice-wizard-step-connector` | default connector line between steps |
| `--juice-wizard-panel` | order-summary / feature / placeholder / selected-domain fill |
| `--juice-wizard-panel-border` | those panel hairlines (and summary dividers) |
| `--juice-wizard-focus-ring` | focus outline on step controls |

Consumed by `wizard.scss` with light fallbacks. Every shipped library theme and generated `--jx-wizard-*` themes all bind this set from existing surface / page / text / accent tokens. Do not invent a new hue family.

Step progress paint uses the existing `[step="pending"|"active"|"completed"]` values already in KiwiPress markup. Bare `[step]` paints as pending.

A completed step's connector uses `--juice-wizard-step-current`. The wizard runtime auto-enhances `[wizard-shell]` markup (`createWizard` / `initWizard` / `startWizardRuntime` / `stopWizardRuntime`) and writes those step attrs plus one visible `[step-page]` with native `hidden` — see [Wizard Runtime](./juice-wizard-runtime.md).

KiwiPress may keep product-local extras (logo, badge, header button, feature-icon, pill, trust dots) on `--kw-*` tokens. Those are not required roles.

Tide must stay a dark shell and dark rails, not a white onboarding page.

### Surface tones

`surfaceTone="soft|strong|muted"`. Each tone binds four roles:

| Role suffix | Used as |
|---|---|
| `-bg` | `background-color` |
| `-border` | tone border color |
| `-shadow` | `box-shadow` |
| `-blur` | `backdrop-filter` length |

Required names:

- `--juice-surface-soft-bg` / `-border` / `-shadow` / `-blur` — frosted / translucent
- `--juice-surface-strong-bg` / `-border` / `-shadow` / `-blur` — opaque elevated panel
- `--juice-surface-muted-bg` / `-border` / `-shadow` / `-blur` — quieter recessed wash

Consumed by `surface.scss` with light fallbacks (unthemed `soft` stays the original near-white frost). Per-theme mapping notes live in [Surfaces](./juice-surfaces.md) and [Theme authoring](./juice-theme-authoring.md). Tide must stay a dark frost, not a white glass.

### Border strength

`borderStrength="soft|bold"`. Required names:

| Role | Job |
|---|---|
| `--juice-border-strength-soft-width` | hairline width (`1px` in every shipped theme) |
| `--juice-border-strength-soft-color` | hairline color |
| `--juice-border-strength-bold-width` | heavier rule (`2px` in every shipped theme) |
| `--juice-border-strength-bold-color` | heavier rule color |

Bind colors from existing `--*-border` / `--*-border-strong` tokens. Citrusmint has no `--cm-border-strong`; bold mixes `--cm-heading` at low alpha. Tide uses `--tide-border` / `--tide-border-strong` so bold is a lagoon line, not a light gray.

Core applies the color roles only when the element has neither `surfaceTone` nor `borderColor`. Combined `[surfaceTone][borderStrength]` refines width only.

### Shadow tone

`shadowTone="cool|warm"`. Required names:

| Role | Job |
|---|---|
| `--juice-shadow-tone-cool-color` | `--shadow-color` for existing `shadow` / `depth` |
| `--juice-shadow-tone-cool-shadow` | standalone / `surfaceTone` `box-shadow` |
| `--juice-shadow-tone-warm-color` | `--shadow-color` for existing `shadow` / `depth` |
| `--juice-shadow-tone-warm-shadow` | standalone / `surfaceTone` `box-shadow` |

Bind from existing identity tokens. Do not invent a new hue family.

Aquaflux uses `--aqua-shadow` (cool) and a low-alpha `--aqua-accent-strong` mix (warm). KiwiPress uses `--kw-tier-content` (cornflower) and `--kw-warm` (marmalade).

Citrusmint stays in the green family (`wintergreen` / `lime`). Tide mixes `--tide-accent` into `--tide-shadow` plus `--tide-line-glow` for cool, and `--tide-shadow` for warm ink — not a light gray drop.

Core applies the shadow roles on standalone `[shadowTone]` (`:not([depth])` so `[shadow][depth]` geometry wins) and on combined `[surfaceTone][shadowTone]` (shadow only; tone fill / border / blur stay).

### Overlay

`overlay="frost|tint"`. Required names:

| Role | Job |
|---|---|
| `--juice-overlay-frost-wash` | frost pigment (themes mix this into `-layer`) |
| `--juice-overlay-frost-layer` | standalone / `surfaceTone` `background-image` |
| `--juice-overlay-tint-wash` | tint pigment (themes mix this into `-layer`) |
| `--juice-overlay-tint-layer` | standalone / `surfaceTone` `background-image` |

Bind from existing identity tokens. Do not invent a new hue family. Aquaflux uses `--aqua-page` (frost) and `--aqua-page-tint` (tint). KiwiPress uses `--kw-surface` / `--kw-accent-tint`. Citrusmint uses `--cm-surface` / `--cm-surface-muted`. Tide mixes `--tide-page` (frost) and `--tide-page-tint` (tint) into transparent — a dark veil, not a white wash.

Core paints via `background-image` (a `linear-gradient` of the wash), not `background-color` or `background` shorthand, so `[bgColor]` swatches and `--juice-surface-*-bg` stay intact. Combined `[surfaceTone][overlay]` adjusts wash only; tone fill / border / shadow / blur stay.

## 5. Optional hooks

Core consumes these with transparent / no-op fallbacks. Aquaflux, KiwiPress, and Citrusmint omit them. Tide and each retro library theme bind the accordion set and `--juice-tabs-panel`.

### Accordion (optional)

| Role | Job |
|---|---|
| `--juice-accordion-item-border` | idle trigger outline |
| `--juice-accordion-item-border-open` | expanded trigger / wrapping-item outline |
| `--juice-accordion-trigger-accent` | left bar on the open header (`::before`) |
| `--juice-accordion-panel` | recessed answer-well fill |
| `--juice-accordion-open-glow` | soft open-state shadow |
| `--juice-accordion-chevron-size` | CSS chevron silhouette size |
| `--juice-accordion-chevron-weight` | CSS chevron stroke |

Tide binds all of these (`--tide-item-border`, `--tide-trigger-accent`, `--tide-panel-well`, `--tide-open-glow`, plus chevron size `0.7rem` / weight `2.5px`). Each retro theme binds the same seven hooks from its own identity prefix (`--afb-*`, `--acg-*`, `--bdw-*`, `--dnd-*`, `--frr-*`, `--orc-*`, `--psp-*`, `--sgn-*`, `--ssm-*`, `--vpr-*`).

### Tabs (optional)

| Role | Job |
|---|---|
| `--juice-tabs-panel` | panel fill |
| `--juice-tabs-panel-rule` | inset panel divider |

Tide binds `--juice-tabs-panel` from `--tide-tabs-panel`. Each retro theme binds `--juice-tabs-panel` from its own `--*-tabs-panel` alias. None of them bind `--juice-tabs-panel-rule`. Aquaflux, KiwiPress, and Citrusmint bind neither optional tabs hook.

### Motion (optional override)

Core CSS owns the defaults. Shipped library themes are not required to bind these, so their pace stays the core scale. A theme may override any `--juice-motion-*` name. Generated `--jx-*` themes pass the eight roles below through (`--jx-motion-*` → `--juice-motion-*`) at the same defaults, so a generated theme does not retime unless the author changes those values.

| Token | Default |
|---|---|
| `--juice-motion-duration-instant` | `0.15s` |
| `--juice-motion-duration-fast` | `0.2s` |
| `--juice-motion-duration-base` | `0.3s` |
| `--juice-motion-duration-slow` | `1s` |
| `--juice-motion-ease-standard` | `ease` |
| `--juice-motion-ease-enter` | `ease-out` |
| `--juice-motion-ease-exit` | `ease-in` |
| `--juice-motion-ease-linear` | `linear` |

Derived curves `--juice-motion-ease-in-out` (`ease-in-out`) and `--juice-motion-ease-steps` (`steps(2, end)`) stay on core. Generated themes do not pass them through. Component hooks `--juice-spinner-spin-duration` and `--juice-progress-indeterminate-duration` are optional overrides, not required binds.

`prefers-reduced-motion: reduce` collapses the four duration tokens to `0.01ms` on `:root` and `[theme]`, with `!important`. A theme pass-through literal cannot keep a long duration. All ten `--juice-motion-*` names, including the two derived curves, are Emerging. Values remain optional overrides. See [Animations](./juice-animations.md) and the [public contract](./juice-public-contract.md#motion).

### Retro color names (optional)

These nine names are optional Emerging tokens. The ten retro themes declare them. Core CSS does not read them. Aquaflux, KiwiPress, Citrusmint, and Tide do not declare them. Names: `--juice-color-page`, `--juice-color-surface`, `--juice-color-text`, `--juice-color-text-muted`, `--juice-color-heading`, `--juice-color-accent`, `--juice-color-on-accent`, `--juice-color-border`, `--juice-color-highlight`. See the [public contract](./juice-public-contract.md#emerging-retro---juice-color-).

### Icon button (optional override)

Core CSS owns the defaults on `:root`. Shipped library themes and generated `--jx-*` themes are not required to bind them. Color stays on `button` / `[btn]` — there is no icon-button fill role. Override a `--juice-icon-button-*` name only when the square box fights that theme.

| Token | Default |
|---|---|
| `--juice-icon-button-padding` / `-sm` / `-lg` | `0.625rem` / `0.4rem` / `0.875rem` (button block padding) |
| `--juice-icon-button-icon-size` / `-sm` / `-lg` | `1.25rem` / `1rem` / `1.5rem` |
| `--juice-icon-button-size` / `-sm` / `-lg` | `calc(icon-size + padding * 2)` |
| `--juice-icon-button-radius` / `-sm` / `-lg` | `0.5rem` / `0.375rem` / `0.625rem` |
| `--juice-icon-button-radius-round` | `999px` |
| `--juice-icon-button-focus-ring` | `currentColor` |

`[icon-button]` is a square icon-only control. `[icon-button="round"]` and `[icon-button][round]` are the circle.

`[scale="sm"|"lg"]` steps size, padding, radius, and glyph together. `[pressed]` and `[aria-pressed="true"]` paint an inset ring.

Hover fill stays with the button variant. `:active` presses `translateY(2px)`, same as `[btn="3d"]`.

Transitions use `--juice-motion-*`. The runtime auto-enhances that markup (`createIconButton` / `toggle` / `getState`).

`[toggle]` keeps `aria-pressed` and `[pressed]` in sync. A missing name warns once in development and is not invented.

See [Icon Button Runtime](./juice-icon-button-runtime.md). Icon button is the twenty-sixth Emerging auto-enhance runtime and shipped in 0.9.3.

### Skeleton (optional override)

Core CSS owns the defaults. Color is stated on `:root` and again on `[theme]`. Geometry is on `:root` only. Shipped library themes and generated `--jx-*` themes are not required to bind `--juice-skeleton-*`. There is no runtime.

| Token | Default |
|---|---|
| `--juice-skeleton-base` | `color-mix(in srgb, currentColor 14%, var(--juice-surface-muted-bg, gray-200))` |
| `--juice-skeleton-highlight` | `color-mix(in srgb, white 35%, transparent)` |
| `--juice-skeleton-radius` | `0.375rem` |
| `--juice-skeleton-line-height` / `-sm` / `-lg` | `0.75rem` / `0.5rem` / `1rem` |
| `--juice-skeleton-line-gap` / `-sm` / `-lg` | `0.5rem` / `0.375rem` / `0.625rem` |
| `--juice-skeleton-circle-size` / `-sm` / `-lg` | `2.5rem` / `1.5rem` / `4rem` |
| `--juice-skeleton-rect-height` / `-sm` / `-lg` | `4rem` / `2.5rem` / `6rem` |
| `--juice-skeleton-duration` | `calc(var(--juice-motion-duration-slow) * 1.6)` |

`[skeleton]` is a loading placeholder. Boolean `[skeleton]` and `[skeleton="rect"]` are the rectangle.

`[skeleton="text"]` is a line, with `[lines="1"`…`"8"]` or stacked element children. `[skeleton="circle"]` is the circle.

`[scale="sm"|"lg"]` steps that shape. `[static]` and `prefers-reduced-motion: reduce` remove the sheen and keep the base.

The highlight is a translucent white sheen, not `--juice-surface-strong-bg`. On a pale muted surface, tune `--juice-skeleton-highlight`.

Do not set `color: transparent` on the host. Authors own `aria-busy`.

See [Skeleton](./juice-skeleton.md). Skeleton shipped in 0.9.3, and is not one of the thirty-two Emerging auto-enhance runtimes.

### List (optional override)

Core CSS owns the defaults. Color is stated on `:root` and again on `[theme]`. Layout is on `:root` only. Shipped library themes and generated `--jx-*` themes are not required to bind `--juice-list-*`. There is no runtime.

| Token | Default |
|---|---|
| `--juice-list-divider` | `color-mix(in srgb, currentColor 28%, transparent)` |
| `--juice-list-secondary` | `color-mix(in srgb, currentColor 92%, transparent)` |
| `--juice-list-hover` | `color-mix(in srgb, currentColor 8%, transparent)` |
| `--juice-list-selected` | `color-mix(in srgb, currentColor 14%, transparent)` |
| `--juice-list-gap` | `0` |
| `--juice-list-padding` | `0.75rem 1rem` |
| `--juice-list-padding-dense` | `0.375rem 0.75rem` |
| `--juice-list-radius` | `0.375rem` |

`[list]` is stacked rows on `ul`, `ol`, or `div` (`:where(ul, ol, div)[list]`, so `<input list>` is left alone). `[divided]` is a hairline between direct children.

`[dense]` tightens row padding and the slot margin and does not change the stack gap. `[list-item]` holds `[list-leading]`, `[list-content]`, `[list-secondary]`, and `[list-trailing]`.

`[leading]` stays letter-spacing. Interactive `a` / `button` rows use the hover and selected washes.

`:focus-visible` is a 2px `currentColor` outline, offset 2px. There is no `--juice-list-focus-ring`.

`[selected]` and `aria-current` other than `"false"` share the selected wash. `[selected]` is visual only.

Disabled interactive rows are `opacity: 0.5`. The divider is decorative (under 3:1).

Authors own list semantics and whether `aria-disabled` swallows a click. See [List](./juice-list.md).

List shipped in 0.9.3 and is not one of the thirty-two Emerging auto-enhance runtimes.

### Badge (optional override)

Core CSS owns the defaults. Color is stated on `:root` and again on `[theme]`. Layout is on `:root` only. Shipped library themes and generated `--jx-*` themes are not required to bind `--juice-badge-*`. There is no runtime.

| Token | Default |
|---|---|
| `--juice-badge-bg` | `color-mix(in srgb, currentColor 1%, transparent)` |
| `--juice-badge-ink` | `currentColor` |
| `--juice-badge-border` | `color-mix(in srgb, currentColor 24%, transparent)` |
| `--juice-badge-padding` | `0.375rem 0.75rem` |
| `--juice-badge-radius` | `999px` |
| `--juice-badge-radius-square` | `0.375rem` |
| `--juice-badge-font-size` | `0.8125rem` |
| `--juice-badge-gap` | `0.375rem` |

`[badge]` is a short label. Boolean `[badge]` is the pill.

`[badge="square"]` uses the square radius. `[badge="ribbon"]` is absolute, and `[card="pricing"]` is the parent positioned for it.

`[warm]` is a separate boolean. Core does not paint it.

`[theme] [badge]` is `(0, 2, 0)` and keeps body ink and `line-height: 1` over copy rules. `[theme] [cta] [badge]` is `(0, 3, 0)`.

An `a` or `button` badge takes a 2px `currentColor` outline, offset 2px. There is no `--juice-badge-focus-ring`.

KiwiPress still paints default, `[warm]`, ribbon, and the wizard brand slot from `--kw-*` outside `[cta]`. The generator still emits `:where([badge])` and `:where([badge][warm])` from `--jx-*`.

Those rules are `(0, 1, 0)` and lose to core. It does not emit `--juice-badge-*` and does not paint ribbon.

See [Badge](./juice-badge.md). The base layout shipped in npm 0.9.2.

The roles shipped in 0.9.3. Badge is not one of the thirty-two Emerging auto-enhance runtimes.

### Safe area (not a theme bind)

`--juice-safe-area-pad` is `1rem` on `:root` only. It is a layout length, not a color role, and it is not restated on `[theme]`. Shipped library themes and generated `--jx-*` themes do not bind it. There is no runtime. See [Safe Area](./juice-safe-area.md). Safe area shipped in 0.9.3, and is not one of the thirty-two Emerging auto-enhance runtimes.

### Avatar (optional override)

Core CSS owns the defaults. Color is stated on `:root` and again on `[theme]`. Geometry is on `:root` only. Shipped library themes and generated `--jx-*` themes are not required to bind `--juice-avatar-*`. Tide is the only shipped override, and it lifts `--juice-avatar-status-away` only.

| Token | Default |
|---|---|
| `--juice-avatar-size` / `-sm` / `-lg` | `2.5rem` / `1.5rem` / `4rem` |
| `--juice-avatar-font-size` / `-sm` / `-lg` | `calc(size * 0.4)` at each step |
| `--juice-avatar-radius` | `999px` |
| `--juice-avatar-radius-square` | `0.375rem` |
| `--juice-avatar-bg` | `var(--juice-surface-muted-bg, gray-200)` |
| `--juice-avatar-ink` | `currentColor` |
| `--juice-avatar-ring` | `var(--juice-surface-strong-bg, white-100)` |
| `--juice-avatar-ring-width` | `2px` |
| `--juice-avatar-status-size` | `calc(var(--juice-avatar-size) * 0.28)` |
| `--juice-avatar-group-overlap` | `calc(var(--juice-avatar-size) * -0.25)` |
| `--juice-avatar-status-online` | `var(--juice-banner-success, var(--juice-toast-success, green-700))` |
| `--juice-avatar-status-away` | `var(--juice-banner-warning, var(--juice-toast-warning, yellow-700))` |
| `--juice-avatar-status-busy` | `var(--juice-banner-error, var(--juice-toast-error, red-700))` |
| `--juice-avatar-status-offline` | `color-mix(in srgb, currentColor 55%, transparent)` |

`[avatar]` is round by default. `[avatar="square"]` uses the square radius.

`[scale="sm"|"lg"]` steps the box. An `<img>` covers the initials.

`[status="online|away|busy|offline"]` paints a `::after` dot. `[avatar-group]` overlaps faces, and `[avatar-more]` is a `+N` chip.

The runtime auto-enhances `[avatar]` (`createAvatar` / `getState`). A broken, empty, or already-failed image sets `[fallback]` and hides the image.

A later load clears both. An empty `src` with a real `srcset` waits.

`destroy()` keeps the fallback. The runtime does not touch `alt`, labels, or initials.

See [Avatar](./juice-avatar.md). Avatar is the twenty-seventh Emerging auto-enhance runtime and shipped in 0.9.3.

### Table (optional override)

Core CSS owns the defaults. Color is stated on `:root` and again on `[theme]`. Layout is on `:root` only. Shipped library themes and generated `--jx-*` themes are not required to bind `--juice-table-*`.

| Token | Default |
|---|---|
| `--juice-table-border` | `color-mix(in srgb, currentColor 24%, transparent)` |
| `--juice-table-header-bg` | `color-mix(in srgb, currentColor 6%, transparent)` |
| `--juice-table-stripe` | `color-mix(in srgb, currentColor 4%, transparent)` |
| `--juice-table-hover` | `color-mix(in srgb, currentColor 6%, transparent)` |
| `--juice-table-selected` | `color-mix(in srgb, currentColor 8%, transparent)` |
| `--juice-table-padding` | `0.75rem 1rem` |
| `--juice-table-padding-dense` | `0.375rem 0.75rem` |
| `--juice-table-radius` | `0.375rem` |

`[table]` is a native `<table>` (`:where(table)[table]`, so `<div table>` is left alone). `[striped]` paints even `tbody` rows.

`[dense]` tightens caption and cell padding. `[sticky]` sticks `thead` cells.

Inside `[table-scroll]` the head sticks to the wrapper. Omit the wrapper for page sticky.

Set `max-height` on the wrapper when the body should scroll. `[table-align="start|center|end"]` aligns one cell.

`[numeric]` sets `tabular-nums` and does not align. `[selected]` and `aria-selected="true"` share the selected wash.

The plate is `--juice-surface-strong-bg` (white fallback). Washes sit on that plate.

Cell `p`, `span`, `li`, and `label` inherit body ink. The border is decorative (under 3:1).

The runtime auto-enhances `<table table>` (`createTable` / `getState`). `th[sortable]` cycles ascending, descending, and none.

See [Table](./juice-table.md). Table is the twenty-eighth Emerging auto-enhance runtime and shipped in 0.9.3.

Tide's banner warning is lagoon-800 and disappears on the muted surface, so Tide sets `--juice-avatar-status-away: color-mix(in srgb, var(--tide-banner-warning) 45%, var(--tide-text))`. Online, busy, and offline are not overridden.

### Pressable (optional override)

Core CSS owns the defaults. The three ring colors are stated on `:root` and again on `[theme]`, so `currentColor` resolves where the host paints.

Layout and motion stay on `:root` only. Shipped library themes and generated `--jx-*` themes are not required to bind `--juice-pressable-*`.

Do not add a pressable hue family. A theme may restate a ring when the host ink is the wrong contrast, and may restate the radius, duration, easing, or scale.

| Token | Default |
|---|---|
| `--juice-pressable-hover-ring` | `currentColor` |
| `--juice-pressable-pressed-ring` | `currentColor` |
| `--juice-pressable-focus-ring` | `currentColor` |
| `--juice-pressable-radius` | `0.375rem` |
| `--juice-pressable-duration` | `var(--juice-motion-duration-fast)` |
| `--juice-pressable-easing` | `var(--juice-motion-ease-standard)` |
| `--juice-pressable-scale` | `0.98` |

`[pressable]` is any host. Boolean `[pressable]` is an inset ring: 1px on hover under `@media (hover: hover)`, 2px on `:active` and `[pressed]`.

`[pressable="scale"]` adds `scale(0.98)` for that press. The ring is full ink, not a wash.

Citrusmint body ink is 4.62:1 on the page and 5.17:1 on the strong surface. A 1% wash on that page is 4.56:1, and a mix under 80% misses 3:1.

Muted Citrusmint copy (`p`, `span`, `li`, `label`) is 1.95:1 on the page and 2.18:1 on the strong surface, and an `li` host's ring follows that ink. The runtime auto-enhances `[pressable]` (`createPressable` / `getState`).

See [Pressable](./juice-pressable.md). Pressable is the twenty-ninth Emerging auto-enhance runtime and shipped in 0.9.4.

npm `@citrusworx/sigjs` **1.1.2** `bind()` names all thirty-two runtimes, including sheet. Sheet binds on `@citrusworx/juiceui` **0.9.6** or newer and throws on **0.9.5**. **1.1.1** names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** names twenty-eight, through `table`.

### Touchable row (optional override)

Core CSS owns the defaults. `--juice-touchable-row-ink` is a registered `<color>`, so `currentColor` on `[theme]` resolves to that element's body ink and inherits as an absolute value.

The other color roles point at that ink. The divider is a 28% mix.

Layout stays on `:root` only. There is no motion role: a host `transition` shorthand would replace `[pressable]`'s `box-shadow` transition.

Shipped library themes and generated `--jx-*` themes are not required to bind `--juice-touchable-row-*`. Do not add a touchable-row hue family.

| Token | Default |
|---|---|
| `--juice-touchable-row-ink` | `currentColor` (registered `<color>`) |
| `--juice-touchable-row-divider` | `color-mix(in srgb, var(--juice-touchable-row-ink) 28%, transparent)` |
| `--juice-touchable-row-selected` | `var(--juice-touchable-row-ink)` |
| `--juice-touchable-row-chevron` | `var(--juice-touchable-row-ink)` |
| `--juice-touchable-row-subtitle` | `var(--juice-touchable-row-ink)` |
| `--juice-touchable-row-min-height` | `44px` |
| `--juice-touchable-row-padding` | `0.75rem 1rem` |
| `--juice-touchable-row-padding-dense` | `0.5rem 0.75rem` |
| `--juice-touchable-row-gap` | `0.75rem` |
| `--juice-touchable-row-gap-dense` | `0.5rem` |
| `--juice-touchable-row-radius` | `0.375rem` |
| `--juice-touchable-row-selected-width` | `3px` |
| `--juice-touchable-row-line-clamp` | `2` |

`[touchable-row]` hosts are `a`, `button`, `li`, and `div`. The selected indicator is a 3px start border in the body ink, not a wash.

Every theme clears 3:1. Citrusmint is the floor at 4.62:1 on the page and 5.17:1 on the strong surface.

The divider is decorative and stays under 3:1. Subtitle is the full ink.

A 92% mix would be 4.03:1 on the Citrusmint page. The runtime auto-enhances `[touchable-row]` (`createTouchableRow` / `getState`).

See [Touchable Row](./juice-touchable-row.md). Touchable row is the thirtieth Emerging auto-enhance runtime and shipped in 0.9.4.

npm `@citrusworx/sigjs` **1.1.2** `bind()` names all thirty-two runtimes, including sheet. Sheet binds on `@citrusworx/juiceui` **0.9.6** or newer and throws on **0.9.5**. **1.1.1** names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** names twenty-eight, through `table`.

`[keyboard-avoider]` keeps a field or a bottom bar clear of the software keyboard. `--juice-keyboard-inset`, `--juice-keyboard-duration`, and `--juice-keyboard-easing` stay on `:root` only. They are not restated on `[theme]`. See [Keyboard avoider](./juice-keyboard-avoider-runtime.md). Keyboard avoider is the thirty-first Emerging auto-enhance runtime and shipped in 0.9.5.

### Sheet (optional override)

Color falls through `--juice-sheet-*` to `--juice-drawer-*`. There is no required sheet role. Layout roles stay on `:root` only. Set `--juice-sheet-panel-shadow` with a negative Y offset to aim the shadow up. The drawer fallback points down. See [Sheet](./juice-sheet-runtime.md). Sheet is the thirty-second Emerging auto-enhance runtime and shipped in 0.9.6. npm `@citrusworx/sigjs` **1.1.2** `bind()` names sheet.


Generated app themes currently bind required accordion/tabs/modal/drawer/toast/banner/popover/tooltip/combobox/menu/switch/slider/checkbox/radio/breadcrumb/progress/pagination/disclosure/spinner/select/input/textarea/field/wizard/surface/border-strength/shadow-tone/overlay roles, and they pass motion through as above. They do not emit the optional accordion/tabs hooks.

They do not emit `--juice-skeleton-*`, `--juice-list-*`, `--juice-badge-*`, `--juice-safe-area-*`, `--juice-avatar-*`, `--juice-table-*`, `--juice-pressable-*`, `--juice-touchable-row-*`, `--juice-keyboard-*`, or `--juice-sheet-*`.

## 6. Identity-prefix alias convention

The fallback chain in core role helpers is Frozen for 1.0: `--juice-*`, then `--aqua-*`, `--kw-*`, `--cm-*`, `--tide-*`, `--jx-*`, then the helper fallback. Retro prefixes are not in that chain. See the [public contract](./juice-public-contract.md#frozen-identity-prefix-fallback).

| Source | Prefix | Example |
|---|---|---|
| Aquaflux | `--aqua-*` | `--aqua-trigger` → `--juice-accordion-trigger` |
| KiwiPress | `--kw-*` | `--kw-tabs-text-active` → `--juice-tabs-text-active` |
| Citrusmint | `--cm-*` | `--cm-surface` → `--juice-surface-strong-bg` |
| Tide | `--tide-*` | `--tide-border-strong` → `--juice-border-strength-bold-color` |
| Afterburn | `--afb-*` | `--afb-trigger` → `--juice-accordion-trigger` |
| Arcade Glow | `--acg-*` | `--acg-trigger` → `--juice-accordion-trigger` |
| Boardwalk | `--bdw-*` | `--bdw-trigger` → `--juice-accordion-trigger` |
| Denim Dial | `--dnd-*` | `--dnd-trigger` → `--juice-accordion-trigger` |
| Forest Radio | `--frr-*` | `--frr-trigger` → `--juice-accordion-trigger` |
| Orchard Club | `--orc-*` | `--orc-trigger` → `--juice-accordion-trigger` |
| Poolside Pop | `--psp-*` | `--psp-trigger` → `--juice-accordion-trigger` |
| Signal Garden | `--sgn-*` | `--sgn-trigger` → `--juice-accordion-trigger` |
| Sunset Motel | `--ssm-*` | `--ssm-trigger` → `--juice-accordion-trigger` |
| Violet Parlor | `--vpr-*` | `--vpr-trigger` → `--juice-accordion-trigger` |
| Generated app themes | `--jx-*` | `--jx-trigger` → `--juice-accordion-trigger` |

`--juice-*` is what core CSS reads. Prefix aliases are theme-local names for the same values.

Core accordion, banner, breadcrumb, checkbox, combobox, disclosure, drawer, field, input, menu, modal, pagination, popover, progress, radio, select, slider, spinner, switch, tabs, textarea, toast, tooltip, and wizard helpers also fall back through `--aqua-*` / `--kw-*` / `--cm-*` / `--tide-*` / `--jx-*` if a `--juice-*` bind is missing, but shipped themes must still set the `--juice-*` names. Retro identity prefixes stay on the theme stylesheet. Accordion uses short names (`--aqua-trigger`, not an `--aqua-accordion-` infix). The same list is [Frozen: identity-prefix fallback](./juice-public-contract.md#frozen-identity-prefix-fallback).

Do not add them to that core fallback chain.

## 7. Not theme roles

Standalone `blur="sm|md"` is a **core utility**, not a theme role family.

- Lengths are fixed: `sm` = `6px`, `md` = `16px`
- Optional restyles: `--juice-blur-sm` / `--juice-blur-md` (core fallbacks already supply those lengths)
- Do **not** require a per-theme blur scale
- Tone frost stays on `--juice-surface-<tone>-blur`
- Combined `[surfaceTone][blur]` overrides backdrop-filter length only; tone background / border / shadow stay

See [Surfaces](./juice-surfaces.md).

`variant="monochromatic|glass|tinted"` is also a **core recipe**, not a theme role family.

- `glass` composes `--juice-overlay-frost-*` + `--juice-surface-soft-blur`
- `tinted` composes `--juice-overlay-tint-*`
- `monochromatic` composes `--juice-border-strength-soft-*` + `--juice-surface-soft-shadow`
- Do **not** require a `--juice-variant-*` bind family
- Combined `[surfaceTone][variant]` applies only the recipe's properties; finer `overlay` / `blur` / `borderStrength` / `shadowTone` attrs win their property

See [Surfaces](./juice-surfaces.md).

Also not theme roles: layout primitives, responsive collapse, app state, feature behavior.

## 8. Theme × role-family matrix

| Family | aquaflux | kiwipress | citrusmint | tide | retro-* |
|---|---|---|---|---|---|
| Accordion core | bind | bind | bind | bind | bind |
| Tabs core | bind | bind | bind | bind | bind |
| Modal chrome | bind | bind | bind | bind | bind |
| Drawer chrome | bind | bind | bind | bind | bind |
| Toast chrome | bind | bind | bind | bind | bind |
| Banner chrome | bind | bind | bind | bind | bind |
| Popover chrome | bind | bind | bind | bind | bind |
| Tooltip chrome | bind | bind | bind | bind | bind |
| Combobox chrome | bind | bind | bind | bind | bind |
| Menu chrome | bind | bind | bind | bind | bind |
| Switch chrome | bind | bind | bind | bind | bind |
| Slider chrome | bind | bind | bind | bind | bind |
| Checkbox chrome | bind | bind | bind | bind | bind |
| Radio chrome | bind | bind | bind | bind | bind |
| Breadcrumb chrome | bind | bind | bind | bind | bind |
| Progress chrome | bind | bind | bind | bind | bind |
| Pagination chrome | bind | bind | bind | bind | bind |
| Disclosure chrome | bind | bind | bind | bind | bind |
| Spinner chrome | bind | bind | bind | bind | bind |
| Select chrome | bind | bind | bind | bind | bind |
| Input chrome | bind | bind | bind | bind | bind |
| Textarea chrome | bind | bind | bind | bind | bind |
| Field chrome | bind | bind | bind | bind | bind |
| Wizard chrome | bind | bind | bind | bind | bind |
| Surface tones (`soft` / `strong` / `muted` × bg, border, shadow, blur) | bind | bind | bind | bind | bind |
| Border strength (`soft` / `bold` × width, color) | bind | bind | bind | bind | bind |
| Shadow tone (`cool` / `warm` × color, shadow) | bind | bind | bind | bind | bind |
| Overlay (`frost` / `tint` × wash, layer) | bind | bind | bind | bind | bind |
| Motion (`--juice-motion-*`) | optional (core default) | optional (core default) | optional (core default) | optional (core default) | optional (core default) |
| Icon button geometry (`--juice-icon-button-*`) | optional (core default) | optional (core default) | optional (core default) | optional (core default) | optional (core default) |
| Skeleton (`--juice-skeleton-*`) | optional (core default) | optional (core default) | optional (core default) | optional (core default) | optional (core default) |
| List (`--juice-list-*`) | optional (core default) | optional (core default) | optional (core default) | optional (core default) | optional (core default) |
| Badge (`--juice-badge-*`) | optional (core default) | optional (core default) | optional (core default) | optional (core default) | optional (core default) |
| Safe area (`--juice-safe-area-pad`) | not a theme role | not a theme role | not a theme role | not a theme role | not a theme role |
| Avatar (`--juice-avatar-*`) | optional (core default) | optional (core default) | optional (core default) | away status only | optional (core default) |
| Table (`--juice-table-*`) | optional (core default) | optional (core default) | optional (core default) | optional (core default) | optional (core default) |
| Pressable (`--juice-pressable-*`) | optional (core default) | optional (core default) | optional (core default) | optional (core default) | optional (core default) |
| Touchable row (`--juice-touchable-row-*`) | optional (core default) | optional (core default) | optional (core default) | optional (core default) | optional (core default) |
| Accordion optional | omit (core no-op) | omit | omit | bind all seven | bind all seven |
| Tabs optional | omit | omit | omit | `--juice-tabs-panel` only | `--juice-tabs-panel` only |
| Standalone blur scale | not a theme role | not a theme role | not a theme role | not a theme role | not a theme role |
| `variant` recipes | not a theme role | not a theme role | not a theme role | not a theme role | not a theme role |

The `retro-*` column is the same for `retro-afterburn`, `retro-arcade-glow`, `retro-boardwalk`, `retro-denim-dial`, `retro-forest-radio`, `retro-orchard-club`, `retro-poolside-pop`, `retro-signal-garden`, `retro-sunset-motel`, and `retro-violet-parlor`.

Generated `--jx-*` themes bind the twenty-eight required families and omit the optional accordion/tabs hooks. Skeleton `--juice-skeleton-*` roles stay core defaults, the same way icon-button geometry does.

List `--juice-list-*` roles stay core defaults. Badge `--juice-badge-*` roles stay core defaults.

Safe area `--juice-safe-area-pad` stays a `:root` length and is not restated on `[theme]`. Avatar `--juice-avatar-*` roles stay core defaults, except Tide lifts `--juice-avatar-status-away`.

Table `--juice-table-*` roles stay core defaults. Pressable `--juice-pressable-*` roles stay core defaults.

The ring colors are `currentColor`, restated on `[theme]`. Radius, duration, easing, and scale stay on `:root`.

Touchable row `--juice-touchable-row-*` roles stay core defaults. Color is restated on `[theme]`.

`--juice-touchable-row-ink` is a registered `<color>`. Layout stays on `:root`.

There is no motion role. Radiogroup has no role family.

Breadcrumb `surface` is required and ships `transparent` (inline trail, not a bar). Progress `focus-ring` is required and paints only on `:focus-visible` (the bar is usually not focusable).

`--juice-progress-ratio` is a structural paint hook, not a theme role. Pagination `surface` is the page control, not a bar; the trail stays transparent.

`surface-current` is the current page. `ink-disabled` paints `aria-disabled`, native `disabled`, and `[disabled]`.

Disclosure is a standalone one-trigger / one-panel control. `surface` is the panel, not a bar.

The trigger is a surface, not a CTA. `chevron` is the expanded affordance.

Expanded paint is `aria-expanded="true"` on `[disclosure-trigger]`. Spinner is a standalone indeterminate ring, not a progress bar.

`track` is the inactive stroke (border token). `indicator` is the leading arc (accent; Citrusmint uses heading).

`ink` is the optional label. `focus-ring` paints only on `:focus-visible`.

CSS owns the spin; `prefers-reduced-motion` leaves the indicator. Select is a styled native `<select>`, not a combobox and not a custom listbox.

`surface` is the closed field (the same surface as that theme's combobox input). `border` is the field hairline.

`ink` is value text. `chevron` is the dropdown affordance, painted as a background image so the native control still opens.

`focus-ring` paints on `:focus-visible`. Citrusmint uses heading for the chevron and focus ring.

`[multiple]` and `size` other than `1` drop the chevron. Input is a styled native `<input input>`, not a combobox and not a select.

`surface` is the field (the same surface as that theme's combobox input). `border` is the field hairline.

`ink` is value text and the optional label. `placeholder` follows that theme's existing placeholder ink.

`focus-ring` paints on `:focus-visible`. Citrusmint uses heading for the focus ring.

Text-like types only. Checkbox, radio, range, file, date, time, datetime-local, month, week, color, hidden, button, submit, reset, and image stay unstyled.

Textarea is a styled native `<textarea textarea>`, not an input, not a select, and not a combobox. `surface` is the field (the same surface as that theme's combobox input).

`border` is the field hairline. `ink` is value text and the optional label.

`placeholder` follows that theme's existing placeholder ink. `focus-ring` paints on `:focus-visible`.

Citrusmint uses heading for the focus ring. `resize: vertical` keeps the native grip.

There is no auto-grow. Field is a wrapper around a control, not a validation engine and not a restyle of input, textarea, select, or combobox.

`surface` is the wrapper. `gap` is the stack gap (KiwiPress `0.35rem`; the other shipped themes use `0.5rem`).

`label-ink` is `[field-label]`, and that part is chrome only. `help-ink` follows that theme's muted or soft text (KiwiPress, Afterburn, Arcade Glow, and Boardwalk use soft text; the others use muted text).

`error-ink` and `invalid-border` reuse that theme's banner error. `[invalid]` paints the wrapper border.

## 9. Authoring checklist

A new theme is done when:

1. Identity is recorded: `id`, `name`, `selector` (`theme="<id>"`), body + heading typography, and palette groups for page, text, accents, and surfaces.
2. Named surfaces exist only when each has a one-sentence job; Juice `[hero]` / `[card]` / `[panel]` still do the structure.
3. Identity tokens use one prefix (`--aqua-*` / `--kw-*` / `--cm-*` / `--tide-*`, or a retro prefix such as `--afb-*` / `--acg-*` / `--bdw-*` / `--dnd-*` / `--frr-*` / `--orc-*` / `--psp-*` / `--sgn-*` / `--ssm-*` / `--vpr-*`, for a library theme; `--jx-*` for a generated app theme).
4. `[theme="<id>"]` binds every **required** `--juice-*` name in section 4 from those existing tokens — no new hue family, no CTA paint on accordion/tab triggers, `[modal-close]`, `[drawer-close]`, `[toast-close]`, `[banner-close]`, `[popover-close]`, `[combobox-trigger]`, `[menu-button]`, `[switch]`, `[checkbox]`, `[radio]`, or `[disclosure-trigger]`.
4. Checkbox chrome binds the `--juice-checkbox-*` set (control / control-checked / border / border-checked / mark / focus-ring) from those tokens; it is a binary APG checkbox, not a switch, menuitemcheckbox, or tri-state.
4. Radio chrome binds the `--juice-radio-*` set (control / control-checked / border / border-checked / mark / focus-ring) from those tokens; it is an APG radio, and `[radiogroup]` stays layout-only (no `--juice-radiogroup-*`).
4. Breadcrumb chrome binds the `--juice-breadcrumb-*` set (ink / ink-current / ink-hover / separator / focus-ring / surface) from those tokens; it is an APG-inspired trail, not site nav, tabs, a wizard step tracker, or pagination. `surface` stays `transparent` unless crumbs sit on a bar.
4. Crumb links stay ink, not a CTA. Progress chrome binds the `--juice-progress-*` set (track / track-border / fill / ink / focus-ring) from those tokens; it is an APG-inspired progressbar (`[progress]` / `[progress-fill]`, `progress="indeterminate"` for the busy state), not a slider, a spinner, or a native `<progress>` restyle as the only story.
4. The fill is accent, not a CTA. Ink is text.
4. Pagination chrome binds the `--juice-pagination-*` set (surface / surface-hover / surface-current / ink / ink-hover / ink-current / ink-disabled / border / focus-ring / ellipsis) from those tokens
4. it is an APG-inspired page set (`[pagination]` / `[pagination-item]` / `[pagination-prev]` / `[pagination-next]`, optional ellipsis and status), not site nav, `nav[type="pagination"]`, a breadcrumb, tabs, or a wizard step tracker. Idle controls are surfaces, not a CTA.
4. The current page is accent (Citrusmint uses heading). Disabled ink is muted text.
4. Disclosure chrome binds the `--juice-disclosure-*` set (surface / border / trigger / trigger-hover / trigger-open / ink / chevron / focus-ring) from those tokens; it is a standalone APG disclosure (`[disclosure]` / `[disclosure-trigger]` / `[disclosure-panel]`), not an accordion. The trigger is a surface, not a CTA.
4. Expanded paint is `aria-expanded="true"`. The panel is paired with `aria-controls` or is the next sibling of the trigger.
4. Spinner chrome binds the `--juice-spinner-*` set (track / indicator / ink / focus-ring) from those tokens; it is a standalone indeterminate busy indicator (`[spinner]` host, optional `[spinner-label]`), not a progress bar. CSS owns the spin.
4. The track is a border stroke, not a CTA. The indicator is accent (Citrusmint uses heading).
4. Ink is text. `prefers-reduced-motion` stops the spin and leaves the indicator.
4. Select chrome binds the `--juice-select-*` set (surface / border / ink / chevron / focus-ring) from those tokens; it is a styled native `<select select>` (optional `[select-label]`), not a combobox and not a custom listbox. The field is a surface, not a CTA.
4. The chevron is a background affordance so the native popup still opens. Citrusmint uses heading for the chevron and focus ring.
4. Input chrome binds the `--juice-input-*` set (surface / border / ink / placeholder / focus-ring) from those tokens; it is a styled native `<input input>` (optional `[input-label]`), text-like types only, not a combobox and not a select. The field is a surface, not a CTA.
4. Placeholder is muted or soft text already used by that theme. Citrusmint uses heading for the focus ring.
4. Invalid, helper, and error chrome are out of this slice. Textarea chrome binds the `--juice-textarea-*` set (surface / border / ink / placeholder / focus-ring) from those tokens; it is a styled native `<textarea textarea>` (optional `[textarea-label]`), not an input, not a select, and not a combobox.
4. The field is a surface, not a CTA. Placeholder is muted or soft text already used by that theme.
4. Citrusmint uses heading for the focus ring. `resize: vertical` keeps the native grip.
4. There is no auto-grow. Invalid, helper, and error chrome are out of this slice.
4. Field chrome binds the `--juice-field-*` set (surface / gap / label-ink / help-ink / error-ink / invalid-border) from those tokens; it is a wrapper around a control (`[field]` / optional `[field-label]`, `[field-help]`, and `[field-error]`, with `[invalid]` on the wrapper), not a validation engine, not a floating label, and not a restyle of input, textarea, select, or combobox. The wrapper is a surface, not a CTA.
4. `[field-label]` is chrome only. Name the control with `<label for>`, a wrapping `<label>`, or `[input-label]` / `[textarea-label]` / `[select-label]`.
4. Help ink is muted or soft text already used by that theme. Error ink and the invalid border reuse that theme's banner error.
4. KiwiPress gap is `0.35rem`; the other shipped themes use `0.5rem`. Slider chrome binds the `--juice-slider-*` set (track / track-border / fill / thumb / thumb-border / thumb-shadow / focus-ring) from those tokens; it is an APG slider (horizontal only), not a range input, progress meter, or scrollbar.
4. `[slider-thumb]` stays a surface control, not a CTA. Wizard chrome binds from the same identity tokens; step indicators are surfaces, not CTA buttons.
4. Tooltip chrome binds the lean `--juice-tooltip-*` set (panel / panel-border / panel-shadow / ink) from those tokens; there is no close control. Combobox chrome binds the `--juice-combobox-*` set (input / list / option / trigger / focus-ring) from those tokens; it is not a native `<select>` restyle.
4. Menu chrome binds the `--juice-menu-*` set (panel / item / separator / opener / focus-ring) from those tokens; it is an APG menu button, not a popover, combobox, or native `<select>`. Switch chrome binds the `--juice-switch-*` set (track / track-checked / thumb / thumb-checked / focus-ring) from those tokens; it is an APG switch, not a checkbox, menuitemcheckbox, or native checkbox restyle as the only story.
4. Banner chrome binds the lean `--juice-banner-*` set (panel / panel-border / ink / close / status accents — no panel-shadow) from those tokens; layout is `[banner]` / `[banner="full"]`, status is `[banner-tone]`.
5. Optional accordion/tabs hooks are bound only when the chrome needs them (Tide FAQ pills, and the retro themes). Omitting them is valid.
6. Standalone `blur="sm|md"` and `variant="monochromatic|glass|tinted"` are left to core. No second per-theme blur scale or `--juice-variant-*` family.
7. Semantic defaults and named-surface recipes stay on the identity layer. `stack` / `row` / `grid` / `gap` are untouched.
8. The app imports core CSS plus the theme stylesheet and sets `theme="<id>"` on the root.
9. Swapping `theme` on unchanged markup retints accordion, tabs, modal chrome, drawer chrome, toast chrome, banner chrome, popover chrome, tooltip chrome, combobox chrome, menu chrome, switch chrome, slider chrome, checkbox chrome, radio chrome, breadcrumb chrome, progress chrome, pagination chrome, disclosure chrome, spinner chrome, select chrome, input chrome, textarea chrome, field chrome, wizard chrome
9. `surfaceTone`, `borderStrength`, `shadowTone`, `overlay`, and `variant` recipes without fighting layout.
10. Identity quality passes [Theme Quality](./juice-theme-quality.md) (ink ladder, surface stack, in-family accent/CTA, typography pair, semantic defaults, Showcase visual QA). Role binds alone are not enough.

How to generate, import, and map tokens is in [Theme authoring](./juice-theme-authoring.md) and the [theme manual](./juice-theme-manual.md). Quality (density, anti-regression) is in [Theme Quality](./juice-theme-quality.md).

## Status

This is Priority 2 through remaining depth slice C plus modal A→B→C, drawer A→B→C, toast A→B→C, popover A→B→C, wizard A→B→C, tooltip A→B→C, combobox A→B→C, banner A→B→C, menu A→B→C, switch A→B→C, slider A→B→C, checkbox A→B→C, radio A→B→C, breadcrumb A→B→C, progress A→B→C, pagination A→B→C, disclosure A→B→C, spinner A→B→C, select A→B→C (theme chrome, runtime, and runtime docs)

input A→B→C (theme chrome, runtime, and runtime docs), textarea A→B→C (theme chrome, runtime, and runtime docs), field A→B→C (theme chrome, runtime, and runtime docs), icon button A→B→C (chrome, runtime, and runtime docs; shipped in 0.9.3), avatar A→B→C (chrome, runtime, and runtime docs; shipped in 0.9.3)

table A→B→C (chrome, runtime, and runtime docs; shipped in 0.9.3), pressable A→B→C (chrome, runtime, and docs; shipped in 0.9.4; themes may restate `--juice-pressable-*` and are not required to)

and touchable row A→B→C (chrome, runtime, and docs; shipped in 0.9.4; themes are not required to bind `--juice-touchable-row-*`; there is no motion role): the checklist plus automated bind tests, including `shadowTone`, `overlay`, `variant` recipes, `--juice-modal-*`, `--juice-drawer-*`, `--juice-toast-*`, `--juice-banner-*`, `--juice-popover-*`, `--juice-tooltip-*`

`--juice-combobox-*`, `--juice-menu-*`, `--juice-switch-*`, `--juice-slider-*`, `--juice-checkbox-*`, `--juice-radio-*`, `--juice-breadcrumb-*`, `--juice-progress-*`, `--juice-pagination-*`, `--juice-disclosure-*`, `--juice-spinner-*`, `--juice-select-*`, `--juice-input-*`, `--juice-textarea-*`, `--juice-field-*`, and `--juice-wizard-*`. Checkbox and radio are two runtimes.

Breadcrumb is a light trail. Progress is a progressbar.

Pagination is a page set and the nineteenth Emerging auto-enhance runtime. Disclosure is a standalone one-trigger / one-panel control, distinct from accordion, and the twentieth Emerging auto-enhance runtime.

Disclosure shipped in 0.9.2. Spinner is a standalone indeterminate busy indicator, distinct from progress and disclosure, and the twenty-first Emerging auto-enhance runtime.

Spinner shipped in 0.9.2. Select is a styled native `<select>`, distinct from combobox, and the twenty-second Emerging auto-enhance runtime.

Select shipped in 0.9.2. Input is a styled native `<input>`, distinct from combobox and from select, and the twenty-third Emerging auto-enhance runtime.

Input shipped in 0.9.2. Textarea is a styled native `<textarea>`, distinct from input, select, and combobox, and the twenty-fourth Emerging auto-enhance runtime.

Textarea shipped in 0.9.2. Field is a wrapper around a control, distinct from input, textarea, select, and combobox, and the twenty-fifth Emerging auto-enhance runtime.

Field shipped in 0.9.2. Motion core (tokens, the shared helper, and overlay enter/exit) shipped in 0.9.2.

Icon button is the twenty-sixth Emerging auto-enhance runtime and shipped in 0.9.3. Avatar is the twenty-seventh Emerging auto-enhance runtime and shipped in 0.9.3.

Table is the twenty-eighth Emerging auto-enhance runtime and shipped in 0.9.3. Pressable is the twenty-ninth Emerging auto-enhance runtime and shipped in 0.9.4.

Touchable row is the thirtieth Emerging auto-enhance runtime and shipped in 0.9.4. All thirty-two stay Emerging. Keyboard avoider is the thirty-first and shipped in 0.9.5. npm `@citrusworx/sigjs` **1.1.2** names it, and names sheet. **1.1.1** names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** does not name keyboard-avoider. Sheet is the thirty-second, shipped in 0.9.6, and is a `JuiceRuntimeName` in **1.1.2**.

Skeleton chrome and docs shipped in 0.9.3 (CSS-only, not a runtime). `--juice-skeleton-*` stays a core default.

List chrome and docs shipped in 0.9.3 (CSS-only, not a runtime). `--juice-list-*` stays a core default.

Badge chrome and docs shipped in 0.9.3 for the `--juice-badge-*` roles (CSS-only, not a runtime; the base layout shipped in npm 0.9.2). `--juice-badge-*` stays a core default.

Safe area chrome shipped in 0.9.3 (CSS-only, not a runtime). `--juice-safe-area-pad` stays on `:root` and is not a theme bind.

Motion stays Emerging. Blush, CLI, and publish are out of scope here.
