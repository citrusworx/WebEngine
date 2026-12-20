# 08 — Attribute reference, `@citrusworx/juiceui` 2.0.0

**Generated from the shipped stylesheet, not transcribed.** Every value below was
extracted from `dist/index.css` by parsing it, so this page cannot disagree with the
build it describes.

| | |
| --- | --- |
| Package | `@citrusworx/juiceui` 2.0.0 |
| Stylesheet | `dist/index.css` |
| SHA-256 | `56420A7EFD095747DBB231470262BEB2A938187FB0D4231FAFF8B8A15A4B1CD9` |
| Size | 2,326,928 bytes |
| Rules parsed | 32,743 |
| Valued attributes | 117 |
| Presence-only attributes | 278 |
| Media queries | 15 |

**Version discipline.** If the installed version is not 2.0.0, or the SHA-256 does
not match, do not use this page. Regenerate it — see
`09-capability-discovery.md` — rather than trusting values from memory.

---

## 1. How to read this page

Three kinds of attribute exist in Juice, and they behave differently:

| Kind | Example | What it does |
| --- | --- | --- |
| **Valued** | `gap="0.75"` | matches `[gap="0.75"]`; any other value matches nothing |
| **Presence-only** | `row`, `panel`, `table` | styled by a selector that matches the attribute name alone |
| **Hook** | `field-help`, `banner-body`, `menu-item` | the attribute exists in selectors to be *targeted*; carrying it may not style anything by itself |

A value that is not in this page is inert. Juice has no validator, so a typo or an
invented value produces markup that renders, type-checks, and is silently wrong.

**Quoting matters for discovery, not for matching.** `fontSize` and the named
spacing presets are published with unquoted attribute selectors; `grid` and the
numeric spacing values are published quoted. Your markup matches either way. A
search that only looks for `name="value"` will miss every preset.

---

## 2. Valued attributes

All 117 attributes that take a value, with the number of legal values.

