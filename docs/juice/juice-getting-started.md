# Getting Started With Juice

This is the best starting point if you want to use Juice the way the library works today.

## What Juice is

Juice is a CSS-first, attribute-driven styling system.

It gives you:

- layout primitives like `stack`, `row`, `grid`, and `gap`
- spacing and sizing in markup
- structural hooks like `card`, `panel`, `hero`, `cta`, and `badge`
- shared responsive behavior
- a theme contract that can be generated from config

Juice is not a behavior framework. Pair it with Sig.js or app code when the UI needs state and runtime interaction.

## Install

Add the published package with the CLI you already use:

```bash
npm install @citrusworx/juiceui
pnpm add @citrusworx/juiceui
yarn add @citrusworx/juiceui
bun add @citrusworx/juiceui
```

Monorepo contributors already have the workspace package linked — you do not add it again. Workspace scripts such as `yarn workspace @citrusworx/juiceui generate:themes` stay yarn because this repo is a Yarn workspace.

## Plain HTML / CDN (no bundler)

The published files live in `dist/` (`index.css`, `themes/<id>.css`, `index.js`). There is no first-party Juice CDN, but those files are on npm, so jsDelivr and unpkg serve them. Verified against `@citrusworx/juiceui@2.0.0`.

The shared overlay stack shipped in **0.9.7**. npm latest is **2.0.0** (published 2026-12-12, `gitHead` `ff632c3e`). The pin below is that published tarball. It includes last-opened-wins Escape and outside pointer for modal, drawer, sheet, popover, menu, and combobox, the `'cascade'` dismiss reason, skipped focus restore on a cascaded dialog, and a non-modal sheet suspending the modal trap. Tooltip and toast stay off that stack. All thirty-two Emerging runtimes stay Emerging.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@citrusworx/juiceui@2.0.0/dist/index.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@citrusworx/juiceui@2.0.0/dist/themes/kiwipress.css" />

<body theme="kiwipress">
  <!-- markup -->
  <script type="module" src="https://cdn.jsdelivr.net/npm/@citrusworx/juiceui@2.0.0/dist/index.js"></script>
</body>
```

The JS `<script>` is optional. Loading it auto-enhances Emerging runtimes. Core CSS plus a theme is enough for CSS-first composition. Pin a version — do not rely on a floating `@latest` for production.

unpkg uses the same paths under `https://unpkg.com/@citrusworx/juiceui@2.0.0/`.

If you prefer not to hit a CDN, copy the same files from `node_modules/@citrusworx/juiceui/dist/` (or `libraries/juice/dist/` in this repo) next to your HTML. See the [course first look](./course/00-first-look.md) standalone path.

## Import the core stylesheet

```ts
import "@citrusworx/juiceui/styles";
```

That gives you the shared structural and attribute-driven styling layer. 2.0.0 moved the Google/Typekit `@import` rules out of `./styles`; add `@citrusworx/juiceui/styles/fonts` only when you need those imports. `[font="…"]` values now autolink on import. The `x-… y-…` pair shorthands moved to `@citrusworx/juiceui/styles/utilities/pairs`. If you are upgrading from 1.x, update `data-*` markup and selectors per [Juice 2.0 attribute renames](./juice-2.0-attribute-renames.md).

## Add a theme

Juice core is intentionally separate from theme identity.

You should import either:

- a library theme (`aquaflux`, `kiwipress`, `citrusmint`, `tide`, `retro-afterburn`, `retro-arcade-glow`, `retro-boardwalk`, `retro-denim-dial`, `retro-forest-radio`, `retro-orchard-club`, `retro-poolside-pop`, `retro-signal-garden`, `retro-sunset-motel`, or `retro-violet-parlor`), or
- an app-generated theme

Example with a library theme:

```ts
import "@citrusworx/juiceui/styles";
import "@citrusworx/juiceui/styles/themes/tide";
```

```html
<body theme="tide"></body>
```

Example with an app-generated theme:

```ts
import "@citrusworx/juiceui/styles";
import "./generated/blackwatersound-theme.css";
```

```html
<body theme="blackwatersound"></body>
```

## The mental model

