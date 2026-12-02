# Juice Theme Authoring

## Purpose

This document explains how themes work in Juice today.

Themes define identity.

Juice defines structure.

That means a theme should answer:

- what is the brand voice?
- what are the body and heading fonts?
- what are the page, text, accent, and surface colors?
- what semantic elements should feel themed by default?
- what named surfaces should the theme expose?

Identity quality questions (ink ladder, surface stack, in-family CTA, type pair density, Showcase visual QA) are answered in [Theme Quality](./juice-theme-quality.md), not by role-bind completeness alone.

Juice still owns:

- `stack`
- `row`
- `grid`
- `gap`
- `padding`
- sizing and spacing primitives
- responsive layout behavior

The required-versus-optional `--juice-*` checklist, identity-prefix rules, and theme × role-family matrix live in the [Theme Contract](./juice-theme-contract.md). How authors consume `font` / `fontSize` versus those theme body and heading defaults lives in the [Typography Contract](./juice-typography-contract.md).

Visual / identity ship quality lives in [Theme Quality](./juice-theme-quality.md). This page keeps how-to detail.

Do not treat the role lists below as a second source of truth.

## Current theme model

Juice 1.0 themes are CSS. Use the published core stylesheet with a shipped theme or with CSS owned by your app. Config-driven branding and the workspace YAML generator remain **Draft / Post-v1**. The npm package ships the compiled CSS and assets. See the [public contract](./juice-public-contract.md#post-v1-generator-and-branding-config) for the release boundary.

### 1. Library-owned themes

These live in:

```text
libraries/juice/src/themes/<id>/
```

They can be authored manually and discovered by the Juice build. Shipped today: `aquaflux`, `kiwipress`, `citrusmint`, `tide`, `retro-afterburn`, `retro-arcade-glow`, `retro-boardwalk`, `retro-denim-dial`, `retro-forest-radio`, `retro-orchard-club`, `retro-poolside-pop`, `retro-signal-garden`, `retro-sunset-motel`, and `retro-violet-parlor`.

Each retro theme is its own `src/themes/<id>/<id>.scss` entrypoint (compiled to `dist/themes/<id>.css`), not a single `retro.css` bundle. Remaining drafts live under `src/themes/_draft/` (currently blush).

### 2. App-owned themes

Keep product-specific theme CSS in the consuming app. Import the core stylesheet before the theme in your app entry:

```ts
import "@citrusworx/juiceui/styles";
import "./harbor-theme.css";
```

Scope identity and component role bindings to the same `theme` value you put on the app root. This starter shows one surface role and leaves layout and responsive behavior to Juice:

```css
[theme="harbor"] {
  --harbor-page: #f4f0e8;
  --harbor-ink: #211c1b;
  --harbor-surface: #fffdf8;
  --juice-surface-soft-bg: var(--harbor-surface);
  background-color: var(--harbor-page);
  color: var(--harbor-ink);
  font-family: system-ui, sans-serif;
}
```

```html
<main theme="harbor" stack gap="1" padding="comfortable">
  <h1>Harbor Press</h1>
  <section surfaceTone="soft">Independent publishing</section>
</main>
```

Use the [required and optional role list](./juice-theme-contract.md) to extend this starter for the components you use. Follow the full bind checklist for a theme that ships with Juice.

## Theme responsibilities

A healthy Juice theme should own:

- page atmosphere
- text and heading color relationships
- body and display font choices
- optional font-role variants
- default surface tone
- form/control tone
- named surfaces for authored brand moments
- accordion chrome roles (`--juice-accordion-*`, bound from theme identity tokens)
- tabs chrome roles (`--juice-tabs-*`, bound from theme identity tokens)
- modal chrome roles (`--juice-modal-*`, bound from theme identity tokens)
- drawer chrome roles (`--juice-drawer-*`, bound from theme identity tokens)
- toast chrome roles (`--juice-toast-*`, bound from theme identity tokens)
- banner chrome roles (`--juice-banner-*`, bound from theme identity tokens)
- popover chrome roles (`--juice-popover-*`, bound from theme identity tokens)
- tooltip chrome roles (`--juice-tooltip-*`, bound from theme identity tokens)
- combobox chrome roles (`--juice-combobox-*`, bound from theme identity tokens)
- menu chrome roles (`--juice-menu-*`, bound from theme identity tokens)
- switch chrome roles (`--juice-switch-*`, bound from theme identity tokens)
- slider chrome roles (`--juice-slider-*`, bound from theme identity tokens)
- checkbox chrome roles (`--juice-checkbox-*`, bound from theme identity tokens)
- radio chrome roles (`--juice-radio-*`, bound from theme identity tokens)
- breadcrumb chrome roles (`--juice-breadcrumb-*`, bound from theme identity tokens)
- progress chrome roles (`--juice-progress-*`, bound from theme identity tokens)
- pagination chrome roles (`--juice-pagination-*`, bound from theme identity tokens)
- disclosure chrome roles (`--juice-disclosure-*`, bound from theme identity tokens)
- spinner chrome roles (`--juice-spinner-*`, bound from theme identity tokens)
- wizard chrome roles (`--juice-wizard-*`, bound from theme identity tokens)
- surface tone and border strength roles (`--juice-surface-*`, `--juice-border-strength-*`)

Themes should not own:

- layout primitives
- responsive rules
- app state
- feature behavior

## Required config shape

This section and the YAML examples below describe **Draft / Post-v1** workspace tooling. A CSS theme in an npm consumer needs no YAML file. Canonical generator fields are listed in the [Theme Contract](./juice-theme-contract.md). The workspace generator currently expects a config object with at least:

```yaml
id: mytheme
name: My Theme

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

Optional sections:

- `selector`
- `summary`
- `philosophy`
- `recommended_use_cases`
- `authoring_rules`
- `typography.variants`
- `named_surfaces`

## Typography variants

This is a current library capability that older docs did not cover well.

Themes can define additional font roles under `typography.variants`.

Example:

```yaml
typography:
  body:
    family: '"noto-sans"'
    fallback: sans-serif
  heading:
    family: '"citrus-gothic"'
    fallback: sans-serif
  variants:
    body_condensed:
      family: '"noto-sans-condensed"'
      fallback: sans-serif
    display_shadow:
      family: '"citrus-gothic-shadow"'
      fallback: sans-serif
```

The generator emits CSS variables like:

- `--jx-body-font`
- `--jx-heading-font`
- `--jx-font-body-condensed`
- `--jx-font-display-shadow`

Juice itself does not guess how your app should use these extra roles. The app or theme-specific selectors decide that.

## Named surfaces

Themes can define named surfaces that build on Juice's structural hooks.

Example:

```yaml
named_surfaces:
  - name: bw-stage
    purpose: High-contrast marquee surface for hero moments.
    background: "linear-gradient(135deg, #111 0%, #333 100%)"
    color: "rgba(255, 255, 255, 0.92)"
    border: "rgba(255, 255, 255, 0.12)"
```

That surface can then be used in markup like:

```html
<section hero surface="bw-stage">...</section>
```

This is the right relationship:

- Juice gives you `[hero]`, `[card]`, `[panel]`, `[cta]`
- the theme gives those surfaces brand identity
- named surfaces let the theme expose specific branded recipes without inventing a parallel layout system

## Generator usage

Run these examples from the WebEngine Yarn workspace. `generate:themes` belongs to the source checkout.

Generate library themes:

```bash
yarn workspace @citrusworx/juiceui generate:themes
```

Generate an app-owned theme:

```bash
yarn workspace @citrusworx/juiceui generate:themes \
  --config ../../apps/miamakes/front/juice.theme.yaml \
  --css-out ../../apps/miamakes/front/src/generated/miamakes-theme.css \
  --yaml-out ../../apps/miamakes/front/src/generated/miamakes-theme.yaml
```

When using `--config`, `--css-out` is required. `--yaml-out` is optional but recommended when the app wants a committed generated contract alongside the CSS.

## What the generator writes

The generated stylesheet currently defines:

- page variables
- text variables
- accent variables
- surface variables
- body and heading font variables
- optional typography variant variables
- semantic defaults for elements like `section`, `article`, `nav`, `footer`, and `form`
- base treatments for `[hero]`, `[card]`, `[panel]`, `[cta]`, `[badge]`, and `[stat]`
- accordion chrome role bindings (`--jx-trigger` / `--juice-accordion-*`) and surface-control paint for `[accordion-item]`
- tabs chrome role bindings (`--jx-tabs-*` / `--juice-tabs-*`) and tab-trigger CTA overrides for `[tabs-list]` / `[tab]`
- modal chrome role bindings (`--jx-modal-*` / `--juice-modal-*`) and close-button CTA overrides for `[modal-close]`
- drawer chrome role bindings (`--jx-drawer-*` / `--juice-drawer-*`) and close-button CTA overrides for `[drawer-close]`
- toast chrome role bindings (`--jx-toast-*` / `--juice-toast-*`) and close-button CTA overrides for `[toast-close]`
- banner chrome role bindings (`--jx-banner-*` / `--juice-banner-*`) and close-button CTA overrides for `[banner-close]`
- popover chrome role bindings (`--jx-popover-*` / `--juice-popover-*`) and close-button CTA overrides for `[popover-close]`
- tooltip chrome role bindings (`--jx-tooltip-*` / `--juice-tooltip-*`) for `[tooltip-root]` / `[tooltip-panel]`
- combobox chrome role bindings (`--jx-combobox-*` / `--juice-combobox-*`) and trigger CTA overrides for `[combobox-trigger]`
- menu chrome role bindings (`--jx-menu-*` / `--juice-menu-*`) and opener CTA overrides for `[menu-button]`
- switch chrome role bindings (`--jx-switch-*` / `--juice-switch-*`) and track CTA overrides for `[switch]`
- slider chrome role bindings (`--jx-slider-*` / `--juice-slider-*`) and thumb CTA overrides for `[slider-thumb]`
- checkbox chrome role bindings (`--jx-checkbox-*` / `--juice-checkbox-*`) and box CTA overrides for `[checkbox]`
- radio chrome role bindings (`--jx-radio-*` / `--juice-radio-*`) and disc CTA overrides for `[radio]`
- breadcrumb chrome role bindings (`--jx-breadcrumb-*` / `--juice-breadcrumb-*`) and link ink overrides for `[breadcrumb]` / `[breadcrumb-link]`
- progress chrome role bindings (`--jx-progress-*` / `--juice-progress-*`) and fill overrides for `[progress]` / `[progress-fill]`
- pagination chrome role bindings (`--jx-pagination-*` / `--juice-pagination-*`) and control overrides for `[pagination]` / `[pagination-link]`
- disclosure chrome role bindings (`--jx-disclosure-*` / `--juice-disclosure-*`) and trigger overrides for `[disclosure]` / `[disclosure-trigger]`
- spinner chrome role bindings (`--jx-spinner-*` / `--juice-spinner-*`) and ring overrides for `[spinner]` / `[spinner-label]`
- wizard chrome role bindings (`--jx-wizard-*` / `--juice-wizard-*`) for `[wizard-shell]` / rails / step indicators
- surface tone role bindings (`--juice-surface-soft-*` / `--juice-surface-strong-*` / `--juice-surface-muted-*`) from existing `--jx-surface*` tokens
- optional rules for `named_surfaces`

## Accordion chrome roles

Library themes bind the shared accordion contract so `[accordion-item]` paint is theme-agnostic in `accordion.scss`. Required core names (`trigger`, `trigger-hover`, `trigger-open`, `chevron`, `panel-rule`, `focus-ring`) and optional hooks (`item-border`, `item-border-open`, `trigger-accent`, `panel`, `open-glow`, `chevron-size` / `chevron-weight`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-trigger`, `--kw-trigger`, `--cm-trigger`, `--tide-trigger`, …). App-owned generated themes use `--jx-trigger` and bind `--juice-accordion-*` from existing `--jx-*` surface/accent tokens.