| Attribute | Values | Sample of legal values |
| --- | --- | --- |
| `align` | 4 | `center`, `justify`, `left`, `right` |
| `animate` | 5 | `blink`, `blink:fast`, `blink:signal`, `blink:slow`, `blink:terminal` |
| `animation` | 7 | `blink`, `blink:fast`, `blink:signal`, `blink:slow`, `blink:terminal` |
| `aria-checked` | 1 | `true` |
| `aria-current` | 2 | `false`, `page` |
| `aria-disabled` | 1 | `true` |
| `aria-expanded` | 1 | `true` |
| `aria-pressed` | 1 | `true` |
| `aria-selected` | 1 | `true` |
| `aria-sort` | 3 | `ascending`, `descending`, `none` |
| `aria-valuemax` | 1 | `100` |
| `aria-valuemin` | 1 | `0` |
| `aria-valuenow` | 101 | `0`, `1`, `10`, `100`, `11` |
| `avatar` | 2 | `round`, `square` |
| `avatar-more` | 2 | `round`, `square` |
| `badge` | 2 | `ribbon`, `square` |
| `banner` | 1 | `full` |
| `banner-tone` | 4 | `error`, `info`, `success`, `warning` |
| `bgColor` | 306 | `black-100`, `black-200`, `black-300`, `black-400`, `black-500` |
| `blur` | 2 | `md`, `sm` |
| `borderColor` | 306 | `black-100`, `black-200`, `black-300`, `black-400`, `black-500` |
| `borderStrength` | 2 | `bold`, `soft` |
| `btn` | 5 | `3d`, `flat`, `metallic`, `outline`, `text` |
| `card` | 6 | `compact`, `cta`, `feature`, `interactive`, `pricing` |
| `card-flow` | 2 | `horizontal`, `vertical` |
| `card-padding` | 3 | `lg`, `md`, `sm` |
| `card-size` | 3 | `lg`, `md`, `sm` |
| `combobox-option` | 1 | `active` |
| `content` | 1 | `page` |
| `decoration` | 1 | `underline` |
| `depth` | 4 | `lg`, `md`, `sm`, `xl` |
| `detent` | 3 | `full`, `half`, `peek` |
| `dir` | 1 | `rtl` |
| `direction` | 3 | `left`, `linear`, `radial` |
| `drawer` | 1 | `left` |
| `drawer-size` | 2 | `lg`, `sm` |
| `float` | 1 | `left` |
| `font` | 44 | `abril-fatface`, `acme`, `alientz`, `anton`, `architects-daughter` |
| `fontColor` | 275 | `black-100`, `black-200`, `black-300`, `black-400`, `black-500` |
| `fontSize` | 5 | `lg`, `md`, `sm`, `xl`, `xxl` |
| `fontWeight` | 9 | `100`, `200`, `300`, `400`, `500` |
| `gap` | 2527 | `0.1`, `0.1rem`, `0.2`, `0.25`, `0.25rem` |
| `gradient` | 32 | `bigred`, `black-down-100`, `black-down-900`, `burntorange`, `cinnamint` |
| `grid` | 8 | `2x1`, `2x2`, `3x1`, `3x2`, `3x3` |
| `height` | 3633 | `0.1%`, `0.1rem`, `0.1vh`, `0.2%`, `0.25%` |
| `hover` | 297 | `black-100`, `black-200`, `black-300`, `black-400`, `black-500` |
| `hoverText` | 9 | `orange-100`, `orange-200`, `orange-300`, `orange-400`, `orange-500` |
| `icon` | 1863 | `0`, `1`, `2`, `3`, `4` |
| `icon-button` | 1 | `round` |
| `iconcolor` | 306 | `black-100`, `black-200`, `black-300`, `black-400`, `black-500` |
| `iconSize` | 7 | `lg`, `md`, `sm`, `xl`, `xs` |
| `keyboard-avoider` | 3 | `footer`, `padding`, `translate` |
| `leading` | 10 | `10px`, `1px`, `2px`, `3px`, `4px` |
| `lib` | 1 | `solid` |
| `lineHeight` | 10 | `10rem`, `1rem`, `2rem`, `3rem`, `4rem` |
| `lines` | 8 | `1`, `2`, `3`, `4`, `5` |
| `logo` | 1 | `text` |
| `margin` | 3632 | `0.1%`, `0.1px`, `0.1rem`, `0.2%`, `0.2px` |
| `margin-bottom` | 1214 | `0.1rem`, `0.2rem`, `0.3rem`, `0.4rem`, `0.5rem` |
| `margin-left` | 1214 | `0.1rem`, `0.2rem`, `0.3rem`, `0.4rem`, `0.5rem` |
| `margin-right` | 1214 | `0.1rem`, `0.2rem`, `0.3rem`, `0.4rem`, `0.5rem` |
| `margin-top` | 1214 | `0.1rem`, `0.2rem`, `0.3rem`, `0.4rem`, `0.5rem` |
| `marginX` | 1216 | `0.1rem`, `0.25rem`, `0.2rem`, `0.3rem`, `0.4rem` |
| `marginY` | 1216 | `0.1rem`, `0.25rem`, `0.2rem`, `0.3rem`, `0.4rem` |
| `menu-root` | 4 | `bottom`, `left`, `right`, `top` |
| `menuitem` | 1 | `active` |
| `modal` | 2 | `lg`, `sm` |
| `motion` | 48 | `accordion`, `bg.alive`, `blink`, `blink:fast`, `blink:signal` |
| `motion-state` | 3 | `entering`, `exited`, `exiting` |
| `nav-toggle-icon` | 1 | `default` |
| `overlay` | 2 | `frost`, `tint` |
| `padding` | 3634 | `0.1%`, `0.1px`, `0.1rem`, `0.2%`, `0.25rem` |
| `padding-bottom` | 5 | `comfortable`, `cozy`, `expansive`, `roomy`, `snug` |
| `padding-left` | 5 | `comfortable`, `cozy`, `expansive`, `roomy`, `snug` |
| `padding-right` | 5 | `comfortable`, `cozy`, `expansive`, `roomy`, `snug` |
| `padding-top` | 5 | `comfortable`, `cozy`, `expansive`, `roomy`, `snug` |
| `paddingX` | 1216 | `0.1rem`, `0.25rem`, `0.2rem`, `0.3rem`, `0.4rem` |
| `paddingY` | 1216 | `0.1rem`, `0.25rem`, `0.2rem`, `0.3rem`, `0.4rem` |
| `panel` | 2 | `compact`, `roomy` |
| `pill` | 1 | `accent` |
| `popover-root` | 4 | `bottom`, `left`, `right`, `top` |
| `position` | 3 | `absolute`, `toBack`, `toFront` |
| `pressable` | 1 | `scale` |
| `progress` | 1 | `indeterminate` |
| `role` | 1 | `region` |
| `rounded` | 3 | `lg`, `md`, `sm` |
| `safe-area` | 4 | `bottom`, `top`, `x`, `y` |
| `scale` | 3 | `lg`, `md`, `sm` |
| `shadow` | 306 | `black-100`, `black-200`, `black-300`, `black-400`, `black-500` |
| `shadowTone` | 2 | `cool`, `warm` |
| `sheet-detents` | 3 | `full`, `half`, `peek` |
| `sheet-overlay` | 2 | `none`, `static` |
| `size` | 1 | `1` |
| `skeleton` | 3 | `circle`, `rect`, `text` |
| `slider` | 1 | `vertical` |
| `space` | 5 | `around`, `between`, `end`, `evenly`, `start` |
| `span` | 6 | `1`, `2`, `3`, `4`, `5` |
| `state` | 4 | `alert`, `info`, `success`, `warning` |
| `status` | 4 | `away`, `busy`, `offline`, `online` |
| `step` | 3 | `active`, `completed`, `pending` |
| `step-page` | 1 | `welcome` |
| `step-value` | 2 | `live`, `provisioning` |
| `surfaceTone` | 3 | `muted`, `soft`, `strong` |
| `table-align` | 3 | `center`, `end`, `start` |
| `texture` | 54 | `grid.pat-`, `grid.pat-001`, `grid.pat-002`, `grid.pat-003`, `grid.pat-00… |
| `theme` | 1 | `citrusmint-300` |
| `toast` | 4 | `error`, `info`, `success`, `warning` |
| `toast-region` | 4 | `bottom-left`, `bottom-right`, `top-left`, `top-right` |
| `tooltip-root` | 4 | `bottom`, `left`, `right`, `top` |
| `touchable-row` | 3 | `chevron`, `dense`, `undivided` |
| `touchable-row-subtitle` | 1 | `clamp` |
| `touchable-row-title` | 1 | `clamp` |
| `type` | 25 | ``, `actions`, `bar`, `brand`, `breadcrumb` |
| `variant` | 3 | `glass`, `monochromatic`, `tinted` |
| `weight` | 1 | `normal` |
| `width` | 3633 | `0.1%`, `0.1rem`, `0.1vw`, `0.2%`, `0.25%` |
| `wizard-rail` | 2 | `left`, `right` |

Where a count is large (>100) the values are a generated grid — spacing, size, colour
scale or icon. Their grammar is described in §4 and §5. Full enumerations live in
`evidence/juice-2.0.0/attr-inventory.json`.

---

## 3. Presence-only attributes

These 278 attributes have no value form. They appear in selectors by name.
Carrying one styles the element only if a rule matches it *in that position* — the
`[list]` case in §6 is the counter-example that catches people out.

<details>
<summary>Full list</summary>

| attribute | | | |
| --- | --- | --- | --- |
| `accordion` | `accordion-item` | `actions` | `active` |
| `arch-divider` | `arch-feature` | `arch-features` | `arch-hero-actions` |
| `arch-hero-header` | `arch-layer` | `arch-layer-label` | `arch-layer-wrap` |
| `arch-stack` | `arch-summary` | `arch-summary-item` | `architecture-hero` |
| `auto` | `avatar-group` | `banner-body` | `banner-close` |
| `bleed` | `brand` | `breadcrumb` | `breadcrumb-item` |
| `breadcrumb-link` | `breadcrumb-separator` | `card-actions` | `card-body` |
| `card-divider` | `card-header` | `card-large` | `card-media` |
| `card-meta` | `card-small` | `categories-grid` | `category-card` |
| `category-cta` | `category-icon` | `center` | `centered` |
| `check-mark` | `checkbox` | `code-block` | `combobox` |
| `combobox-input` | `combobox-list` | `combobox-trigger` | `container` |
| `cta` | `cta-actions` | `cta-note` | `cta-subtitle` |
| `cta-title` | `dashboard-main` | `dashboard-shell` | `dashboard-sidebar` |
| `dense` | `dev-hero-actions` | `dev-hero-header` | `dev-quickstart` |
| `developers-hero` | `disabled` | `disclosure` | `disclosure-panel` |
| `disclosure-trigger` | `divided` | `doc-link` | `domain-summary` |
| `dot` | `dragging` | `drawer-body` | `drawer-close` |
| `drawer-header` | `drawer-overlay` | `engineer-item` | `engineers` |
| `engineers-list` | `error` | `eyebrow` | `feature` |
| `feature-icon` | `featured` | `features` | `field` |
| `field-error` | `field-help` | `field-label` | `final-cta` |
| `final-cta-inner` | `fixed` | `fluid` | `forgot-link` |
| `form` | `four-steps-list` | `full` | `group` |
| `help` | `hero` | `hero-actions` | `hero-eyebrow` |
| `hero-meta` | `hero-subtitle` | `hero-title` | `hidden` |
| `href` | `input` | `input-label` | `install-card` |
| `install-footnote` | `install-grid` | `install-icon` | `invalid` |
| `keyboard-open` | `label` | `lede` | `left` |
| `line-body` | `line-cost` | `line-item` | `list` |
| `list-content` | `list-item` | `list-leading` | `list-secondary` |
| `list-trailing` | `login-brand` | `login-card` | `login-divider` |
| `login-field` | `login-field-label` | `login-footer` | `login-form` |
| `login-header` | `login-page` | `login-providers` | `login-submit` |
| `logo-suffix` | `menu` | `menu-button` | `menu-label` |
| `menu-separator` | `modal-body` | `modal-close` | `modal-header` |
| `modal-overlay` | `mode-row` | `multiple` | `narrow` |
| `nav-actions` | `nav-brand` | `nav-divider` | `nav-group` |
| `nav-link` | `nav-links` | `numeric` | `order-summary` |
| `outline` | `page-header` | `pagination` | `pagination-ellipsis` |
| `pagination-item` | `pagination-link` | `pagination-next` | `pagination-prev` |
| `pagination-status` | `philosophy-badge` | `philosophy-card` | `philosophy-grid` |
| `placeholder` | `plan` | `plan-amount` | `plan-currency` |
| `plan-description` | `plan-features` | `plan-header` | `plan-period` |
| `plan-price` | `popover-body` | `popover-close` | `popover-header` |
| `popover-panel` | `pressed` | `progress-fill` | `progress-label` |
| `quickstart-body` | `quickstart-card` | `radio` | `radiogroup` |
| `resource-tile` | `resources-grid` | `reverse` | `right` |
| `round` | `row` | `search-input-group` | `search-panel` |
| `search-panel-header` | `search-result` | `search-results` | `section-header` |
| `select` | `select-label` | `selected` | `selected-domain` |
| `sheet` | `sheet-body` | `sheet-close` | `sheet-footer` |
| `sheet-handle` | `sheet-header` | `sidebar-brand` | `sidebar-footer` |
| `sidebar-nav` | `slider-fill` | `slider-thumb` | `sortable` |
| `spinner` | `spinner-label` | `stack` | `stat` |
| `stat-label` | `stat-value` | `static` | `stats` |
| `step-arrow` | `step-body` | `step-header` | `step-indicator` |
| `step-marker` | `step-nav` | `step-row` | `step-tracker` |
| `steps` | `sticky` | `striped` | `subtle` |
| `summary-card` | `summary-items` | `summary-mode` | `summary-total` |
| `switch` | `tab` | `tab-panel` | `table` |
| `table-scroll` | `tabs` | `tabs-list` | `text` |
| `textarea` | `textarea-label` | `tier` | `tier-arrow` |
| `tier-cell` | `tier-diagram` | `tier-label` | `toast-body` |
| `toast-close` | `toast-title` | `tooltip-panel` | `total-amount` |
| `touchable-row-content` | `touchable-row-leading` | `touchable-row-trailing` | `trust` |
| `two-way` | `two-ways-grid` | `version` | `wide` |
| `wizard-body` | `wizard-content` | `wizard-header` | `wizard-shell` |
| `workflow` | `workflow-connector` | `workflow-step` | `workflow-step-marker` |
| `wrap` | `zone` |  |  |

</details>

---

## 4. Full value lists for composition-critical attributes

### `grid`

Eight values, nothing else. `1x3`, `5x1` and `2x3` do not exist.

`2x1`, `2x2`, `3x1`, `3x2`, `3x3`, `4x1`, `4x3`, `4x4`

### `fontSize`

Five tokens. `fontSize="2rem"` matches nothing.

`lg`, `md`, `sm`, `xl`, `xxl`

### `space`

`justify-content` only. The element must already be a flex container.

`around`, `between`, `end`, `evenly`, `start`

### `span`

Declared twice — `grid-column` and `grid-row` — so the axis is decided by source order. See J13.

`1`, `2`, `3`, `4`, `5`, `6`

### `scale`

Component scale used by buttons, avatars, skeletons, icons.

`lg`, `md`, `sm`

### `size`

Single value; exists for one component only.

`1`

### `rounded`

Corner radius steps.

`lg`, `md`, `sm`

### `depth`

Shadow depth steps.

`lg`, `md`, `sm`, `xl`

### `borderStrength`

Border weight.

`bold`, `soft`

### `shadowTone`

Shadow colour temperature.

`cool`, `warm`

### `surfaceTone`

Surface emphasis.

`muted`, `soft`, `strong`

### `variant`

Surface recipes.

`glass`, `monochromatic`, `tinted`

### `overlay`

Overlay treatment for modals, drawers, sheets.

`frost`, `tint`

### `blur`

Backdrop blur steps.

`md`, `sm`

### `banner-tone`

Banner semantic tones.

`error`, `info`, `success`, `warning`

### `state`

Generic semantic state.

`alert`, `info`, `success`, `warning`

### `status`

Presence status for avatars.

`away`, `busy`, `offline`, `online`

### `toast`

Toast tones.

`error`, `info`, `success`, `warning`

### `table-align`

Alignment for `[table]` descendants.

`center`, `end`, `start`

### `lines`

Skeleton line counts.

`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`

### `iconSize`

Icon size steps.

`lg`, `md`, `sm`, `xl`, `xs`, `xxl`, `xxs`

### `nav-toggle-icon`

Only one value; `[nav-toggle-icon=default]` draws the hamburger.

`default`

### `theme`

The **only** value of the `theme` *attribute* is a button/nav swatch. A page theme is `theme="<id>"` on a root element — a different mechanism with 17 shipped ids.

`citrusmint-300`

---

## 5. Spacing value grammar

Five named presets apply to `padding`, `paddingX`, `paddingY`, `gap`, and the four
longhand padding attributes:

| Preset | Base |
| --- | --- |
| `comfortable` | 2rem |
| `cozy` | 1rem |
| `expansive` | 6rem |
| `roomy` | 4rem |
| `snug` | 0.5rem |

Named values on `padding`: `comfortable`, `cozy`, `expansive`, `roomy`, `snug`.

Named values on `gap`: `comfortable`, `cozy`, `expansive`, `roomy`, `snug`.

All of them resolve to `calc(<base> * var(--juice-spacing-scale, 1))`, so presets are
responsive too. The scale is `1` ≥1024 px, `0.8` at 768–1023, `0.75` at 640–767 and
`0.5` ≤639 px.

### What does not exist

Verified absent from the stylesheet:

| Written | Why it fails |
| --- | --- |
| `gap="0"` | spacing starts at `0.1`; there is no zero anywhere in the scale |
| `padding="0"`, `margin="0"` | same |
| `padding="12px 24px"` | no multi-value shorthand exists |
| `padding-top="0.5rem"` | longhand padding accepts **only** the five presets |
| `fontSize="2rem"` | five tokens only |
| `grid="1x3"` | eight grid values only |
| `align="center"` on a `div` | `align` is scoped to `p` and `[section-header]` |

---

## 6. Element-scoped and position-scoped attributes

An attribute can exist and still not apply to your element. Verified cases:

| Attribute | Applies to | Silent no-op on |
| --- | --- | --- |
| `align` | `p[align=…]`, `[section-header][align=…]` | anything else |
| `span` | children of a grid | non-grid children |
| `gap` | flex or grid containers | a plain `div` |
| `space` | flex containers | a plain `div` |
| `wrap` | `[row]` | a `stack` |
| `reverse` | `[stack]` | a `row` |
| `lines` | `[skeleton=text]` | other skeletons |
| `table-align` | `[table]` descendants | unrelated elements |

### The `[list]` lesson

There is **no** rule whose selector is exactly `[list]`. There *is* a rule:

```css
:where(ul,ol,div)[list]{display:flex;flex-direction:column;…;list-style:none;padding:0;gap:var(--juice-list-gap)}
```

So `[list]` on a `ul`, `ol` or `div` **is** styled, and the same attribute on a `span`
is not. An exact-selector search reports "no rule" and leads to the wrong conclusion.
This is the single most important limitation of naive capability discovery.

---

## 7. What this reference does not cover

| Area | Where to look instead |
| --- | --- |
| Themes and their role variables | the theme files in the package; not parsed here |
| Component runtimes (32 of them) | `docs/juice/juice-runtime-behavior.md` and the per-component pages |
| Typography contract and fonts | `docs/juice/juice-typography-contract.md` |
| Colour scales (275 `fontColor`, 306 `bgColor`) | `docs/juice/juice-colors.md`; values follow `<hue>-<100…900>` |
| Icon names (1,863 `icon` values) | `docs/juice/juice-icons*.md` |
| Texture and gradient families | `docs/juice/juice-surfaces.md` |

Prose documentation is **orientation**, not capability. Where this page and a prose
document disagree, this page wins for 2.0.0, because it is derived from the build.
