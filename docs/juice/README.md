# Juice

Attribute-first UI for CitrusWorx apps.

Juice is a styling library that keeps structure and visual intent in markup through attributes like `stack`, `row`, `grid`, `gap`, `padding`, `card`, `panel`, `hero`, and `surface`.

The current model is:

- Juice owns shared structure, spacing, responsive behavior, and primitive surface hooks
- themes own brand identity, typography, color relationships, and semantic defaults
- app CSS can still add small product-specific polish where needed

Juice is strongest when you treat it as a shared structural language, not as a class utility clone and not as a heavyweight component runtime.

## Current release

`@citrusworx/juiceui@2.0.0` is the published npm cut (2026-12-12, `gitHead` `ff632c3e`); the workspace manifest matches. 2.0.0 is a major that removes every `data-*` runtime attribute — see [Juice 2.0 attribute renames](./juice-2.0-attribute-renames.md) — starts `[font="…"]` autolinking on import, moves the font imports into the opt-in `@citrusworx/juiceui/styles/fonts` entry, moves the `x-… y-…` pair shorthands into `@citrusworx/juiceui/styles/utilities/pairs` with x=horizontal / y=vertical semantics, and drives responsive spacing from `--juice-spacing-scale`. Stability classifications are unchanged; 2.0.0 promotes nothing.

## Core ideas

- Attribute-first composition instead of utility-class soup
- CSS-first consumption with a small optional JS entrypoint
- Themeable by config, with generated CSS contracts
- Works well with Sig.js for behavior and local reactivity
- Supports hybrid setups where Juice handles structure and the app adds brand-specific selectors

## Current setup shape

Most apps should use Juice like this:

```ts
import "@citrusworx/juiceui/styles";
import "./generated/my-theme.css";
```

```html
<body theme="my-theme">
  <main stack gap="2rem">
    <section hero padding="2rem">
      <h1>Brand headline</h1>
      <p>Juice owns structure. The theme owns identity.</p>
    </section>
  </main>
</body>
```

## Themes now

Juice themes can come from two places:

- library-owned themes inside `libraries/juice/src/themes/`
- app-owned theme configs such as `apps/my-app/juice.theme.yaml`

The important current shift is that app-owned themes are first-class. An app can keep its own brand config, generate its own CSS and YAML artifacts, and still rely on Juice for the structural system.

That is now the recommended direction for product-specific branding.

## Theme generation

Generate library themes:

```bash
yarn workspace @citrusworx/juiceui generate:themes
```

Generate an app-owned theme:

```bash
yarn workspace @citrusworx/juiceui generate:themes \
  --config ../../apps/blackwatersound/front/juice.theme.yaml \
  --css-out ../../apps/blackwatersound/front/src/generated/blackwatersound-theme.css \
  --yaml-out ../../apps/blackwatersound/front/src/generated/blackwatersound-theme.yaml
```

That flow lets the app own:

- theme identity
- font pairings and variants
- palette
- named surfaces

while Juice still owns:

- layout primitives
- spacing system
- responsive composition
- base surface hooks like `[card]`, `[panel]`, `[hero]`, and `[cta]`

## Hybrid styling

Juice is intentionally compatible with hybrid styling.

Recommended split:

- Juice attributes for layout, spacing, composition, and broad semantics
- generated theme CSS for identity and defaults
- app selectors for brand-specific art direction that should not become shared framework behavior

Blackwater Sound is the current practical example of this model.

## Suggested reading order

Start with the course if you want a curriculum. The pages after it stay the lookup set — this list is not a rewrite of the reference tree.

### Start here

- [Design systems through Juice](./course/README.md) — **do this course first** (start at [See it in 10 minutes](./course/00-first-look.md))
- [Getting Started](./juice-getting-started.md)
- [Page Tutorial](./juice-page-tutorial.md) — a *second* build (different CitrusWorx landing page), after the course
- [Patterns](./juice-patterns.md)
- [Maturity Matrix](./juice-maturity-matrix.md)

### Foundations

- [Runtime Behavior](./juice-runtime-behavior.md) — auto-enhance, the component index, and `juice:change` / `getState` for all 32 runtimes
- [Attributes](./juice-attributes.md)
- [Layout](./juice-layout.md)
- [Styles](./juice-styles.md)
- [Typography Contract](./juice-typography-contract.md) — size scale, hierarchy roles, theme fonts vs `font=`
- [Theme Contract](./juice-theme-contract.md) — required-versus-optional `--juice-*` checklist
- [Public contract](./juice-public-contract.md) — Frozen, Emerging, and not-contract surfaces for 1.0
- [Theme Quality](./juice-theme-quality.md) — identity density and visual ship bar (separate from role binds)
- [Theme Authoring](./juice-theme-authoring.md)
- [Theme Manual](./juice-theme-manual.md)