Use Juice with this split:

- Juice attributes control structure and composition
- theme CSS controls identity and defaults
- app CSS handles small brand-specific exceptions
- Sig.js or app code handles behavior

That split is healthier than trying to push every visual decision into either utilities or handwritten one-off CSS.

## First page example

```html
<main stack gap="2rem">
  <section hero padding="2rem" stack gap="1rem">
    <p>Publishing</p>
    <h1>Attribute-first UI with app-owned identity</h1>
    <p>
      Juice keeps layout in markup. The theme defines type, color, and surface tone.
    </p>
  </section>

  <section grid gap="1rem">
    <article card padding="1.25rem" stack gap="0.75rem">
      <h2>Structure</h2>
      <p>Use `stack`, `row`, `grid`, `gap`, and spacing attributes first.</p>
    </article>

    <aside panel padding="1.25rem" stack gap="0.75rem">
      <h2>Identity</h2>
      <p>Use the generated theme for typography, colors, and semantic defaults.</p>
    </aside>
  </section>
</main>
```

## App-owned themes

This is one of the most important current updates to Juice.

An app can keep its own theme config, for example:

```text
apps/blackwatersound/front/juice.theme.yaml
```

Then generate local artifacts:

```bash
yarn workspace @citrusworx/juiceui generate:themes \
  --config ../../apps/blackwatersound/front/juice.theme.yaml \
  --css-out ../../apps/blackwatersound/front/src/generated/blackwatersound-theme.css \
  --yaml-out ../../apps/blackwatersound/front/src/generated/blackwatersound-theme.yaml
```

This means:

- the app owns the brand contract
- Juice owns the generator
- Juice still provides the shared layout/styling system

## Theme config shape

The generator currently expects:

- `id`
- `name`
- `typography.body`
- `typography.heading`
- optional `typography.variants`
- `palette`
- optional `named_surfaces`

Typography variants now matter because an app can define additional role fonts beyond just body and heading.

Example roles:

- `body_semicondensed`
- `body_condensed`
- `display_inline`
- `display_rough`
- `display_shadow`
- `display_solid`

The generator emits CSS custom properties for those variants, which the app can then use in its own selectors.

## Hybrid usage

The current recommended pattern for real apps is hybrid:

- attribute-first markup for structure
- theme-generated CSS for identity
- small app selectors for product-specific polish

That is the model Blackwater Sound now demonstrates.

## Built-in runtime vs Sig.js

Importing `@citrusworx/juiceui` auto-starts browser runtimes for valid Juice markup:

- navigation
- accordion / disclosure
- tabs
- modal / dialog
- drawers
- toasts / snackbars
- popovers
- wizards / multi-step shells
- tooltips / hover-focus tips
- comboboxes / list autocomplete
- banners / inline alerts
- menus / menu buttons
- switches / APG toggles
- sliders / APG sliders
- checkboxes / APG checkboxes
- radios / APG radio groups
- breadcrumbs / light trails
- progress bars / APG progressbars
- pagination / page sets
- disclosures / one trigger, one panel (shipped in 0.9.2)
- spinners / indeterminate busy indicators (shipped in 0.9.2)
- selects / native dropdowns (shipped in 0.9.2)
- inputs / native text fields (shipped in 0.9.2)
- textareas / native multiline fields (shipped in 0.9.2)
- fields / help and error on a wrapped control (shipped in 0.9.2)
- icon buttons / square and round controls, with optional `[toggle]` (shipped in 0.9.3)
- avatars / initials or photo, with image-error fallback (shipped in 0.9.3)
- tables / sortable headers on a native table (shipped in 0.9.3)
- pressables / transient press on any host (shipped in 0.9.4)
- touchable rows / 44px rows with optional selection (shipped in 0.9.4)
- keyboard avoiders / padding, translate, or a sticky footer clear of the software keyboard (shipped in 0.9.5)
- sheets / bottom dialogs with peek, half, and full detents (shipped in 0.9.6)
- motion core / tokens, overlay enter and exit, and `[motion="accordion"]` height (shipped in 0.9.2)