Do not invent a new hue family just for accordion chrome, and do not retint Aquaflux toward teal. Aquaflux keeps surface triggers (not the CTA button gradient).

KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles the same way.

**Tide** (`src/themes/tide/`) follows the same role contract with `--tide-*` aliases and binds the optional border / accent / panel / glow hooks for dark FAQ pill chrome. Chrome pigments lean on **lagoon** (hue 180) mixed with teal steps so borders and chevrons read cooler and deeper than `teal-500`, without using Aquaflux blue/purple.

The FAQ column uses `--tide-measure: 45rem` (~720px) on `[tide-card]` and `main > header`. It is a dark product theme that consumes the teal token family.

Import `@citrusworx/juiceui/styles/themes/tide` (or `dist/themes/tide.css` from a local Juice build). YAML-only drafts (for example blush) still do not emit CSS; package `exports` block `@citrusworx/juiceui/themes/_draft/*`.

Demo after installing the package, or after `yarn workspace @citrusworx/juiceui build`:

```html
<link rel="stylesheet" href="libraries/juice/dist/index.css">
<link rel="stylesheet" href="libraries/juice/dist/themes/tide.css">
<body theme="tide">
```

A markup sketch lives at `libraries/juice/src/templates/html/tide-faq/index.html` (parallel to `aquaflux-faq`). Open that file after a local Juice build.

Accordion wrappers (`[accordion]`) are structural. Group FAQ stacks in a named surface or card/panel rather than relying on default `section` paint.

## Tabs chrome roles

Library themes bind the shared tabs contract so `[tabs]` / `[tabs-list]` / `[tab]` paint is theme-agnostic in `tabs.scss`. Required core names (`trigger`, `trigger-hover`, `trigger-active`, `text`, `text-hover`, `text-active`, `indicator`, `list-rule`, `focus-ring`) and optional hooks (`panel`, `panel-rule`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-tabs-*`, `--kw-tabs-*`, `--cm-tabs-*`, `--tide-tabs-*`, …). App-owned generated themes use `--jx-tabs-*` and bind `--juice-tabs-*` from existing `--jx-*` surface/text/accent tokens.

Do not invent a new hue family just for tabs chrome. Triggers are surface/text controls, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles under `[tabs-list]` and `[tab]` the same way.

Selection paint uses Juice `[active]` and `aria-selected="true"` together. Visible vs hidden panels use the native `hidden` attribute; do not use `content="active"` or `content="hidden"` for panel state.

`[tabs]` wrappers are structural. Put the widget in a named surface or card/panel when the page needs a chrome background; do not rely on default `section` paint.

## Modal chrome roles

Library themes bind the shared modal contract so `[modal-overlay]` / `[modal]` / `[modal-close]` paint is theme-agnostic in `modal.scss`. Required core names (`overlay`, `panel`, `panel-border`, `panel-shadow`, `close`, `close-color`, `close-hover`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-modal-*`, `--kw-modal-*`, `--cm-modal-*`, `--tide-modal-*`, …). App-owned generated themes use `--jx-modal-*` and bind `--juice-modal-*` from existing `--jx-*` surface/page/text tokens.

Do not invent a new hue family just for modal chrome. Close is a surface/text control, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles on `[modal-close]` the same way.

`[modal-overlay]` is a dialog scrim. It is not the surface `overlay="frost|tint"` utility. Optional `surfaceTone` on `[modal]` is allowed; do not force it. Closed vs open uses the native `hidden` attribute so static open markup demos stay visible. Openers pair through `aria-controls`. The dialog runtime auto-enhances that markup — see [Modal Runtime](./juice-modal-runtime.md).

Tide must bind a dark scrim and dark panel (`--tide-page` / `--tide-surface-strong`), not a white glass dialog.

## Drawer chrome roles

Library themes bind the shared drawer contract so `[drawer-overlay]` / `[drawer]` / `[drawer-close]` paint is theme-agnostic in `drawer.scss`. Required core names (`overlay`, `panel`, `panel-border`, `panel-shadow`, `close`, `close-color`, `close-hover`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-drawer-*`, `--kw-drawer-*`, `--cm-drawer-*`, `--tide-drawer-*`, …). App-owned generated themes use `--jx-drawer-*` and bind `--juice-drawer-*` from existing `--jx-*` surface/page/text tokens.

Do not invent a new hue family just for drawer chrome. Close is a surface/text control, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles on `[drawer-close]` the same way.

`[drawer-overlay]` is a drawer scrim. It is not the surface `overlay="frost|tint"` utility.

Optional `surfaceTone` on `[drawer]` is allowed; do not force it. Closed vs open uses the native `hidden` attribute so static open markup demos stay visible.

Edge is `[drawer]` / `[drawer="right"]` / `[drawer="left"]` (default right). Optional width is `[drawer-size="sm|lg"]`.

Openers pair through `aria-controls`. The dialog runtime auto-enhances that markup — see [Drawer Runtime](./juice-drawer-runtime.md).

Tide must bind a dark scrim and dark panel (`--tide-page` / `--tide-surface-strong`), not a white glass drawer.

## Toast chrome roles

Library themes bind the shared toast contract so `[toast-region]` / `[toast]` / `[toast-close]` paint is theme-agnostic in `toast.scss`.

Required core names (`panel`, `panel-border`, `panel-shadow`, `ink`, `close`, `close-color`, `close-hover`, `focus-ring`, plus `success` / `success-soft`, `error` / `error-soft`, `info` / `info-soft`, `warning` / `warning-soft`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-toast-*`, `--kw-toast-*`, `--cm-toast-*`, `--tide-toast-*`, …). App-owned generated themes use `--jx-toast-*` and bind `--juice-toast-*` from existing `--jx-*` surface/page/text/accent tokens.

Do not invent a new hue family just for toast chrome. Status remaps those identity tokens (accent, warm, page-deep, secondary) for a left accent bar plus optional soft panel tint.

Close is a surface/text control, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles on `[toast-close]` the same way.

`[toast-region]` is a non-modal stack. It is not a dialog overlay, not a modal/drawer scrim, and not the surface `overlay="frost|tint"` utility.

Optional `surfaceTone` on `[toast]` is allowed; do not force it. The region stays in the DOM.

Closed vs open for an individual `[toast]` uses the native `hidden` attribute so static open markup demos stay visible. Region position is `[toast-region]` / `[toast-region="top-right"]` (default), `"top-left"`, `"bottom-right"`, `"bottom-left"`.

Status is bare `[toast]` (neutral) or `[toast="success|error|info|warning"]`. The toast runtime auto-enhances that markup (`show` / `dismiss`, `[toast-close]`, `toast-duration`) — see [Toast Runtime](./juice-toast-runtime.md).

Tide must bind a dark panel (`--tide-surface-strong`), not a white glass toast.

## Banner chrome roles

Library themes bind the shared banner contract so `[banner]` / `[banner-close]` paint is theme-agnostic in `banner.scss`. Required names (`panel`, `panel-border`, `ink`, `close`, `close-color`, `close-hover`, `focus-ring`, plus `success` / `success-soft`, `error` / `error-soft`, `info` / `info-soft`, `warning` / `warning-soft`) are listed in the [Theme Contract](./juice-theme-contract.md).

