# Juice Theme Manual

## Purpose

This is the practical manual for creating or maintaining a Juice theme contract.

Use it when you are:

- creating a new brand theme
- migrating a product from ad hoc CSS into a Juice-compatible theme
- deciding what belongs in the theme config versus app selectors

## The rule to protect

Themes define identity.

Juice defines structure.

If a theme starts replacing layout primitives, it is leaving its layer.

The canonical required-versus-optional list is the [Theme Contract](./juice-theme-contract.md). Use this manual for the authoring flow; use the contract for the bind checklist and theme × role-family matrix.

For an npm app, start with the [app-owned CSS example](./juice-theme-authoring.md#2-app-owned-themes). The YAML workflow below uses the **Draft / Post-v1** generator in the WebEngine workspace.

## What a theme must decide

Every real Juice theme should decide:

### 1. Identity

- `id`
- `name`
- optional `summary`
- the page types or brands it serves

### 2. Typography

- body font
- heading font
- optional additional role fonts through `typography.variants`

### 3. Palette

- page colors
- text colors
- accent colors
- surface colors

### 4. Surface language

- what the default page feels like
- what the panel tone is
- what the high-contrast hero tone is
- how strong borders and shadows should feel

### 5. Named surfaces

- what branded surface recipes need first-class names
- which ones should be exposed through `surface="..."`

### 6. Chrome roles

Required `--juice-*` accordion, tabs, modal, drawer, toast, popover, tooltip, combobox, wizard, surface-tone, border-strength, shadow-tone, and overlay binds, plus optional Tide-style hooks, are listed in the [Theme Contract](./juice-theme-contract.md). Bind them from existing identity tokens. Do not invent a new hue family.

## The current file shapes

### Library-owned theme

```text
libraries/juice/src/themes/my-theme/
```

Shipped library themes today: `aquaflux`, `kiwipress`, `citrusmint`, `tide`, `retro-afterburn`, `retro-arcade-glow`, `retro-boardwalk`, `retro-denim-dial`, `retro-forest-radio`, `retro-orchard-club`, `retro-poolside-pop`, `retro-signal-garden`, `retro-sunset-motel`, and `retro-violet-parlor`. Each lives at `src/themes/<id>/<id>.scss` plus `<id>.yaml`.

Remaining drafts live under `src/themes/_draft/` (currently blush).

### App-owned theme

```text
apps/my-app/juice.theme.yaml
apps/my-app/src/generated/my-theme.css
apps/my-app/src/generated/my-theme.yaml
```

App-owned themes are now a normal, recommended use case.

## Draft workspace generator flow

### 1. Write the app or library theme config

Start with:

```yaml
id: my-theme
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
    background: "#f7f4ef"
  text:
    default: "#1c1a19"
    muted: "#6d665f"
    heading: "#1c1a19"
  accents:
    primary: "#ff7716"
  surfaces:
    default: "#fffdf8"
    border: "rgba(28, 26, 25, 0.12)"
```

### 2. Add optional variants only when they have a real role

Example:

```yaml
typography:
  variants:
    body_condensed:
      family: '"noto-sans-condensed"'
      fallback: sans-serif
    display_shadow:
      family: '"citrus-gothic-shadow"'
      fallback: sans-serif
```

Do not create font variants just because the family exists. Create them because the product has real UI roles for them.

### 3. Add named surfaces only when they have a clear job

Example:

```yaml
named_surfaces:
  - name: brand-stage
    purpose: Loud marquee surface for hero and publishing sections.
  - name: brand-panel
    purpose: Quiet support surface for notes, metadata, and sidebars.
```

If you cannot describe the purpose in one sentence, the surface is probably too vague.

### 4. Generate the artifacts

```bash
yarn workspace @citrusworx/juiceui generate:themes \
  --config ../../apps/my-app/juice.theme.yaml \
  --css-out ../../apps/my-app/src/generated/my-theme.css \
  --yaml-out ../../apps/my-app/src/generated/my-theme.yaml
```

### 5. Import the generated CSS in the app

```ts
import "@citrusworx/juiceui/styles";
import "./generated/my-theme.css";
```

### 6. Apply the theme at the app root

```html
<body theme="my-theme">
```

## What belongs in the theme

Put these in the theme:

- brand palette
- body and heading font choices
- optional font-role variables
- semantic defaults
- default control tone
- named surfaces
- accordion chrome role bindings (`--juice-accordion-*`)
- tabs chrome role bindings (`--juice-tabs-*`)
- modal chrome role bindings (`--juice-modal-*`)
- drawer chrome role bindings (`--juice-drawer-*`)
- toast chrome role bindings (`--juice-toast-*`)
- banner chrome role bindings (`--juice-banner-*`)
- popover chrome role bindings (`--juice-popover-*`)
- tooltip chrome role bindings (`--juice-tooltip-*`)
- combobox chrome role bindings (`--juice-combobox-*`)
- menu chrome role bindings (`--juice-menu-*`)
- switch chrome role bindings (`--juice-switch-*`)
- slider chrome role bindings (`--juice-slider-*`)
- checkbox chrome role bindings (`--juice-checkbox-*`)
- radio chrome role bindings (`--juice-radio-*`)
- breadcrumb chrome role bindings (`--juice-breadcrumb-*`)
- progress chrome role bindings (`--juice-progress-*`)
- pagination chrome role bindings (`--juice-pagination-*`)
- disclosure chrome role bindings (`--juice-disclosure-*`)
- spinner chrome role bindings (`--juice-spinner-*`)
- select chrome role bindings (`--juice-select-*`)
- input chrome role bindings (`--juice-input-*`)
- textarea chrome role bindings (`--juice-textarea-*`)
- field chrome role bindings (`--juice-field-*`)
- icon-button geometry (`--juice-icon-button-*`) is a core default. Shipped themes are not required to bind it. The runtime is [Icon Button Runtime](./juice-icon-button-runtime.md)
- avatar roles (`--juice-avatar-*`) are a core default. Color is restated on `[theme]`. Shipped themes are not required to bind them. Tide lifts `--juice-avatar-status-away` only. The runtime is [Avatar](./juice-avatar.md). Avatar is the twenty-seventh Emerging auto-enhance runtime and shipped in 0.9.3
- table roles (`--juice-table-*`) are a core default. Color is restated on `[theme]`. Layout stays on `:root`. Shipped themes are not required to bind them. The plate is `--juice-surface-strong-bg`. The runtime is [Table](./juice-table.md). Table is the twenty-eighth Emerging auto-enhance runtime and shipped in 0.9.3
- pressable roles (`--juice-pressable-*`) are a core default. Themes may restate them and are not required to.
- Ring colors (`--juice-pressable-hover-ring`, `--juice-pressable-pressed-ring`, `--juice-pressable-focus-ring`) are `currentColor` on `:root` and again on `[theme]`. Radius, duration, easing, and scale stay on `:root` (`0.375rem`, `--juice-motion-duration-fast`, `--juice-motion-ease-standard`, `0.98`).
- The ring is full ink: Citrusmint has no headroom for a wash. The runtime is [Pressable](./juice-pressable.md).
- Pressable is the twenty-ninth Emerging auto-enhance runtime and shipped in 0.9.4. npm `@citrusworx/sigjs` **1.1.2** `bind()` names all thirty-two runtimes, including sheet. Sheet binds on `@citrusworx/juiceui` **0.9.6** or newer and throws on **0.9.5**. **1.1.1** names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** names twenty-eight, through `table`.
- touchable-row roles (`--juice-touchable-row-*`) are a core default. Themes are not required to bind them.
- `--juice-touchable-row-ink` is a registered `<color>` (`currentColor`) on `:root` and again on `[theme]`. Divider is that ink at 28%.
- Selected, chevron, and subtitle are the ink. Layout stays on `:root` (min-height `44px`, padding, dense padding, gap, dense gap, radius `0.375rem`, selected width `3px`, line-clamp `2`).
- There is no motion role. The selected bar is full ink: Citrusmint is 4.62:1 on the page.
- The runtime is [Touchable Row](./juice-touchable-row.md). Touchable row is the thirtieth Emerging auto-enhance runtime and shipped in 0.9.4.
- npm `@citrusworx/sigjs` **1.1.2** `bind()` names all thirty-two runtimes, including sheet. Sheet binds on `@citrusworx/juiceui` **0.9.6** or newer and throws on **0.9.5**. **1.1.1** names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** names twenty-eight, through `table`.
- keyboard-avoider roles (`--juice-keyboard-inset`, `--juice-keyboard-duration`, `--juice-keyboard-easing`) stay on `:root` only. Do not restate them on `[theme]`. The inset is a registered `<length>` (`0px`). The runtime is [Keyboard avoider](./juice-keyboard-avoider-runtime.md). Keyboard avoider is the thirty-first Emerging auto-enhance runtime and shipped in 0.9.5. npm `@citrusworx/sigjs` **1.1.2** `bind()` names all thirty-two runtimes, including sheet. Sheet binds on `@citrusworx/juiceui` **0.9.6** or newer and throws on **0.9.5**. **1.1.1** names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** names twenty-eight, through `table`.
- sheet color is an optional override. `--juice-sheet-*` falls through to `--juice-drawer-*`. There is no required sheet role and no theme edit. Layout roles stay on `:root`. Set `--juice-sheet-panel-shadow` with a negative Y offset to aim the shadow up. The runtime is [Sheet](./juice-sheet-runtime.md). Sheet is the thirty-second Emerging auto-enhance runtime and shipped in 0.9.6. npm `@citrusworx/sigjs` **1.1.2** `bind()` names sheet
- skeleton roles (`--juice-skeleton-*`) are a core default. Color is restated on `[theme]` so the base follows muted surface and inherited ink. Shipped themes are not required to bind them. The highlight is a translucent white sheen; tune `--juice-skeleton-highlight` on a pale surface. There is no runtime. See [Skeleton](./juice-skeleton.md). Shipped in 0.9.3
- list roles (`--juice-list-*`) are a core default. Color is restated on `[theme]` as `currentColor` mixes (divider 28%, secondary 92%, hover 8%, selected 14%). Layout stays on `:root`. Shipped themes are not required to bind them. There is no runtime. See [List](./juice-list.md). Shipped in 0.9.3
- badge roles (`--juice-badge-*`) are a core default. Color is restated on `[theme]` as `currentColor` mixes (fill 1%, ink `currentColor`, border 24%). Layout stays on `:root`. Shipped themes are not required to bind them. KiwiPress still paints `[badge]` from `--kw-*` outside `[cta]`. There is no runtime. See [Badge](./juice-badge.md). The base layout shipped in npm 0.9.2. The roles shipped in 0.9.3
- safe-area padding (`--juice-safe-area-pad`, `1rem`) is on `:root` only. It is not restated on `[theme]`. Shipped themes do not bind it. There is no runtime. See [Safe Area](./juice-safe-area.md). Shipped in 0.9.3
- wizard chrome role bindings (`--juice-wizard-*`)
- surface tone, border strength, shadow tone, and overlay role bindings (`--juice-surface-*`, `--juice-border-strength-*`, `--juice-shadow-tone-*`, `--juice-overlay-*`) — see the [Theme Contract](./juice-theme-contract.md). `variant` recipes consume those same roles; do not add a `--juice-variant-*` family.
- Modal chrome is a dialog scrim / panel / close contract, not `overlay="frost|tint"`. Drawer chrome is the same contract for an edge-docked panel (`[drawer]` / `[drawer="left"|"right"]`, optional `[drawer-size="sm|lg"]`), not `overlay="frost|tint"`. Sheet chrome is a bottom dialog (`[sheet-overlay]` / `[sheet]`) whose color falls through to those drawer roles. It is not `[drawer]` and not `overlay="frost|tint"`.
- Toast chrome is a non-modal stack (`[toast-region]` / `[toast="success|error|info|warning"]`), not a dialog overlay and not `overlay="frost|tint"`. Banner chrome is an inline alert / callout (`[banner]` / `[banner="full"]`, optional `[banner-tone="info|success|warning|error"]`), not a toast stack and not `overlay="frost|tint"`.
- Popover chrome is an anchored floating panel (`[popover-root]` / `[popover-panel]`; never a bare `popover` attribute), not a modal dialog, drawer, toast, or `overlay="frost|tint"`. Tooltip chrome is a hover/focus tip (`[tooltip-root]` / `[tooltip-panel]`; not the native `title` attribute), not a popover, dialog, drawer, toast, or `overlay="frost|tint"`.
- Combobox chrome is an input + listbox popup (`[combobox]` / `[combobox-input]` / `[combobox-list]`; not a native `<select>` restyle), not a popover, tooltip, dialog, or `overlay="frost|tint"`. Menu chrome is an APG menu button (`[menu-root]` / `[menu]` / `[menuitem]`; boolean `[menu]` attr, not the HTML `<menu>` element), not a popover, combobox, native `<select>`, or `overlay="frost|tint"`.
- Switch chrome is an APG switch (`[switch]` on a button host; `aria-checked="true"` for on), not a form checkbox, menuitemcheckbox, native checkbox restyle as the only story, or `overlay="frost|tint"`.
- Checkbox chrome is a binary APG checkbox (`[checkbox]` on a button host; `aria-checked="true"` for checked; native `<input type="checkbox" checkbox>` is allowed), not a switch, menuitemcheckbox, tri-state, or `overlay="frost|tint"`. The checkbox runtime auto-enhances that markup (binary toggle) — see [Checkbox Runtime](./juice-checkbox-runtime.md).
- Radio chrome is an APG radio (`[radio]` inside `[radiogroup]`; `aria-checked="true"` for the selected option; native `<input type="radio" radio>` is allowed), not a switch, checkbox, or `overlay="frost|tint"`. `[radiogroup]` is layout only — no `--juice-radiogroup-*`.
- The radio runtime auto-enhances exclusive keyboard inside `[radiogroup]` — see [Radio Runtime](./juice-radio-runtime.md). Breadcrumb chrome is an APG-inspired trail (`[breadcrumb]` on `<nav>` or `<ol>`, `[breadcrumb-item]`, optional `[breadcrumb-link]`), not site nav, `nav[type="breadcrumb"]`, tabs, a wizard step tracker, or pagination.
- Current page is `aria-current="page"` inside the trail. `surface` stays `transparent` unless crumbs sit on a bar.
- The breadcrumb runtime auto-enhances that markup (`sync` / `setCurrent`, a single `aria-current="page"`, light landmark labeling) — see [Breadcrumb Runtime](./juice-breadcrumb-runtime.md).
- Progress chrome is an APG-inspired progressbar (`[progress]` track host + `[progress-fill]`; `progress="indeterminate"` animates the fill; integer `aria-valuenow` 0–100 paints determinate width), not a slider, not a spinner, and not a native `<progress>` restyle as the only story. Authors write `<div progress>`, not the HTML `<progress>` element alone.
- The progress runtime auto-enhances `[progress]` (`setValue` / `setIndeterminate`; `aria-valuenow` is omitted while indeterminate) — see [Progress Runtime](./juice-progress-runtime.md).
- Pagination chrome is an APG-inspired page set (`[pagination]` on `<nav>` or `<ol>`, `[pagination-item]`, `[pagination-prev]` / `[pagination-next]`, optional `[pagination-link]` / `[pagination-ellipsis]` / `[pagination-status]`), not site nav, `nav[type="pagination"]`, a breadcrumb, tabs, or a wizard step tracker. Current page is `aria-current="page"` on the control.
- Disabled prev/next use `aria-disabled="true"`, native `disabled`, or `[disabled]`. The trail stays transparent; `surface` is the page control, not a bar.
- The pagination runtime auto-enhances that markup (`sync` / `setCurrent`, one `aria-current="page"`, prev/next disabled at inferable ends, Arrow / Home / End among enabled controls) — see [Pagination Runtime](./juice-pagination-runtime.md). Pagination is the nineteenth Emerging auto-enhance runtime.
- Disclosure chrome is a standalone APG disclosure (`[disclosure]` / `[disclosure-trigger]` / `[disclosure-panel]`), not an accordion. Expanded paint is `aria-expanded="true"` on the trigger.
- The panel is paired with `aria-controls` or is the next sibling of the trigger. The trigger is a surface, not a CTA.
- The disclosure runtime auto-enhances that markup (`sync` / `expand` / `collapse` / `toggle`, `aria-expanded` plus native `hidden` and `aria-hidden`, orphans ignored, Escape collapses the focused or last-opened disclosure and yields to an open modal, drawer, sheet, or popover) — see [Disclosure Runtime](./juice-disclosure-runtime.md). Disclosure is the twentieth Emerging auto-enhance runtime and shipped in 0.9.2.
- Spinner chrome is a standalone indeterminate busy indicator (`[spinner]` host, optional `[spinner-label]`), not a progress bar. CSS owns the spin.
- `prefers-reduced-motion` stops the spin and leaves the indicator. The track is a border stroke, not a CTA.
- The spinner runtime auto-enhances that markup (`sync` / `show` / `hide`, `role="status"` and `aria-busy` while shown, a hidden spinner clears both, no invented `aria-label`) — see [Spinner Runtime](./juice-spinner-runtime.md). Spinner is the twenty-first Emerging auto-enhance runtime and shipped in 0.9.2.
- Select chrome is a styled native `<select select>` (optional `[select-label]`), not a combobox and not a custom listbox. The chevron is a background image so the native popup still opens.
- `[multiple]` and `size` other than `1` drop the chevron. The select runtime auto-enhances that markup (`sync`, a visible label names the control when the author has not set `aria-label` or `aria-labelledby`, change and keys stay native) — see [Select Runtime](./juice-select-runtime.md).
- Select is the twenty-second Emerging auto-enhance runtime and shipped in 0.9.2. Input chrome is a styled native `<input input>` (optional `[input-label]`), text-like types only, not a combobox and not a select.
- The input runtime auto-enhances that markup (`sync`, a visible label names the control when the author has not set `aria-label` or `aria-labelledby`, typing, change, and keys stay native) — see [Input Runtime](./juice-input-runtime.md). Input is the twenty-third Emerging auto-enhance runtime and shipped in 0.9.2.
- Textarea chrome is a styled native `<textarea textarea>` (optional `[textarea-label]`), not an input, not a select, and not a combobox. The textarea runtime auto-enhances that markup (`sync`, a visible label names the control when the author has not set `aria-label` or `aria-labelledby`, typing, change, and keys stay native) — see [Textarea Runtime](./juice-textarea-runtime.md).
- Textarea is the twenty-fourth Emerging auto-enhance runtime and shipped in 0.9.2. Field chrome is a wrapper around a control (`[field]` / optional `[field-label]`, `[field-help]`, and `[field-error]`; `[invalid]` paints the wrapper border), not a validation engine, not a floating label, and not a restyle of input, textarea, select, or combobox.
- `[field-label]` is chrome only. Name the control with `<label for>`, a wrapping `<label>`, or `[input-label]`, `[textarea-label]`, or `[select-label]`.
- The field runtime auto-enhances that markup (`sync` / `destroy`, visible help and error text describe the control when the author has not set `aria-describedby`, `[invalid]` sets `aria-invalid` when the author has not set it) — see [Field Runtime](./juice-field-runtime.md). Field is the twenty-fifth Emerging auto-enhance runtime and shipped in 0.9.2.
- Slider chrome is an APG slider (`[slider]` track host + `[slider-thumb]`; horizontal only; integer `aria-valuenow` 0–100 paints the fill), not a native `<input type="range">` restyle as the only story, a progress meter, a scrollbar, or `overlay="frost|tint"`.
- Wizard chrome is a multi-step onboarding shell (`[wizard-shell]` / `[step="pending"|"active"|"completed"]`), not a dialog overlay, toast stack, or `overlay="frost|tint"`. Closed vs open uses native `hidden`; the dialog runtimes auto-enhance valid modal and drawer markup — see [Modal Runtime](./juice-modal-runtime.md) and [Drawer Runtime](./juice-drawer-runtime.md).
- Toast runtime auto-enhances `[toast-region]` markup the same way — see [Toast Runtime](./juice-toast-runtime.md). Banner runtime auto-enhances `[banner]` markup the same way — see [Banner Runtime](./juice-banner-runtime.md).
- Popover runtime auto-enhances `[popover-root]` markup the same way — see [Popover Runtime](./juice-popover-runtime.md). Wizard runtime auto-enhances `[wizard-shell]` markup the same way — see [Wizard Runtime](./juice-wizard-runtime.md).
- Tooltip runtime auto-enhances `[tooltip-root]` markup the same way — see [Tooltip Runtime](./juice-tooltip-runtime.md). Combobox runtime auto-enhances `[combobox]` markup the same way — see [Combobox Runtime](./juice-combobox-runtime.md).
- Menu runtime auto-enhances `[menu-root]` markup the same way — see [Menu Runtime](./juice-menu-runtime.md). Switch runtime auto-enhances `[switch]` markup the same way — see [Switch Runtime](./juice-switch-runtime.md).
- Slider runtime auto-enhances `[slider]` markup the same way — see [Slider Runtime](./juice-slider-runtime.md). Checkbox runtime auto-enhances `[checkbox]` markup the same way — see [Checkbox Runtime](./juice-checkbox-runtime.md).
- Radio runtime auto-enhances `[radiogroup]` markup the same way — see [Radio Runtime](./juice-radio-runtime.md). Breadcrumb runtime auto-enhances `[breadcrumb]` markup the same way — see [Breadcrumb Runtime](./juice-breadcrumb-runtime.md).
- Progress runtime auto-enhances `[progress]` markup the same way — see [Progress Runtime](./juice-progress-runtime.md).

## What does not belong in the theme

Do not put these in the theme:

- page-specific layout decisions
- one-off campaign layout hacks
- app routing behavior
- state or interactivity
- product-specific selectors that are only meaningful in one app

Those belong in app code or app CSS.

## Relationship to app CSS

The current best practice is hybrid:

- Juice attributes for structure
- theme CSS for identity
- app CSS for product-specific art direction

This is not a failure of Juice. It is the intended layering model.

## Practical checklist

Before calling a theme "done," walk the numbered list in the [Theme Contract](./juice-theme-contract.md). In short:

- the root `theme="..."` contract is clear
- the palette is coherent
- body and heading fonts are defined
- every required `--juice-*` family is bound on `[theme="..."]`
- optional accordion/tabs hooks are bound only when the chrome needs them
- standalone `blur="sm|md"` is left to core
- optional font variants have real jobs
- named surfaces are distinct and useful
- semantic elements feel intentional
- the theme still leaves Juice layout visible
- the app does not need to fight the theme to compose normal pages

Coherent palette, fonts, and named surfaces are necessary but not sufficient. Before ship or promote from `_draft`, also pass [Theme Quality](./juice-theme-quality.md): ink ladder (including soft), distinct surface stack, in-family accent/CTA, outline/secondary cleared of primary `background-image`, readable type pair metrics, and Showcase visual QA. Role-bind tests alone do not cover those.

## Blackwater Sound as current reference

Blackwater Sound is the strongest current example of the modern theme model:

- app-owned config
- generated CSS and YAML
- explicit font-role variants
- named surfaces
- hybrid app styling on top of Juice attributes

Use that shape as the reference direction for product themes.