`[skeleton]` is not in that list. It is CSS-only loading chrome: core CSS paints the rect, text, and circle placeholders, and the JS entry does not boot it. It shipped in 0.9.3. It does not change the thirty-two runtime count. See [Skeleton](./juice-skeleton.md).

`[list]` is not in that list. It is CSS-only stacked rows: core CSS paints `[list]` on `ul`, `ol`, or `div`, and the JS entry does not boot it. It shipped in 0.9.3. It does not change the thirty-two runtime count. See [List](./juice-list.md).

`[badge]` is not in that list. It is CSS-only label chrome: core CSS paints the pill, square, and ribbon, and the JS entry does not boot it. The base layout shipped in npm 0.9.2. Core `--juice-badge-*` roles shipped in 0.9.3. It does not change the thirty-two runtime count. See [Badge](./juice-badge.md).

`[safe-area]` is not in that list. It is CSS-only inset chrome: core CSS pads the host, and the JS entry does not boot it. It shipped in 0.9.3. It does not change the thirty-two runtime count. The viewport meta tag needs `viewport-fit=cover`. See [Safe Area](./juice-safe-area.md).

Those features should work without app init, and they work without Sig.

Observable state is the DOM contract `juice:change` plus `getState()`, shipped in 0.9.3. Sig’s optional adapter is a separate import, `@citrusworx/sigjs/juice`.

The component index is [Runtime behavior](./juice-runtime-behavior.md#components). State shapes are [`juice:change`](./juice-runtime-behavior.md#juicechange).

Use Sig.js for app-specific state:

- counters
- filters
- route-aware UI
- reactive updates after render

Juice and Sig.js fit well together because Juice owns styling plus a few built-in interactions, and Sig.js owns application behavior.

## What to use first

1. import `@citrusworx/juiceui/styles`
2. import a theme CSS file
3. set `theme="..."` at the app root
4. compose pages with `stack`, `row`, `grid`, `gap`, and semantic surface hooks
5. add app CSS only where brand-specific polish is truly needed
6. add Sig.js only where app-specific runtime behavior is needed

If you are not in a bundler app, use the CDN or copy-dist path under [Plain HTML / CDN](#plain-html--cdn-no-bundler) instead of steps 1–2. The JS module is still optional.

## Best current advice

- Let Juice own structure
- Let the theme own identity
- Keep custom classes or selectors small and intentional
- Do not wait on config to start using Juice
- Do use app-owned theme config when a product needs a real brand system

## Where to go next

- [Styles](./juice-styles.md)
- [Typography Contract](./juice-typography-contract.md)
- [Theme Contract](./juice-theme-contract.md)
- [Theme Authoring](./juice-theme-authoring.md)
- [Theme Manual](./juice-theme-manual.md)
- [Best Practices](./juice-best-practices.md)
- [Avatar](./juice-avatar.md) — initials-or-photo mark (shipped in 0.9.3; the twenty-seventh Emerging runtime)
- [Table](./juice-table.md) — sortable grid (shipped in 0.9.3; the twenty-eighth Emerging runtime)
- [Pressable](./juice-pressable.md) — transient press (shipped in 0.9.4; the twenty-ninth Emerging runtime)
- [Touchable Row](./juice-touchable-row.md) — 44px touch row (shipped in 0.9.4; the thirtieth Emerging runtime)
- [Keyboard avoider](./juice-keyboard-avoider-runtime.md) — software-keyboard inset (shipped in 0.9.5; the thirty-first Emerging runtime)
- [Sheet](./juice-sheet-runtime.md) — bottom sheet (shipped in 0.9.6; the thirty-second Emerging runtime). Chrome: [juice-sheet.md](./juice-sheet.md)
- [Skeleton](./juice-skeleton.md) — CSS-only loading placeholder (shipped in 0.9.3; not a runtime)
- [List](./juice-list.md) — CSS-only stacked rows (shipped in 0.9.3; not a runtime)
- [Badge](./juice-badge.md) — CSS-only pill label (layout shipped in npm 0.9.2; core roles shipped in 0.9.3; not a runtime)
- [Safe Area](./juice-safe-area.md) — CSS-only inset (shipped in 0.9.3; not a runtime)