There is no panel-shadow role.

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-banner-*`, `--kw-banner-*`, `--cm-banner-*`, `--tide-banner-*`, …). App-owned generated themes use `--jx-banner-*` and bind `--juice-banner-*` from existing `--jx-*` surface/page/text/accent tokens.

Do not invent a new hue family just for banner chrome. Status remaps those identity tokens (accent, warm, page-deep, secondary) for a left accent bar plus optional soft panel tint.

Close is a surface/text control, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles on `[banner-close]` the same way.

Banner is an inline alert / callout. It is not a toast stack, not a dialog overlay, and not the surface `overlay="frost|tint"` utility.

Optional `surfaceTone` on `[banner]` is allowed; do not force it. Closed vs open uses the native `hidden` attribute so static open markup demos stay visible.

Layout is `[banner]` / `[banner="full"]`. Status is optional `[banner-tone="info|success|warning|error"]` (bare `[banner]` is neutral).

The banner runtime auto-enhances that markup (`show` / `dismiss`, `[banner-close]`, optional `banner-persist`) — see [Banner Runtime](./juice-banner-runtime.md).

Tide must bind a dark panel (`--tide-surface-strong`), not a white glass banner.

## Popover chrome roles

Library themes bind the shared popover contract so `[popover-root]` / `[popover-panel]` / `[popover-close]` paint is theme-agnostic in `popover.scss`. Required core names (`panel`, `panel-border`, `panel-shadow`, `ink`, `close`, `close-color`, `close-hover`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-popover-*`, `--kw-popover-*`, `--cm-popover-*`, `--tide-popover-*`, …). App-owned generated themes use `--jx-popover-*` and bind `--juice-popover-*` from existing `--jx-*` surface/page/text tokens.

Do not invent a new hue family just for popover chrome. Close is a surface/text control, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles on `[popover-close]` the same way.

This is Juice chrome, not the native HTML Popover API — never use a bare `popover` attribute for the panel. `[popover-root]` is an anchored positioning wrapper.

It is not a dialog overlay, not a drawer, not a toast stack, and not the surface `overlay="frost|tint"` utility. Optional `surfaceTone` on `[popover-panel]` is allowed; do not force it.

Closed vs open uses the native `hidden` attribute on `[popover-root]`. Placement is `[popover-root]` / `[popover-root="bottom"]` (default), `"top"`, `"left"`, `"right"`.

The popover runtime auto-enhances that markup (open/close, Escape, outside click, Tab trap, one-axis flip) — see [Popover Runtime](./juice-popover-runtime.md).

Tide must bind a dark panel (`--tide-surface-strong`), not a white glass popover.

## Tooltip chrome roles

Library themes bind the shared tooltip contract so `[tooltip-root]` / `[tooltip-panel]` paint is theme-agnostic in `tooltip.scss`. Required core names (`panel`, `panel-border`, `panel-shadow`, `ink`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-tooltip-*`, `--kw-tooltip-*`, `--cm-tooltip-*`, `--tide-tooltip-*`, …). App-owned generated themes use `--jx-tooltip-*` and bind `--juice-tooltip-*` from existing `--jx-*` surface/page/text tokens. Do not invent a new hue family just for tooltip chrome. There is no close button and no status variant.

This is Juice chrome, not the native HTML `title` attribute — do not restyle or replace `title`. The surface is `[tooltip-panel]`; do not use a bare `[tooltip]` attribute.

Tooltip is a thin cousin of popover: hover/focus only, no interactive content, no focus trap. It is not a popover, not a dialog overlay, not a drawer, not a toast stack, and not the surface `overlay="frost|tint"` utility.

Optional `surfaceTone` on `[tooltip-panel]` is allowed; do not force it. Closed vs open uses the native `hidden` attribute on `[tooltip-root]`.

Placement is `[tooltip-root]` / `[tooltip-root="top"]` (default), `"bottom"`, `"left"`, `"right"`. Core CSS paints the root at z-index **1060** (slightly above popover 1050, below toast 1100).

The tooltip runtime auto-enhances that markup (`show` / `hide`, Escape, one-axis flip) — see [Tooltip Runtime](./juice-tooltip-runtime.md).

Tide must bind a dark tip (`--tide-surface-strong`), not a white glass tooltip.

## Combobox chrome roles

Library themes bind the shared combobox contract so `[combobox]` / `[combobox-input]` / `[combobox-list]` / `[combobox-option]` paint is theme-agnostic in `combobox.scss`.

Required names (`input`, `input-border`, `input-ink`, `list`, `list-border`, `list-shadow`, `option`, `option-hover`, `option-selected`, `option-ink`, `trigger`, `trigger-ink`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-combobox-*`, `--kw-combobox-*`, `--cm-combobox-*`, `--tide-combobox-*`, …). App-owned generated themes use `--jx-combobox-*` and bind `--juice-combobox-*` from existing `--jx-*` surface/page/text tokens.

Do not invent a new hue family just for combobox chrome. Trigger is a surface/text control, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles on `[combobox-trigger]` the same way.

This is Juice chrome, not a native `<select>` restyle — do not restyle or replace `<select>`. Combobox is an input + listbox popup.

Use role in markup; attrs own Juice structure (`[combobox]`, `[combobox-input]`, optional `[combobox-trigger]`, `[combobox-list]`, `[combobox-option]`). It is not a popover, not a tooltip, not a dialog overlay, and not the surface `overlay="frost|tint"` utility.

Optional `surfaceTone` on `[combobox-list]` is allowed; do not force it. Closed vs open uses the native `hidden` attribute on `[combobox-list]`.

Core CSS paints the list at z-index **1050** (same band as popover). The combobox runtime auto-enhances that markup (`open` / `close` / `toggle` / `select`, filter, keyboard) — see [Combobox Runtime](./juice-combobox-runtime.md).

Tide must bind a dark field and dark list (`--tide-surface-strong`), not a white glass combobox.

## Menu chrome roles

Library themes bind the shared menu contract so `[menu-root]` / `[menu]` / `[menuitem]` paint is theme-agnostic in `menu.scss`. Required names (`panel`, `panel-border`, `panel-shadow`, `ink`, `item`, `item-hover`, `item-active`, `separator`, `focus-ring`, `opener`, `opener-ink`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-menu-*`, `--kw-menu-*`, `--cm-menu-*`, `--tide-menu-*`, …). App-owned generated themes use `--jx-menu-*` and bind `--juice-menu-*` from existing `--jx-*` surface/page/text tokens.

Do not invent a new hue family just for menu chrome. `[menu-button]` is a surface/text control, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles on `[menu-button]` the same way.

This is Juice chrome for the APG Menu Button pattern — an opener toggles a menu of menuitems. It is not a popover, not a combobox, not a native `<select>` restyle, and not a menubar or context menu.

A boolean `[menu]` attribute is fine (no HTML global `menu` attr; unlike `popover=""` it has no platform behavior). Do not use the HTML `<menu>` element.

Use role in markup; attrs own Juice structure (`[menu-root]`, optional `[menu-button]`, `[menu]`, `[menuitem]`, optional `[menu-separator]` / `[menu-label]`). Do not style bare `[role="menu"]`.

Optional `surfaceTone` on `[menu]` is allowed; do not force it. Closed vs open uses the native `hidden` attribute on `[menu]` (not the root).

Placement is `[menu-root]` / `[menu-root="bottom"]` (default), `"top"`, `"left"`, `"right"` — CSS-absolute under the opener; no Floating UI. Core CSS paints the panel at z-index **1050** (same band as popover).

The menu runtime auto-enhances that markup (`open` / `close` / `toggle` / `select`, roving tabindex, Escape with popover) — see [Menu Runtime](./juice-menu-runtime.md).

Tide must bind a dark panel (`--tide-surface-strong`), not a white glass menu.

## Switch chrome roles

Library themes bind the shared switch contract so `[switch]` paint is theme-agnostic in `switch.scss`. Required names (`track`, `track-checked`, `thumb`, `thumb-checked`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-switch-*`, `--kw-switch-*`, `--cm-switch-*`, `--tide-switch-*`, …). App-owned generated themes use `--jx-switch-*` and bind `--juice-switch-*` from existing `--jx-*` surface/page/accent tokens.

Do not invent a new hue family just for switch chrome. `[switch]` is a surface track, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles on `[switch]` the same way.

This is Juice chrome for the APG Switch pattern — a toggle with `role="switch"` and `aria-checked`. It is not a form checkbox as the only story, not a native `<input type="checkbox">` restyle as the only story, and not a menu `menuitemcheckbox`.

A boolean `[switch]` attribute is fine (no HTML global `switch` attr). Primary host is `<button type="button" switch>`; a checkbox-backed host is allowed (`:checked` paints that path).

Track and thumb are CSS pseudo-elements on `[switch]`; there are no child part attrs. Do not style bare `[role="switch"]`.

Checked paint for static demos is `aria-checked="true"`. Inline control — no overlay z-index.

The switch runtime auto-enhances that markup (`toggle` / `check` / `uncheck` / `setChecked`, binary `aria-checked`, no tri-state) — see [Switch Runtime](./juice-switch-runtime.md).

Tide must bind a dark track (`--tide-surface-muted`), not a white pill.

## Slider chrome roles