### Runtimes

#### Navigation

- [Navigation Runtime](./juice-navigation-runtime.md)
- [Menu Runtime](./juice-menu-runtime.md)
- [Tabs Runtime](./juice-tabs-runtime.md)
- [Breadcrumb Runtime](./juice-breadcrumb-runtime.md)
- [Pagination Runtime](./juice-pagination-runtime.md)

#### Overlays

The shared overlay stack shipped in **0.9.7**. npm latest is **2.0.0** (published 2026-12-12, `gitHead` `ff632c3e`). Last-opened-wins Escape and outside pointer cover modal, drawer, sheet, popover, menu, and combobox. Tooltip and toast stay off that stack. All thirty-two Emerging runtimes stay Emerging.

- [Modal Runtime](./juice-modal-runtime.md)
- [Drawer Runtime](./juice-drawer-runtime.md)
- [Sheet](./juice-sheet-runtime.md) — bottom sheet (shipped in 0.9.6; the thirty-second Emerging runtime; a `JuiceRuntimeName` in npm `@citrusworx/sigjs` **1.1.2**). Chrome contract: [juice-sheet.md](./juice-sheet.md)
- [Popover Runtime](./juice-popover-runtime.md)
- [Tooltip Runtime](./juice-tooltip-runtime.md)
- [Toast Runtime](./juice-toast-runtime.md)

#### Forms

- [Combobox Runtime](./juice-combobox-runtime.md)
- [Switch Runtime](./juice-switch-runtime.md)
- [Slider Runtime](./juice-slider-runtime.md)
- [Checkbox Runtime](./juice-checkbox-runtime.md)
- [Radio Runtime](./juice-radio-runtime.md)
- [Select Runtime](./juice-select-runtime.md)
- [Input Runtime](./juice-input-runtime.md)
- [Textarea Runtime](./juice-textarea-runtime.md)
- [Field Runtime](./juice-field-runtime.md)
- [Icon Button Runtime](./juice-icon-button-runtime.md)
- [Pressable](./juice-pressable.md) — transient press (shipped in 0.9.4; the twenty-ninth Emerging runtime)
- [Touchable Row](./juice-touchable-row.md) — 44px touch row (shipped in 0.9.4; the thirtieth Emerging runtime)

#### Page chrome

- [Keyboard avoider](./juice-keyboard-avoider-runtime.md) — software-keyboard inset (shipped in 0.9.5; the thirty-first Emerging runtime; a `JuiceRuntimeName` in npm `@citrusworx/sigjs` **1.1.2**; **1.0.0** does not name it)

#### Feedback

- [Banner Runtime](./juice-banner-runtime.md)
- [Progress Runtime](./juice-progress-runtime.md)
- [Spinner Runtime](./juice-spinner-runtime.md)

#### Disclosure

- [Accordion Runtime](./juice-accordion-runtime.md)
- [Wizard Runtime](./juice-wizard-runtime.md)
- [Disclosure Runtime](./juice-disclosure-runtime.md)

#### Data display

- [Avatar](./juice-avatar.md) — initials-or-photo mark (shipped in 0.9.3; the twenty-seventh Emerging runtime)
- [Table](./juice-table.md) — sortable grid (shipped in 0.9.3; the twenty-eighth Emerging runtime)

### CSS-only

- [Skeleton](./juice-skeleton.md) — CSS-only loading placeholder (shipped in 0.9.3)
- [List](./juice-list.md) — CSS-only stacked rows (shipped in 0.9.3)
- [Badge](./juice-badge.md) — CSS-only pill label (layout shipped in npm 0.9.2; core `--juice-badge-*` roles shipped in 0.9.3; not a runtime)
- [Safe Area](./juice-safe-area.md) — CSS-only inset (shipped in 0.9.3; not a runtime)

### Practice and roadmap

- [Best Practices](./juice-best-practices.md)
- [Roadmap](./juice-roadmap.md) (`@citrusworx/juiceui@2.0.0` live on npm, published 2026-12-12, `gitHead` `ff632c3e`. The shared overlay stack shipped in **0.9.7**. npm latest is **2.0.0**.)

## Status

Juice is still evolving, but the current public direction is stable enough to describe clearly:

- core stylesheet import
- attribute-first structure
- explicit theme import
- app-owned theme generation
- hybrid app usage with small product CSS layers