Library themes bind the shared slider contract so `[slider]` / `[slider-fill]` / `[slider-thumb]` paint is theme-agnostic in `slider.scss`. Required names (`track`, `track-border`, `fill`, `thumb`, `thumb-border`, `thumb-shadow`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-slider-*`, `--kw-slider-*`, `--cm-slider-*`, `--tide-slider-*`, …). App-owned generated themes use `--jx-slider-*` and bind `--juice-slider-*` from existing `--jx-*` surface/page/accent tokens.

Do not invent a new hue family just for slider chrome. `[slider-thumb]` is a surface control, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles on `[slider-thumb]` the same way.

This is Juice chrome for the APG Slider pattern — a horizontal slider with a real thumb child. It is not a native `<input type="range">` restyle as the only story, not a progress meter, and not a scrollbar.

A boolean `[slider]` attribute is fine (no HTML global `slider` attr); `slider="horizontal"` is the same story. `slider="vertical"` is later and is not painted.

`[slider]` is the track host. There is no `[slider-track]` child.

Do not style bare `[role="slider"]`. Integer `aria-valuenow` 0–100 (min/max omitted or `0` / `100`) paints the fill and thumb, on the host or on `[slider-thumb]` (the thumb wins).

Other ranges use the structural `--juice-slider-ratio` paint hook on `[slider]` (not a theme role, not an author attribute). Inline control — no overlay z-index.

The slider runtime auto-enhances that markup (`setValue` / `getValue` / `increment` / `decrement`, `role="slider"` on `[slider-thumb]`, `--juice-slider-ratio` on the host) — see [Slider Runtime](./juice-slider-runtime.md).

Tide must bind a dark track (`--tide-surface-muted`), not a white groove. The thumb stays `--tide-heading`, not the page color.

## Checkbox chrome roles

Library themes bind the shared checkbox contract so `[checkbox]` paint is theme-agnostic in `checkbox.scss`. Required names (`control`, `control-checked`, `border`, `border-checked`, `mark`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-checkbox-*`, `--kw-checkbox-*`, `--cm-checkbox-*`, `--tide-checkbox-*`, …). App-owned generated themes use `--jx-checkbox-*` and bind `--juice-checkbox-*` from existing `--jx-*` surface/page/accent tokens.

Do not invent a new hue family just for checkbox chrome. `[checkbox]` is a surface box, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles on `[checkbox]` the same way.

This is Juice chrome for the APG Checkbox pattern — a binary check with `aria-checked`. It is not `[switch]`, not a native `<input type="checkbox">` restyle as the only story, and not a menu `menuitemcheckbox`.

A boolean `[checkbox]` attribute is fine (no HTML global `checkbox` attr). Primary host is `<button type="button" checkbox>`; a native checkbox host is allowed (`:checked` paints that path).

The box is the host and the checkmark is `::after`. Do not style bare `[role="checkbox"]`.

Checked paint for static demos is `aria-checked="true"`. v1 does not paint `aria-checked="mixed"`. There is no ink role — labels sit beside the control.

Inline control — no overlay z-index. The checkbox runtime auto-enhances that markup (`toggle` / `check` / `uncheck` / `setChecked`, binary `aria-checked`, no tri-state) — see [Checkbox Runtime](./juice-checkbox-runtime.md).

Tide must bind a dark box (`--tide-surface-strong`), not a white square. The checkmark stays `--tide-heading`, not the page color.

## Radio chrome roles

Library themes bind the shared radio contract so `[radio]` paint is theme-agnostic in `radio.scss`. Required names (`control`, `control-checked`, `border`, `border-checked`, `mark`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-radio-*`, `--kw-radio-*`, `--cm-radio-*`, `--tide-radio-*`, …). App-owned generated themes use `--jx-radio-*` and bind `--juice-radio-*` from existing `--jx-*` surface/page/accent tokens.

Do not invent a new hue family just for radio chrome. `[radio]` is a surface disc, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` CTA styles on `[radio]` the same way.

This is Juice chrome for the APG Radio pattern — one option in a radiogroup. It is not `[switch]`, not `[checkbox]`, and not a native `<input type="radio">` restyle as the only story.

A boolean `[radio]` attribute is fine (no HTML global `radio` attr). Primary host is `<button type="button" radio>`; a native radio host is allowed (`:checked` paints that path).

`[radiogroup]` is the group root and is layout only: no `--juice-radiogroup-*` roles. Authors use `stack` / `row` / `gap`.

The disc is the host and the dot is `::after`. Do not style bare `[role="radio"]` or `[role="radiogroup"]`.

Checked paint for static demos is `aria-checked="true"`. There is no ink role — labels sit beside the option.

Inline control — no overlay z-index. The radio runtime auto-enhances exclusive selection and arrow-key keyboard inside `[radiogroup]` (`select` / `getChecked`, roving tabindex; orphans outside the group are ignored) — see [Radio Runtime](./juice-radio-runtime.md).

Tide must bind a dark disc (`--tide-surface-strong`), not a white ring. The dot stays `--tide-accent`, not the page color.

## Breadcrumb chrome roles

Library themes bind the shared breadcrumb contract so `[breadcrumb]` / `[breadcrumb-item]` / `[breadcrumb-link]` paint is theme-agnostic in `breadcrumb.scss`. Required names (`ink`, `ink-current`, `ink-hover`, `separator`, `focus-ring`, `surface`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-breadcrumb-*`, `--kw-breadcrumb-*`, `--cm-breadcrumb-*`, `--tide-breadcrumb-*`, …). App-owned generated themes use `--jx-breadcrumb-*` and bind `--juice-breadcrumb-*` from existing `--jx-*` text / heading / accent / border tokens.

Do not invent a new hue family just for breadcrumb chrome. Crumb links are ink, not the CTA button gradient: Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic link and `nav` bar styles on `[breadcrumb]` the same way.

`surface` stays `transparent` so the trail is inline; rebind it to a surface token when crumbs sit on a bar.

This is Juice chrome for an APG-inspired Breadcrumb trail. It is not the site `[nav]` / navigation runtime, not `nav[type="breadcrumb"]` (that older layout pattern stays in `nav.scss`), not tabs, not the wizard step tracker, and not pagination.

A boolean `[breadcrumb]` attribute is fine (no HTML global `breadcrumb` attr). The root is `<nav breadcrumb>` or `<ol breadcrumb>`.

`[breadcrumb-item]` is one crumb. Anchors inside the trail are enough; `[breadcrumb-link]` is optional.

The separator is `::after` on every item except the last (a decorative chevron). `[breadcrumb-separator]` is optional and suppresses that chevron.

Do not style bare `[aria-current="page"]`. Current-page paint is `aria-current="page"` on the last item or its link.

Inline nav chrome — no overlay z-index. The breadcrumb runtime auto-enhances that markup (`sync` / `setCurrent`, a single `aria-current="page"`, light landmark labeling; `<ol breadcrumb>` stays a list) — see [Breadcrumb Runtime](./juice-breadcrumb-runtime.md).

Tide keeps a dark inline trail: ink is `--tide-text-muted`, current is `--tide-heading`, and surface stays `transparent` (not a light bar).

## Progress chrome roles

Library themes bind the shared progress contract so `[progress]` / `[progress-fill]` / `[progress-label]` paint is theme-agnostic in `progress.scss`. Required names (`track`, `track-border`, `fill`, `ink`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-progress-*`, `--kw-progress-*`, `--cm-progress-*`, `--tide-progress-*`, …). App-owned generated themes use `--jx-progress-*` and bind `--juice-progress-*` from existing `--jx-*` surface/page/text/accent tokens.

Do not invent a new hue family just for progress chrome. The fill is accent (Citrusmint uses heading, same as slider fill), not the CTA button gradient.

Ink is text. Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `div` fills on `[progress]` / `[progress-fill]` the same way.

This is Juice chrome for an APG-inspired Progressbar. It is not a slider, not a spinner-only loader, and not a native `<progress>` restyle as the only story.

A boolean `[progress]` attribute is fine (no HTML global `progress` attr). `[progress]` is an attribute selector, not the type selector `progress`.

Authors write `<div progress>`, not `<progress>`. `[progress-fill]` is the filled portion.

`[progress-label]` is optional ink. Do not style bare `[role="progressbar"]`.

Determinate paint is integer `aria-valuenow` 0–100 on the host (min/max omitted or `0` / `100`). Other ranges use the structural `--juice-progress-ratio` paint hook (not a theme role).

Missing `aria-valuenow` is an empty determinate bar. Indeterminate is `progress="indeterminate"` only; CSS slides the fill and `prefers-reduced-motion` stops that animation.

The host is usually not focusable. Inline status chrome — no overlay z-index.

The progress runtime auto-enhances that markup (`setValue` / `getValue` / `setIndeterminate`, `role="progressbar"`, `--juice-progress-ratio`; `aria-valuenow` is omitted while indeterminate) — see [Progress Runtime](./juice-progress-runtime.md).

Tide must bind a dark track (`--tide-surface-muted`), not a white groove. The fill stays `--tide-accent`, not the page color.

## Pagination chrome roles

Library themes bind the shared pagination contract so `[pagination]` / `[pagination-link]` / `[pagination-prev]` / `[pagination-next]` paint is theme-agnostic in `pagination.scss`. Required names (`surface`, `surface-hover`, `surface-current`, `ink`, `ink-hover`, `ink-current`, `ink-disabled`, `border`, `focus-ring`, `ellipsis`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-pagination-*`, `--kw-pagination-*`, `--cm-pagination-*`, `--tide-pagination-*`, …). App-owned generated themes use `--jx-pagination-*` and bind `--juice-pagination-*` from existing `--jx-*` surface/page/text/accent tokens.

Do not invent a new hue family just for pagination chrome. Idle page controls are surfaces, not the CTA button gradient.

The current page is accent (Citrusmint uses heading, same as slider fill). Ink on that fill is page text (generated themes use inverse text).

Disabled ink is muted. Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic link and button fills on `[pagination]` the same way.

The trail stays transparent; `surface` is the control, not a bar.

This is Juice chrome for an APG-inspired Pagination control. It is not the site `[nav]` / navigation runtime, not `nav[type="pagination"]` (that older layout pattern stays in `nav.scss`), not a breadcrumb, not tabs, and not the wizard step tracker.

A boolean `[pagination]` attribute is fine (no HTML global `pagination` attr). The root is `<nav pagination>` or `<ol pagination>`.

`[pagination-item]` is one cell. Anchors and buttons inside the control are enough; `[pagination-link]` is optional.

`[pagination-prev]` and `[pagination-next]` mark those controls. `[pagination-ellipsis]` is an optional gap marker.

`[pagination-status]` is optional ink. Do not style bare `[aria-current="page"]`.

Current-page paint is `aria-current="page"` on the control or its item. Disabled paint is `aria-disabled="true"`, native `disabled`, or `[disabled]`.

Inline nav chrome — no overlay z-index. The pagination runtime auto-enhances that markup (`sync` / `setCurrent`, one `aria-current="page"`, prev/next disabled at inferable ends, Arrow / Home / End among enabled controls; `<ol pagination>` stays a list) — see [Pagination Runtime](./juice-pagination-runtime.md).

Pagination is the nineteenth Emerging auto-enhance runtime.

Tide must bind dark chips (`--tide-surface-strong`), not a light bar and not `--tide-page`. Current fill stays `--tide-accent`. Ink on that fill stays `--tide-heading`.

## Disclosure chrome roles

Library themes bind the shared disclosure contract so `[disclosure]` / `[disclosure-trigger]` / `[disclosure-panel]` paint is theme-agnostic in `disclosure.scss`. Required names (`surface`, `border`, `trigger`, `trigger-hover`, `trigger-open`, `ink`, `chevron`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-disclosure-*`, `--kw-disclosure-*`, `--cm-disclosure-*`, `--tide-disclosure-*`, …). App-owned generated themes use `--jx-disclosure-*` and bind `--juice-disclosure-*` from existing `--jx-*` surface / border / text / accent tokens.

Do not invent a new hue family just for disclosure chrome. The trigger is a surface, not the CTA button gradient.

Citrusmint has no accent token: heading stands in for the chevron and focus ring. Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `button` fills on `[disclosure-trigger]` the same way.

`surface` is the panel, not a bar.

This is Juice chrome for the APG Disclosure pattern. It is not an accordion.

Accordion stays `[accordion]` / `[accordion-item]` (multi-item, multi-open). Disclosure is one trigger and one panel.

A boolean `[disclosure]` attribute is fine (no HTML global `disclosure` attr). `[disclosure-trigger]` is the button.

`[disclosure-panel]` is the controlled region. Pair the panel with `aria-controls`, or place it as the next sibling of the trigger.

Expanded paint is `aria-expanded="true"` on the trigger. The chevron is `::after` and rotates when expanded.

Do not style bare `[aria-expanded]`, `<details>`, or `<summary>`. Inline chrome — no overlay z-index.

The disclosure runtime auto-enhances that markup (`sync` / `expand` / `collapse` / `toggle`, `aria-expanded` plus native `hidden` and `aria-hidden`, orphans ignored, Escape collapses the focused or last-opened disclosure and yields to an open modal, drawer, sheet, or popover) — see [Disclosure Runtime](./juice-disclosure-runtime.md). Disclosure is the twentieth Emerging auto-enhance runtime and shipped in 0.9.2.

Tide must bind a dark panel (`--tide-surface`) and a dark trigger (`--tide-surface-strong`), not `--tide-page`.

## Spinner chrome roles

Library themes bind the shared spinner contract so `[spinner]` / `[spinner-label]` paint is theme-agnostic in `spinner.scss`. Required names (`track`, `indicator`, `ink`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-spinner-*`, `--kw-spinner-*`, `--cm-spinner-*`, `--tide-spinner-*`, …). App-owned generated themes use `--jx-spinner-*` and bind `--juice-spinner-*` from existing `--jx-*` border / text / accent tokens.

Do not invent a new hue family just for spinner chrome. The track is the border token, not the CTA button gradient.

The indicator is accent (Citrusmint uses heading, same as progress fill). Ink is text.

The host stays transparent. Aquaflux, KiwiPress, Citrusmint, Tide, and generated themes override generic `div` fills on `[spinner]` the same way.

This is Juice chrome for a standalone indeterminate busy indicator. It is not a progress bar.

Progress stays `[progress]` / `[progress-fill]` (determinate or `progress="indeterminate"`). A boolean `[spinner]` attribute is fine (no HTML global `spinner` attr, and no `<spinner>` element).

The ring is `::before` on the host. `[spinner-label]` is optional ink.

There is no `[spinner-track]` and no `[spinner-indicator]`. Do not style bare `[role="status"]` or `[aria-busy]`.

CSS owns the spin. `prefers-reduced-motion` stops that animation and leaves the indicator.

The host is usually not focusable. Inline status chrome — no overlay z-index.

The spinner runtime auto-enhances that markup (`sync` / `show` / `hide`, `role="status"` and `aria-busy` while shown, hide sets native `hidden` and clears both so a hidden spinner does not announce as busy) — see [Spinner Runtime](./juice-spinner-runtime.md). Spinner is the twenty-first Emerging auto-enhance runtime and shipped in 0.9.2.

Tide must bind a dark ring (`--tide-border`), not a white disc and not `--tide-page`. The indicator stays `--tide-accent`. Ink stays `--tide-text`.

## Select chrome roles

Library themes bind the shared select contract so `<select select>` / `[select-label]` paint is theme-agnostic in `select.scss`. Required names (`surface`, `border`, `ink`, `chevron`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-select-*`, `--kw-select-*`, `--cm-select-*`, `--tide-select-*`, …). App-owned generated themes use `--jx-select-*` and bind `--juice-select-*` from existing `--jx-*` surface / border / text / accent tokens.

Do not invent a new hue family just for select chrome. The field is a surface, not the CTA button gradient.

Surface and border match that theme's combobox input field. The chevron is accent (Citrusmint uses heading, same as disclosure chevron).

Ink is text. Focus ring is the same accent (Citrusmint uses heading).

This is Juice chrome for a styled native `<select>`. It is not a combobox.

Combobox stays `[combobox]` / `[combobox-input]` / `[combobox-list]`. A boolean `[select]` attribute is fine (no HTML global `select` attr).

The element is still `<select>`. `[select-label]` is optional ink.

There is no `[select-list]` and no `[select-option]`. The open list stays the platform popup.

The chevron is a `background-image` on the host, not `::after`. Do not restyle a bare `select`.

Do not style `[combobox]`. `[multiple]` and `size` other than `1` drop the chevron and keep the native list.

Inline field chrome — no overlay z-index. The select runtime auto-enhances that markup (`sync`, a visible label names the control when the author has not set `aria-label` or `aria-labelledby`, change and keys stay native) — see [Select Runtime](./juice-select-runtime.md).

Select is the twenty-second Emerging auto-enhance runtime and shipped in 0.9.2.

Tide must bind a dark field (`--tide-surface-strong`), not `--tide-page`. The chevron stays `--tide-accent`. Ink stays `--tide-text`.

## Input chrome roles

Library themes bind the shared input contract so `<input input>` / `[input-label]` paint is theme-agnostic in `input.scss`. Required names (`surface`, `border`, `ink`, `placeholder`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-input-*`, `--kw-input-*`, `--cm-input-*`, `--tide-input-*`, …). App-owned generated themes use `--jx-input-*` and bind `--juice-input-*` from existing `--jx-*` surface / border / text / accent tokens.

Do not invent a new hue family just for input chrome. The field is a surface, not the CTA button gradient.

Surface and border match that theme's combobox input field. Placeholder follows the ink that theme already uses on `input::placeholder`.

Ink is text. Focus ring is accent (Citrusmint uses heading).

This is Juice chrome for a styled native `<input>`. It is not a combobox and not a select.

Combobox stays `[combobox]` / `[combobox-input]` / `[combobox-list]`. Select stays `<select select>`.

A boolean `[input]` attribute is fine (no HTML global `input` attr). The element is still `<input>`.

`[input-label]` is optional ink. Text-like controls only: missing type, empty type, text, email, password, search, tel, url, and number.

Do not style checkbox, radio, range, file, date, time, datetime-local, month, week, color, hidden, button, submit, reset, or image. Do not restyle a bare `input`.

Do not style `[combobox-input]`. Inline field chrome — no overlay z-index.

Invalid, helper, and error chrome are later. The input runtime auto-enhances that markup (`sync`, a visible label names the control when the author has not set `aria-label` or `aria-labelledby`, typing, change, and keys stay native) — see [Input Runtime](./juice-input-runtime.md).

Input is the twenty-third Emerging auto-enhance runtime and shipped in 0.9.2.

Tide must bind a dark field (`--tide-surface-strong`), not `--tide-page`. Placeholder stays `--tide-text-muted`. Ink stays `--tide-text`.

## Textarea chrome roles

Library themes bind the shared textarea contract so `<textarea textarea>` / `[textarea-label]` paint is theme-agnostic in `textarea.scss`. Required names (`surface`, `border`, `ink`, `placeholder`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-textarea-*`, `--kw-textarea-*`, `--cm-textarea-*`, `--tide-textarea-*`, …). App-owned generated themes use `--jx-textarea-*` and bind `--juice-textarea-*` from existing `--jx-*` surface / border / text / accent tokens.

Do not invent a new hue family just for textarea chrome. The field is a surface, not the CTA button gradient.

Surface and border match that theme's combobox input field. Placeholder follows the ink that theme already uses on `textarea::placeholder`.

Ink is text. Focus ring is accent (Citrusmint uses heading).

This is Juice chrome for a styled native `<textarea>`. It is not an input, not a select, and not a combobox.

Input stays `<input input>`. Select stays `<select select>`.

Combobox stays `[combobox]` / `[combobox-input]` / `[combobox-list]`. A boolean `[textarea]` attribute is fine (no HTML global `textarea` attr).

The element is still `<textarea>`. `[textarea-label]` is optional ink.

Do not restyle a bare `textarea`. Do not style `[combobox-input]`.

Do not style `<input input>`. Inline field chrome — no overlay z-index.

`resize: vertical` keeps the native grip. There is no auto-grow.

Invalid, helper, and error chrome are later. The textarea runtime auto-enhances that markup (`sync`, a visible label names the control when the author has not set `aria-label` or `aria-labelledby`, typing, change, and keys stay native) — see [Textarea Runtime](./juice-textarea-runtime.md).

Textarea is the twenty-fourth Emerging auto-enhance runtime and shipped in 0.9.2.

Tide must bind a dark field (`--tide-surface-strong`), not `--tide-page`. Placeholder stays `--tide-text-muted`. Ink stays `--tide-text`.

## Field chrome roles

Library themes bind the shared field contract so `[field]` / `[field-label]` / `[field-help]` / `[field-error]` paint is theme-agnostic in `field.scss`. Required names (`surface`, `gap`, `label-ink`, `help-ink`, `error-ink`, `invalid-border`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-field-*`, `--kw-field-*`, `--cm-field-*`, `--tide-field-*`, …). App-owned generated themes use `--jx-field-*` and bind `--juice-field-*` from existing `--jx-*` surface / text / banner-error tokens.

Do not invent a new hue family just for field chrome. The wrapper is a surface, not the CTA button gradient.

Surface matches that theme's field surface. Label ink is text.

Help ink follows muted or soft text that theme already uses. Error ink and the invalid border reuse that theme's banner error.

This is Juice chrome for a wrapper around a control. It is not an input, not a textarea, not a select, and not a combobox.

Input stays `<input input>`. Textarea stays `<textarea textarea>`.

Select stays `<select select>`. Combobox stays `[combobox]` / `[combobox-input]` / `[combobox-list]`.

A boolean `[field]` attribute is fine (no HTML global `field` attr). `[field-label]` is chrome only.

Name the control with `<label for>`, a wrapping `<label>`, or `[input-label]`, `[textarea-label]`, or `[select-label]`. `[invalid]` paints the wrapper border and does not restyle the nested control.

Inline wrapper chrome — no overlay z-index. The field runtime auto-enhances that markup (`sync` / `destroy`, visible help and error text describe the control when the author has not set `aria-describedby`, `[invalid]` sets `aria-invalid` when the author has not set it) — see [Field Runtime](./juice-field-runtime.md).

Field is the twenty-fifth Emerging auto-enhance runtime and shipped in 0.9.2.

Tide must bind a dark wrapper (`--tide-surface-strong`), not `--tide-page`. Label ink stays `--tide-text`. Help ink stays `--tide-text-muted`. Error ink and the invalid border stay `--tide-banner-error`.

## Icon button geometry

Core CSS owns `--juice-icon-button-*` on `:root`. Shipped library themes and generated `--jx-*` themes are not required to bind them.

There is no icon-button fill role. Color, border, and hover fill stay with `button` and `[btn]`.

Override a geometry role only when the square box fights that theme. Defaults are button block padding (`0.625rem` / `0.4rem` / `0.875rem`), icon size (`1.25rem` / `1rem` / `1.5rem`), size as icon size plus padding times two, radius (`0.5rem` / `0.375rem` / `0.625rem`), `--juice-icon-button-radius-round` (`999px`), and `--juice-icon-button-focus-ring` (`currentColor`).

This is Juice chrome for a square icon-only control. `[icon-button="round"]` and `[icon-button][round]` are the circle.

`[scale="sm"|"lg"]` steps the box and the glyph together. `[pressed]` and `[aria-pressed="true"]` paint an inset ring.

`:focus-visible` is a 2px ring. Disabled is `opacity: 0.5`.

`:active` presses `translateY(2px)`. Transitions use `--juice-motion-*`, and reduced motion turns them off.

It is not a switch and not a checkbox. Inline control — no overlay z-index.

The icon-button runtime auto-enhances that markup (`toggle` / `getState`, `[toggle]` keeps `aria-pressed` and `[pressed]` in sync, a missing name warns once in development and is not invented) — see [Icon Button Runtime](./juice-icon-button-runtime.md). Icon button is the twenty-sixth Emerging auto-enhance runtime and shipped in 0.9.3.

## Avatar chrome roles

Core CSS owns `--juice-avatar-*`. Color is stated on `:root` and again on `[theme]`, so the fill and status hues see that theme's muted surface, banner status, and inherited ink.

Geometry stays on `:root`. Shipped library themes and generated `--jx-*` themes are not required to bind these roles.

Do not add an avatar hue family. Tide is the exception: it lifts `--juice-avatar-status-away` only, because Tide's banner warning disappears on the muted surface.

Defaults: size `2.5rem` / `1.5rem` / `4rem` (the same steps as `[skeleton="circle"]`); initials `0.4` of that box; radius `999px`; square radius `0.375rem`; fill the muted surface (unthemed fallback `gray-200`); ink `currentColor`; ring the strong surface (unthemed `white-100`) at `2px`; status dot `0.28` of the box; group overlap a negative quarter of the size.

Online, away, and busy follow banner success, warning, and error, then toast, then `green-700` / `yellow-700` / `red-700`. Offline is ink at 55%.

This is Juice chrome for an initials-or-photo mark. Boolean `[avatar]` and `[avatar="round"]` are round.

`[avatar="square"]` is square. An `<img>` covers the initials.

`[status="online"|"away"|"busy"|"offline"]` paints a `::after` dot. `[avatar-group]` overlaps faces.

`[avatar-more]` is a `+N` chip. It is not a badge and not `[skeleton="circle"]`.

Inline mark — no overlay z-index. The avatar runtime auto-enhances `[avatar]` (`sync` / `getState`, a broken or empty image sets `[fallback]` and hides the image, a later load clears both, an empty `src` with a real `srcset` waits, `destroy()` keeps the fallback, and `alt`, labels, and initials are left alone) — see [Avatar](./juice-avatar.md).

Avatar is the twenty-seventh Emerging auto-enhance runtime and shipped in 0.9.3.

## Skeleton chrome roles

Core CSS owns `--juice-skeleton-*`. Color is stated on `:root` and again on `[theme]`, so the base mix sees that theme’s `--juice-surface-muted-bg` and inherited ink. Geometry stays on `:root`. Shipped library themes and generated `--jx-*` themes are not required to bind these roles. Do not add a skeleton hue family.

Defaults: base is `currentColor` at 14% mixed into the muted surface (unthemed fallback `gray-200`); highlight is white at 35% mixed with transparent; radius `0.375rem`; line height `0.75rem` / `0.5rem` / `1rem`; line gap `0.5rem` / `0.375rem` / `0.625rem`; circle `2.5rem` / `1.5rem` / `4rem`; rect height `4rem` / `2.5rem` / `6rem`; duration `calc(var(--juice-motion-duration-slow) * 1.6)`.

This is Juice chrome for a loading placeholder. Boolean `[skeleton]` and `[skeleton="rect"]` are the rectangle.

`[skeleton="text"]` is a line (`[lines="1"`…`"8"]`, or stacked element children with no `[lines]`). `[skeleton="circle"]` is the circle.

`[scale="sm"|"lg"]` steps that shape. `[static]` and `prefers-reduced-motion` remove the sheen and keep the base.

The highlight is a translucent white sheen. It is not `--juice-surface-strong-bg` — on Tide that role is darker than the muted wash and would invert the sweep.

On a pale surface, tune `--juice-skeleton-highlight`. Do not set `color: transparent` on the host.

Inline placeholder — no overlay z-index. There is no runtime.

Authors own `aria-busy`. See [Skeleton](./juice-skeleton.md).

Skeleton shipped in 0.9.3, and is not one of the thirty-two Emerging auto-enhance runtimes.

## List chrome roles

Core CSS owns `--juice-list-*`. Color is stated on `:root` and again on `[theme]`, so the mixes keep `currentColor` and resolve where the row paints. Layout stays on `:root`. Shipped library themes and generated `--jx-*` themes are not required to bind these roles. Do not add a list hue family.

Defaults: divider is `currentColor` at 28%; secondary ink is `currentColor` at 92%; hover is `currentColor` at 8%; selected is `currentColor` at 14%. Gap is `0`. Padding is `0.75rem 1rem`. Dense padding is `0.375rem 0.75rem`. Radius is `0.375rem`.

This is Juice chrome for stacked rows. `[list]` is on `ul`, `ol`, or `div` (`:where(ul, ol, div)[list]`, so `<input list>` is left alone).

`[divided]` is a hairline between direct children. `[dense]` tightens row padding and the slot margin and does not change the stack gap.

`[list-item]` holds `[list-leading]`, `[list-content]`, `[list-secondary]`, and `[list-trailing]`. `[leading]` stays letter-spacing.

An `a` or `button` row hovers, presses, and takes a 2px `currentColor` `:focus-visible` outline, offset 2px. There is no `--juice-list-focus-ring`.

`[selected]` and `aria-current` other than `"false"` share the selected wash. `[selected]` is visual only.

Disabled interactive rows are `opacity: 0.5`. Background and color use `--juice-motion-*`, and reduced motion turns them off.

The divider is a decorative hairline. Inline rows — no overlay z-index.

There is no runtime. See [List](./juice-list.md).

List shipped in 0.9.3 and is not one of the thirty-two Emerging auto-enhance runtimes.

## Badge chrome roles

Core CSS owns `--juice-badge-*`. Color is stated on `:root` and again on `[theme]`, so the mixes keep `currentColor` and resolve where the badge paints. Layout stays on `:root`. Shipped library themes and generated `--jx-*` themes are not required to bind these roles. Do not add a badge hue family.

Defaults: fill is `currentColor` at 1%; ink is `currentColor`; border is `currentColor` at 24%. Padding is `0.375rem 0.75rem`. Radius is `999px`. Square radius is `0.375rem`. Font size is `0.8125rem`. Gap is `0.375rem`.

KiwiPress still paints `[badge]` outside `[cta]` from `--kw-accent`, `--kw-accent-tint`, `--kw-warm`, `--kw-surface`, and the wizard brand slot’s muted pair. Those tokens live on `[theme="kiwipress"]`.

The generator still emits `:where([badge])` from `--jx-accent-tint` / `--jx-accent` and `:where([badge][warm])` from `--jx-warm-soft` / `--jx-warm`. Those rules are `(0, 1, 0)` and lose to `[theme] [badge]` at `(0, 2, 0)`.

The generator does not paint ribbon and does not emit `--juice-badge-*`.

This is Juice chrome for a short label. Boolean `[badge]` is the pill.

`[badge="square"]` changes the radius. `[badge="ribbon"]` is absolute, and `[card="pricing"]` is the parent positioned for it.

`[warm]` is a separate boolean. An `a` or `button` badge takes a 2px `currentColor` outline, offset 2px.

There is no `--juice-badge-focus-ring`. Inline label — no overlay z-index.

There is no runtime. See [Badge](./juice-badge.md).

The base layout shipped in npm 0.9.2. The roles shipped in 0.9.3.

Badge is not one of the thirty-two Emerging auto-enhance runtimes.

## Safe area

`--juice-safe-area-pad` is `1rem` on `:root` only. Do not restate it on `[theme]`, and do not add a safe-area hue. Shipped themes are not required to bind it. `[safe-area]` only sets padding. See [Safe Area](./juice-safe-area.md). Safe area shipped in 0.9.3, and is not one of the thirty-two Emerging auto-enhance runtimes.

## Table chrome roles

Core CSS owns `--juice-table-*`. Color is stated on `:root` and again on `[theme]`, so the mixes keep `currentColor` and resolve where the cell paints. Layout stays on `:root`. Shipped library themes and generated `--jx-*` themes are not required to bind these roles. Do not add a table hue family.

Defaults: border is `currentColor` at 24%; header background is `currentColor` at 6%; stripe is `currentColor` at 4%; hover is `currentColor` at 6%; selected is `currentColor` at 8%. Padding is `0.75rem 1rem`. Dense padding is `0.375rem 0.75rem`. Radius is `0.375rem`.

This is Juice chrome for a native grid. The host is `:where(table)[table]`, so `<div table>` is left alone.

`[striped]` paints even `tbody` rows. `[dense]` tightens caption and cell padding.

`[sticky]` sticks `thead` cells. Inside `[table-scroll]` that stick is to the wrapper, because `overflow-x: auto` is a scrollport.

Omit the wrapper for page sticky. `[table-align="start"|"center"|"end"]` aligns one cell.

`[numeric]` sets `tabular-nums` and does not align. `[selected]` and `aria-selected="true"` share the selected wash.

The plate is `--juice-surface-strong-bg` (white fallback). Cell `p`, `span`, `li`, and `label` use `color: inherit` so they keep body ink.

Citrusmint muted text is `2.18:1` on that plate. `:focus-visible` on the scroll wrapper and on the sort button is a 2px `currentColor` outline, offset 2px.

There is no `--juice-table-focus-ring`. The border is a decorative hairline.

Sticky header cells use `z-index: 1` inside the table. Inline grid — no overlay z-index.

The table runtime auto-enhances `<table table>` (`sync` / `getState`, `th[sortable]` cycles ascending, descending, and none, sets `aria-sort`, and reorders each `tbody`) — see [Table](./juice-table.md). Table is the twenty-eighth Emerging auto-enhance runtime and shipped in 0.9.3.

## Pressable chrome roles

Core CSS owns `--juice-pressable-*`. The ring colors are stated on `:root` and again on `[theme]`, so `currentColor` resolves where the host paints.

Layout and motion stay on `:root`. Shipped library themes and generated `--jx-*` themes are not required to bind these roles.

Do not add a pressable hue family. Restate a ring only when the host ink is the wrong contrast.

Restate radius, duration, easing, or scale only when the press shape fights the theme.

Defaults: hover, pressed, and focus rings are `currentColor`. Radius is `0.375rem`. Duration is `--juice-motion-duration-fast`. Easing is `--juice-motion-ease-standard`. Scale is `0.98`.

This is Juice chrome for a transient press. Boolean `[pressable]` is the inset ring (1px hover under `@media (hover: hover)`, 2px on `:active` and `[pressed]`).

`[pressable="scale"]` scales to `0.98` for that press. The ring is full ink.

Citrusmint has no headroom for a background wash (a 1% wash is 4.56:1). A mix under 80% misses 3:1 on that page.

Body ink is 4.62:1 on the page and 5.17:1 on the strong surface. Muted copy on an `li` host is 1.95:1 / 2.18:1, and the ring follows that ink because this file does not set `color`.

Inline press — no overlay z-index. The pressable runtime auto-enhances `[pressable]` (`sync` / `getState`, transient `[pressed]`, opt-in `juice:longpress`, Space `preventDefault` on a custom button host) — see [Pressable](./juice-pressable.md).

Pressable is the twenty-ninth Emerging auto-enhance runtime and shipped in 0.9.4. npm `@citrusworx/sigjs` **1.1.2** `bind()` names all thirty-two runtimes, including sheet. Sheet binds on `@citrusworx/juiceui` **0.9.6** or newer and throws on **0.9.5**. **1.1.1** names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** names twenty-eight, through `table`.

## Touchable row chrome roles

Core CSS owns `--juice-touchable-row-*`. `--juice-touchable-row-ink` is a registered `<color>`.

It is stated on `:root` and again on `[theme]`, so `currentColor` resolves to the theme element's body ink and inherits as an absolute value. The divider, selected bar, chevron, and subtitle point at that ink.

Layout stays on `:root`. There is no motion role.

A host `transition` shorthand would replace `[pressable]`'s `box-shadow` transition. Shipped library themes and generated `--jx-*` themes are not required to bind these roles.

Do not add a touchable-row hue family.

Defaults: ink is `currentColor`. Divider is that ink at 28%. Selected, chevron, and subtitle are the ink. Minimum height is `44px`. Padding is `0.75rem 1rem`. Dense padding is `0.5rem 0.75rem`. Gap is `0.75rem`. Dense gap is `0.5rem`. Radius is `0.375rem`. Selected width is `3px`. Line clamp is `2`.

This is Juice chrome for a 44px row on `a`, `button`, `li`, or `div`. Boolean `[touchable-row]` is the row.

`dense`, `chevron`, and `undivided` compose on the host. `select` and `activate` are runtime words and are not styled here.

Slots are `[touchable-row-leading]`, `[touchable-row-content]`, `[touchable-row-title]`, `[touchable-row-subtitle]`, and `[touchable-row-trailing]`. A direct title truncates, and `="clamp"` clamps.

The selected state is a start border, not a wash. The bar clears 3:1 on every theme.

Citrusmint is the floor at 4.62:1 on the page and 5.17:1 on the strong surface. The divider is decorative and stays under 3:1.

Inline row — no overlay z-index. The touchable-row runtime auto-enhances `[touchable-row]` (`sync` / `getState`, independent `[selected]`, Enter and Space on an `li` or `div`) — see [Touchable Row](./juice-touchable-row.md).

Touchable row is the thirtieth Emerging auto-enhance runtime and shipped in 0.9.4. npm `@citrusworx/sigjs` **1.1.2** `bind()` names all thirty-two runtimes, including sheet. Sheet binds on `@citrusworx/juiceui` **0.9.6** or newer and throws on **0.9.5**. **1.1.1** names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** names twenty-eight, through `table`.

## Keyboard avoider chrome roles

`--juice-keyboard-inset`, `--juice-keyboard-duration`, and `--juice-keyboard-easing` stay on `:root` only. Do not restate them on `[theme]`. The inset is a registered `<length>` (`0px`). Duration and easing point at the motion tokens. There is no keyboard hue.

The runtime writes the inset on `<html>` while open. See [Keyboard avoider](./juice-keyboard-avoider-runtime.md). Keyboard avoider is the thirty-first Emerging auto-enhance runtime and shipped in 0.9.5. npm `@citrusworx/sigjs` **1.1.2** `bind()` names all thirty-two runtimes, including sheet. Sheet binds on `@citrusworx/juiceui` **0.9.6** or newer and throws on **0.9.5**. **1.1.1** names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** names twenty-eight, through `table`.

## Sheet chrome roles

Sheet color is an optional override. `--juice-sheet-overlay`, `--juice-sheet-panel`, `--juice-sheet-panel-border`, `--juice-sheet-panel-shadow`, `--juice-sheet-close`, `--juice-sheet-close-color`, `--juice-sheet-close-hover`, and `--juice-sheet-focus-ring` fall through to the drawer role of the same name. Do not declare those names on `:root` or `[theme]` in core CSS. Declaring them would block the drawer fallback. Shipped themes are not required to bind them. Do not add a sheet hue family, and do not edit a theme file for sheet.

The drawer shadow points down. Set `--juice-sheet-panel-shadow` with a negative Y offset to aim it up. That is an author override, not a theme edit.

Layout roles stay on `:root` only: offset, peek (`25dvh`), half (`50dvh`), full, max-height, radius (`1rem`), handle width (`2.5rem`), and handle height (`0.25rem`). Do not restate them on `[theme]`.

`[sheet-overlay]` is `z-index: 1000`. This is not `overlay="frost|tint"` and not `[drawer]`. See [Sheet](./juice-sheet-runtime.md) and the [chrome contract](./juice-sheet.md). Sheet is the thirty-second Emerging auto-enhance runtime and shipped in 0.9.6. npm `@citrusworx/sigjs` **1.1.2** `bind()` names sheet.

## Wizard chrome roles

Library themes bind the shared wizard contract so `[wizard-shell]` / `[wizard-header]` / `[wizard-rail]` / `[step-indicator]` paint is theme-agnostic in `wizard.scss`.

Required names (`shell`, `header`, `header-border`, `rail`, `rail-border`, `step`, `step-border`, `step-ink`, `step-current`, `step-complete`, `step-on`, `step-connector`, `panel`, `panel-border`, `focus-ring`) are listed in the [Theme Contract](./juice-theme-contract.md).

Each shipped library theme also aliases the required roles with its identity prefix (`--aqua-wizard-*`, `--kw-wizard-*`, `--cm-wizard-*`, `--tide-wizard-*`, …). App-owned generated themes use `--jx-wizard-*` and bind `--juice-wizard-*` from existing `--jx-*` surface/page/text/accent tokens. Do not invent a new hue family just for wizard chrome. Step indicators are surfaces, not CTA buttons.

Step progress uses `[step="pending"|"active"|"completed"]` (bare `[step]` paints as pending). The wizard runtime auto-enhances that markup (`next` / `prev` / `goTo`, pairing, native `hidden` on `[step-page]`) — see [Wizard Runtime](./juice-wizard-runtime.md).

Tide must bind a dark shell (`--tide-page`) and dark rails, not a white onboarding page.

## Surface tone roles

Library themes bind the shared `surfaceTone` contract so `[surfaceTone="soft|strong|muted"]` paint is theme-agnostic in `surface.scss`. Required `--juice-surface-<tone>-bg|border|shadow|blur` names are listed in the [Theme Contract](./juice-theme-contract.md).

Core `surface.scss` consumes each role with light fallbacks, so unthemed `soft` still matches the original near-white frost. Bind from existing surface/page tokens. Do not invent a new hue family, and do not paint Tide as a white frost.

Aquaflux maps soft/strong/muted onto `--aqua-surface`, `--aqua-surface-strong`, and `--aqua-surface-muted`. KiwiPress maps soft onto the frosted `--kw-surface-strong` nav fill and strong onto opaque `--kw-surface`.

Citrusmint mixes `--cm-surface` for frost because it has no dedicated translucent token. Tide uses `--tide-surface*` plus `--tide-line-glow`.

Generated themes bind the same `--juice-surface-*` names from `--jx-surface*`.

## Border strength roles

Library themes also bind `borderStrength` so `[borderStrength="soft|bold"]` can stand alone or compose with `surfaceTone`. Required `--juice-border-strength-soft|bold-width|color` names are listed in the [Theme Contract](./juice-theme-contract.md).

Bind colors from existing `--*-border` / `--*-border-strong` tokens. Do not invent a new hue family. Tide must use `--tide-border` / `--tide-border-strong` so bold is a lagoon line, not a light gray. Citrusmint has no `--cm-border-strong`; bold mixes `--cm-heading` at low alpha.

Core `surface.scss` applies the color roles only when the element has neither `surfaceTone` nor `borderColor`. Combined `[surfaceTone][borderStrength]` selectors refine `border-width` only, so tone background / shadow / blur stay. Generated themes bind the same names from `--jx-border` / `--jx-border-strong`.

## Shadow tone roles

Library themes also bind `shadowTone` so `[shadowTone="cool|warm"]` can stand alone or compose with `surfaceTone` and existing `shadow` / `depth`. Required `--juice-shadow-tone-cool|warm-color|shadow` names are listed in the [Theme Contract](./juice-theme-contract.md).

Bind from existing identity tokens. Do not invent a new hue family. Tide must use `--tide-accent` / `--tide-shadow` / `--tide-line-glow` so the cast stays a dark lagoon or ink drop, not a light gray. Citrusmint stays in the green family (`wintergreen` / `lime`).

Core `surface.scss` feeds `--shadow-color` so `[shadow][depth]` geometry wins, and applies the shadow roles on standalone `[shadowTone]:not([depth])` plus combined `[surfaceTone][shadowTone]` (shadow only, so tone fill / border / blur stay). Generated themes bind the same names from `--jx-page-deep` / `--jx-warm` / `--jx-shadow`.

## Overlay roles

Library themes also bind `overlay` so `[overlay="frost|tint"]` can stand alone or compose with `surfaceTone` and `bgColor`. Required `--juice-overlay-frost|tint-wash|layer` names are listed in the [Theme Contract](./juice-theme-contract.md).

Bind from existing identity tokens. Do not invent a new hue family. Tide must use `--tide-page` / `--tide-page-tint` so the veil stays a dark frost or lagoon tint, not a white wash. Citrusmint uses `--cm-surface` / `--cm-surface-muted` from the thinner token set.

Core `surface.scss` paints via `background-image` so `[bgColor]` swatches and tone `--juice-surface-*-bg` stay on `background-color`. Combined `[surfaceTone][overlay]` adjusts wash only, so tone fill / border / shadow / blur stay. Generated themes bind the same names from `--jx-surface` / `--jx-accent-tint`.

## Motion

Themes may override `--juice-motion-*`. The names and defaults are in the [Theme Contract](./juice-theme-contract.md) and [Animations](./juice-animations.md). Shipped library themes are not required to bind them. Omitting the bind keeps the core pace.

Generated `--jx-*` themes pass eight roles through at the core defaults:

- durations: `--juice-motion-duration-instant|fast|base|slow` from `--jx-motion-duration-*` (`0.15s`, `0.2s`, `0.3s`, `1s`)
- eases: `--juice-motion-ease-standard|enter|exit|linear` from `--jx-motion-ease-*` (`ease`, `ease-out`, `ease-in`, `linear`)

Change those `--jx-motion-*` values to retime a generated theme. Do not invent a second duration scale in component CSS. Derived curves `--juice-motion-ease-in-out` and `--juice-motion-ease-steps` stay on core. `prefers-reduced-motion: reduce` collapses the four duration tokens to `0.01ms` with `!important`, on `:root` and `[theme]`, so a theme literal cannot keep a long duration.

Motion core shipped in `@citrusworx/juiceui@0.9.2` and stays Emerging.

## Standalone blur

`blur="sm|md"` is a core utility, not a theme role. See [Theme Contract](./juice-theme-contract.md). Lengths are fixed (`6px` / `16px`) via optional `--juice-blur-sm` / `--juice-blur-md` restyles. Do not bind a second per-theme blur scale — tone frost stays on `--juice-surface-<tone>-blur`. Combined `[surfaceTone][blur]` selectors override `backdrop-filter` length only, so tone background / border / shadow stay.

## Variant recipes

`variant="monochromatic|glass|tinted"` is a core recipe, not a theme role family. See [Theme Contract](./juice-theme-contract.md) and [Surfaces](./juice-surfaces.md). Recipes compose existing overlay / blur / border / shadow binds so Tide stays dark without a second `--juice-variant-*` scale.

- `glass` — frost overlay + soft-tone frost length
- `tinted` — tint overlay / theme accent wash
- `monochromatic` — soft hairline + restrained `--juice-surface-soft-shadow`

Combined `[surfaceTone][variant]` applies only the recipe's properties. Finer `overlay` / `blur` / `borderStrength` / `shadowTone` attrs win their property.

## Recommended authoring rules

- Let Juice own structure and responsiveness
- Keep the theme focused on identity
- Prefer semantic HTML before adding custom selectors
- Use named surfaces for clear branded moments, not for every block
- Treat app CSS as a light extension layer, not the primary design system

## Practical example

Mia Makes is a workspace example of the Draft generator. It keeps `apps/miamakes/front/juice.theme.yaml` and the generated CSS alongside its app. For an npm consumer, use the [app-owned CSS example](#2-app-owned-themes) above.
