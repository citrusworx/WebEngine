# Runtime behavior

Import `@citrusworx/juiceui` and valid markup runs in the browser. Most pages never call `init`.

Juice does not load Sig. Observation is the DOM contract below. The optional adapter is `@citrusworx/sigjs/juice`.

Twenty-five runtimes, navigation through field, shipped in `@citrusworx/juiceui@0.9.2`. Icon button, avatar, and table shipped in 0.9.3. Pressable and touchable row shipped in 0.9.4. Keyboard avoider shipped in 0.9.5. Sheet is the thirty-second runtime and shipped in 0.9.6. All thirty-two stay Emerging. The 1.0 classification of names, exports, and tokens is the [public contract](./juice-public-contract.md).

The shared overlay stack shipped in **0.9.7**. npm latest is **2.0.0** (published 2026-12-12, `gitHead` `ff632c3e`). Last-opened-wins Escape and outside pointer cover modal, drawer, sheet, popover, menu, and combobox. The dismiss reason is `'cascade'`. A cascaded dialog skips focus restore. A non-modal sheet suspends the modal trap under it. Tooltip and toast stay off that stack. All thirty-two Emerging runtimes stay Emerging.

## Components

### Navigation

| Component | Markup hook | What it's for | Docs |
| --- | --- | --- | --- |
| Navigation | `nav[type="bar\|links\|mobile\|sidebar"]` | Shows bar and links on desktop, and a mobile toggle for the sidebar. | [Navigation](./juice-navigation-runtime.md) |
| Menu | `[menu-root]` | Action menu on a button. | [Menu](./juice-menu-runtime.md) |
| Tabs | `[tabs]` | One selected panel. All 14 themes bind `--juice-tabs-*`. | [Tabs](./juice-tabs-runtime.md) |
| Breadcrumb | `[breadcrumb]` | A trail of links. Landmark name `Breadcrumb`. | [Breadcrumb](./juice-breadcrumb-runtime.md) |
| Pagination | `[pagination]` | A set of pages. Landmark name `Pagination`. | [Pagination](./juice-pagination-runtime.md) |

### Overlays

| Component | Markup hook | What it's for | Docs |
| --- | --- | --- | --- |
| Modal | `[modal-overlay]` | Centered dialog. Focus trap. One modal at a time. | [Modal](./juice-modal-runtime.md) |
| Drawer | `[drawer-overlay]` | Edge dialog, `left` or `right`. Focus trap. | [Drawer](./juice-drawer-runtime.md) |
| Sheet | `[sheet-overlay]` | Bottom dialog. Detents `peek`, `half`, `full`. Shipped in 0.9.6. A `JuiceRuntimeName` in npm sigjs **1.1.2** (32 names). `juice:change` comes from `[sheet-overlay]`. Binds on juiceui 0.9.6+. On 0.9.5 `bind` throws. sigjs **1.1.1** does not name sheet (31 names). | [Sheet](./juice-sheet-runtime.md) |
| Popover | `[popover-root]` | Panel anchored to a control. Surface is `[popover-panel]`. | [Popover](./juice-popover-runtime.md) |
| Tooltip | `[tooltip-root]` | Hover or focus tip. Surface is `[tooltip-panel]`. | [Tooltip](./juice-tooltip-runtime.md) |
| Toast | `[toast-region]` | Corner stack of messages. Default `top-right`. | [Toast](./juice-toast-runtime.md) |

### Forms

| Component | Markup hook | What it's for | Docs |
| --- | --- | --- | --- |
| Input | `<input input>` | Native text field. | [Input](./juice-input-runtime.md) |
| Textarea | `<textarea textarea>` | Native multiline field. | [Textarea](./juice-textarea-runtime.md) |
| Select | `<select select>` | Native dropdown. The open list stays the platform popup. | [Select](./juice-select-runtime.md) |
| Combobox | `[combobox]` | Text field plus a filtered list. | [Combobox](./juice-combobox-runtime.md) |
| Checkbox | `[checkbox]` | Binary checkbox. | [Checkbox](./juice-checkbox-runtime.md) |
| Radio | `[radiogroup]` | One option in a group. `[radio]` outside the group is ignored. | [Radio](./juice-radio-runtime.md) |
| Switch | `[switch]` | Binary toggle on a button. A checkbox host is secondary. | [Switch](./juice-switch-runtime.md) |
| Slider | `[slider]` | Single horizontal value the user sets. | [Slider](./juice-slider-runtime.md) |
| Field | `[field]` | Help and error text around a control. Not a validator. | [Field](./juice-field-runtime.md) |
| Icon button | `[icon-button]` | Square icon-only control. Shipped in 0.9.3. | [Icon button](./juice-icon-button-runtime.md) |
| Pressable | `[pressable]` | Transient press. Shipped in 0.9.4. | [Pressable](./juice-pressable.md) |
| Touchable row | `[touchable-row]` | 44px row. Shipped in 0.9.4. | [Touchable row](./juice-touchable-row.md) |

### Feedback

| Component | Markup hook | What it's for | Docs |
| --- | --- | --- | --- |
| Banner | `[banner]` | Inline alert. Stays until dismiss. | [Banner](./juice-banner-runtime.md) |
| Progress | `[progress]` | Meter the user does not set. | [Progress](./juice-progress-runtime.md) |
| Spinner | `[spinner]` | Busy indicator with no value. | [Spinner](./juice-spinner-runtime.md) |

### Disclosure

| Component | Markup hook | What it's for | Docs |
| --- | --- | --- | --- |
| Accordion | `[accordion]` | Several sections, multi-open. All 14 themes bind `--juice-accordion-*`. | [Accordion](./juice-accordion-runtime.md) |
| Disclosure | `[disclosure]` | One trigger and one panel. | [Disclosure](./juice-disclosure-runtime.md) |
| Wizard | `[wizard-shell]` | Multi-step flow. One page visible. | [Wizard](./juice-wizard-runtime.md) |

### Data display

| Component | Markup hook | What it's for | Docs |
| --- | --- | --- | --- |
| Avatar | `[avatar]` | Initials or a photo. Shipped in 0.9.3. | [Avatar](./juice-avatar.md) |
| Table | `<table table>` | Sortable grid. Shipped in 0.9.3. | [Table](./juice-table.md) |

### Page chrome

| Component | Markup hook | What it's for | Docs |
| --- | --- | --- | --- |
| Keyboard avoider | `[keyboard-avoider]` | Inset while the software keyboard is open. Shipped in 0.9.5. A `JuiceRuntimeName` in npm sigjs **1.1.1** and **1.1.2**. | [Keyboard avoider](./juice-keyboard-avoider-runtime.md) |

CSS-only, and not part of the thirty-two:

- [Skeleton](./juice-skeleton.md)
- [List](./juice-list.md)
- [Badge](./juice-badge.md)
- [Safe area](./juice-safe-area.md)

## Choosing between similar components

| You need | Use | Not |
| --- | --- | --- |
| A centered dialog with a focus trap | Modal | Drawer, popover, toast |
| An edge-docked dialog | Drawer | Modal |
| A bottom sheet with detents | Sheet | Drawer, modal |
| A floating panel anchored to a control | Popover | Tooltip, menu, modal |
| A hover or focus tip with no interactive content | Tooltip | Popover, native `title` |
| A corner stack of messages | Toast | Banner, a dialog |
| An inline alert that stays until dismiss | Banner | Toast |
| An action menu | Menu | Popover, combobox, a menubar |
| A text field with a filtered list | Combobox | Native select, popover |
| The platform dropdown | Select | Combobox |
| A native text field | Input | Combobox, select |
| A native multiline field | Textarea | Input, select, combobox |
| Help and error text around a control | Field | A validation engine |
| A binary toggle that is not a form checkbox | Switch | Checkbox |
| A form checkbox | Checkbox | Switch |
| One option in a group | Radio | Checkbox |
| A value the user sets | Slider | Progress |
| A meter the user does not set | Progress | Slider, spinner |
| A busy indicator with no value | Spinner | Progress |
| One panel at a time in a tablist | Tabs | Accordion, wizard |
| Several sections, more than one open | Accordion | Disclosure |
| One trigger and one panel | Disclosure | Accordion |
| A multi-step flow | Wizard | Tabs, a dialog |
| A trail of links | Breadcrumb | Pagination, a router |
| A set of pages | Pagination | Breadcrumb, a router |
| A square icon-only control | Icon button | Switch, checkbox |
| A transient press | Pressable | A latched toggle |
| A 44px row | Touchable row | Table, list |
| Initials or a photo | Avatar | Badge, `[skeleton="circle"]` |
| A sortable grid | Table | List |
| Space for the software keyboard | Keyboard avoider | Safe area |

## Automatic behavior

The entry watches for the hooks in the tables above.

- It boots on `DOMContentLoaded` when the document is still loading, and immediately otherwise.
- It responds to later DOM changes. [Sync](#sync).
- It does not need app init, a framework adapter, or business logic.

The same markup works in raw HTML, server templates, Sig, and React, because the runtime sees DOM.

`stop*Runtime()` destroys the document controller. A second `start*Runtime()` syncs and returns the same controller, or `null` when there is no document.

`stopNavigationRuntime()` does not cancel a deferred boot. That `DOMContentLoaded` listener is anonymous. Every other `stop*Runtime()` cancels its deferred boot.

Each runtime also exports `create*` and `init*`. `init*` is the same call as `create*`. A custom-root controller can run beside the document runtime. `createEventClaim` in `libraries/juice/src/js/src/shared/events.ts` is created once per runtime module, so a click or key is handled once and the host state changes once. `createJuiceChanges` in `libraries/juice/src/js/src/shared/change.ts` is constructed inside each `create*` call, so each controller keeps its own snapshot. `note` dispatches `juice:change` when that snapshot differs from the host. The controller that did not handle the event still reads the new state from its `sync` after the mutation and dispatches its own `juice:change`. The auto-started controller and one custom-root controller both covering the host publish two `juice:change` events for one state change.

<details>
<summary>What a runtime owns</summary>

The runtime owns built-in interaction and the accessibility state that markup implies.

It does not own business logic, app workflows, or framework state.

If valid Juice markup is in the browser, the feature should run without app glue.

</details>

## Sync

The DOM can change after load, including in hydrated pages.

A mutation observer schedules `sync()` on the next animation frame, so a burst of edits becomes one pass.

Some events publish immediately and are not deferred to that frame. Avatar `load` and `error`, and a table sort click, are two of those. Each runtime page names its own.

Shared modules under `libraries/juice/src/js/src/shared/` are not a public multi-feature API. Two groups are re-exported from `@citrusworx/juiceui`: the motion helpers `runMotion`, `createElementMotion`, `createMotionCancelToken`, `prefersReducedMotion`, and `subscribeReducedMotion` (public, Emerging), and `JUICE_CHANGE_EVENT` plus `JuiceChangeDetail` (Frozen). Layer, focus, and change bookkeeping stay internal. See [Animations](./juice-animations.md#motion-types) and the [public contract](./juice-public-contract.md).

## Escape / layering

Open overlays follow [Nesting and Escape](#nesting-and-escape). Paint order is separate. See [Z-index bands](#z-index-bands).

## Nesting and Escape

The shared overlay stack shipped in **0.9.7**. npm latest is **2.0.0** (published 2026-12-12, `gitHead` `ff632c3e`). The published 2.0.0 tarball includes it. The stack shipped in 0.9.7.

Modal, drawer, sheet, popover, menu, and an open combobox list share one open-order stack. The last one opened owns Escape and outside pointerdown. Tooltip and toast are not stack layers.

The bookkeeping under `libraries/juice/src/js/src/shared/` is internal. It is not a public export, and the public `create` / `init` / `start` / `stop` contract is unchanged.

### Last opened wins

Escape and an outside pointer go to the layer opened most recently.

A popover opened inside a dialog closes on the first Escape. The dialog stays open. The next Escape closes the dialog.

A combobox list inside a popover inside a dialog closes from the inside out: the list, then the popover, then the dialog.

A modal opened after a drawer closes before the drawer. A drawer opened after a modal closes before the modal. A sheet and a modal follow the same rule. Among several sheets, Escape closes the one opened last, including `sheet-overlay="none"`.

One Escape closes one layer. An Escape whose default is already prevented, or that is still composing, closes nothing.

An exiting layer stays in the order until `hidden` is set. A second Escape does not start a second close of a layer that is already exiting.

### Cascade

Closing a layer dismisses every layer opened above it, from the top down, with dismiss reason `'cascade'`. `popLayer` in `libraries/juice/src/js/src/shared/layer-stack.ts` calls `dismiss('cascade')` on those upper layers from the top down. `'cascade'` is that internal dismiss reason. It is not a field on `juice:change`.

Modal, drawer, and sheet publish in the `motion.exit` callback, and that callback calls `layers.pop` before the publish (`hideOverlay` in `modal-runtime.ts`, `drawer-runtime.ts`, and `sheet-runtime.ts`). Popover does the same in its hide (`popover-runtime.ts`). `runMotion` in `libraries/juice/src/js/src/shared/motion.ts` finishes immediately when `prefers-reduced-motion: reduce` matches or the computed duration is `0`. Otherwise the callback runs when the exit animation ends.

With motion on, the closer publishes in that callback after `pop` has started the exits above it. A cascaded modal, drawer, sheet, or popover publishes when its own exit ends. Those exit rules use `--juice-motion-duration-fast`. The default is `0.2s`, so those `juice:change` events follow the closer by about 200ms.

Under reduced motion, those exits finish inside `pop`. The cascaded layers publish from the top down, and the closer publishes after `pop` returns.

Menu and combobox do not wait on an exit animation. `hideMenu` publishes, then pops (`menu-runtime.ts`). `hideCombobox` pops, then publishes, inside the dismiss call (`combobox-runtime.ts`). A cascaded menu or combobox publishes during the closer's `pop`, before the closer publishes. A menu that is the closer publishes before the layers above it.

Closing a dialog that has an open combobox list and a popover above it, with the combobox opened last: under reduced motion the order is the combobox, then the popover, then the dialog. With motion on, the combobox publishes during the dialog's `pop`, the dialog publishes next, and the popover publishes when its exit ends, about 200ms later at the default fast duration.

Opening a modal that replaces another open modal cascades the layers above the old modal, closes the old modal, then opens the new one. Opening a drawer that replaces another open drawer does the same for layers above the old drawer.

`'cascade'` does not return focus to a popover, menu, or dialog opener. Combobox cascade closes the list and leaves focus where it is. Escape and an explicit close still return popover and menu focus to the opener. Activating a menu item does too. A dialog closed by Escape, an explicit close, or a backdrop press still returns focus to its opener. A dialog closed by `'cascade'` does not. Replacing a dialog does not return focus for the dialog that was replaced.

### Focus trap and Tab

A modal traps Tab only while that overlay is the top layer. A drawer does the same. A modal sheet traps Tab only while it is the top layer.

`sheet-overlay="none"` does not trap focus, does not move focus in, and does not restore it. While that non-modal sheet is the top layer, the modal underneath suspends its trap. The trap resumes when the sheet closes.

A popover wraps Tab only while that popover is the top layer. Menu Tab closes the menu without activating an item, and only while that menu is the top layer. Focus returns to the opener so Tab can continue. Combobox Tab closes the list without committing the active option, and only while that list is the top layer.

### Outside pointer

A dialog closes from a backdrop press on its overlay element, and only when that dialog is the top layer. `modal-overlay="static"`, `drawer-overlay="static"`, `sheet-overlay="static"`, and `sheet-overlay="none"` keep the backdrop from closing. A press on an opener, or on the rest of the page, does not dismiss a dialog. A press on a lower backdrop closes only the top dialog.

An outside pointer closes only the top popover, menu, or combobox list. The click that follows that pointer does not close the layer underneath.

### Tooltip and toast

An open tooltip takes Escape and hides only itself. The dialog, popover, menu, or list underneath stays open. The next Escape belongs to the top stack layer. Toast does not take that key from the tooltip: the tip hides, and visible toasts stay.

A toast dismisses the most recently shown visible toast only when the stack is empty and no tooltip is open. A visible toast never takes Escape from a modal, drawer, sheet, popover, menu, combobox list, or tooltip.

### Scroll lock

Modal and drawer do not lock page scroll. A modal sheet uses a ref-counted lock on the inline `document.body.style.overflow`: the first modal sheet saves that value and sets `hidden`, and the last modal sheet to close restores it. Nested and sibling modal sheets stay locked until all of them close. `sheet-overlay="none"` does not lock.

### Other Escape listeners

While a stack layer is open, that layer takes the key before toast, disclosure, accordion, and navigation see it.

| Surface | Escape |
| --- | --- |
| Banner, switch, slider, checkbox, radio, breadcrumb, progress, spinner, select, input, textarea, field, icon button, avatar, table, pagination, pressable, touchable row, keyboard avoider | The control keeps dismiss, toggle, sort, or value. Escape is not handled |
| Accordion | Collapses the focused open item, or the last opened item, in that accordion. There is no page-wide accordion Escape |
| Disclosure | Collapses the focused open disclosure, the one whose panel contains the target, or the last opened one, and returns focus to that trigger. It leaves the key alone when the event is already handled, or when an open `[modal-overlay]`, `[drawer-overlay]`, `[sheet-overlay]` (including `sheet-overlay="none"`), or `[popover-root]` exists |
| Tabs, wizard | Tabs ignores Escape. Wizard is not a dialog |
| Navigation | On a mobile viewport, Escape closes open sidebars. Desktop navigation stays open |

Banner never takes Escape.

An open `[sheet-overlay]`, including `sheet-overlay="none"`, still counts as an open dialog for toast and disclosure. Popover, menu, combobox, and tooltip follow open order.

## Z-index bands

Core chrome sets these stacking values. They are structural bands, not a theme contract. There is no `--juice-z-*` token. Paint order and Escape order differ. Toast paints above tooltip. An open tooltip still takes Escape before that toast and before the top stack layer. See [Nesting and Escape](#nesting-and-escape).

| Band | Surfaces | `z-index` | Notes |
| --- | --- | --- | --- |
| Overlay | `[modal-overlay]`, `[drawer-overlay]`, `[sheet-overlay]` | `1000` | Dialog scrims. The sheet panel does not set `z-index` |
| Anchored | `[popover-root]`, `[combobox-list]`, `[menu]` | `1050` | Floating panel, listbox, and menu |
| Tip | `[tooltip-root]` | `1060` | Slightly above anchored chrome |
| Snackbar | `[toast-region]` | `1100` | Highest overlay chrome |
| Wizard chrome | `[wizard-header]` | `50` | Sticky in-page header |
| Nav chrome | `nav[type="sidebar"]` | `30` | Sidebar and mobile panel |
| Banner, switch, slider, checkbox, radio, breadcrumb, progress, spinner, select, input, textarea, field, icon button, pagination, pressable, touchable row, keyboard avoider | those hooks | none | Inline. Slider thumb is `z-index: 1` inside the track |
| Avatar | `[avatar]` | none | Photo is `1` and the status dot is `2`, inside the avatar. A group stacks the first eight faces from 8 down to 1 |
| Table | `[table]` | none | Sticky `thead` cells use `z-index: 1` inside the table |
| Skeleton, list, badge, safe area | those hooks | none | CSS-only. Badge layout shipped in npm 0.9.2. Badge `--juice-badge-*` roles, skeleton, list, and safe area shipped in 0.9.3 |

Tabs, accordion, and disclosure do not set a stacking band.

## juice:change

Interactive runtimes dispatch a bubbling, composed `juice:change` `CustomEvent` from the widget host when observable state changes. Clicks, keys, and programmatic writes all count. Each controller has its own snapshot, so the auto-started controller and one custom-root controller both covering the host dispatch two events for one change. The click or key is still claimed once. See [Automatic behavior](#automatic-behavior).

A write that leaves that controller's previous snapshot unchanged does not dispatch. The first observation of a host is recorded and does not dispatch, so init can normalize ARIA without looking like a change.

```ts
type JuiceChangeDetail<TState> = {
  runtime: string;
  state: TState;
};
```

`JUICE_CHANGE_EVENT` is the string `'juice:change'`. It shipped in 0.9.3. It is not in the published 0.9.2 types.

Listen on the host or any ancestor. `detail.state` is a copy. `getState(target)` returns that same shape, or `null` when the host is missing.

Select, input, and textarea publish value changes through the native `input` and `change` events. They do not dispatch `juice:change`. `getState()` still returns `{ value: string }`.

```ts
import { startSwitchRuntime } from "@citrusworx/juiceui";

const host = document.querySelector<HTMLElement>("[switch]")!;

host.addEventListener("juice:change", (event) => {
  const { runtime, state } = (event as CustomEvent).detail;
  // runtime === "switch", state === { checked: boolean }
});

startSwitchRuntime()?.getState(host); // { checked: boolean } | null
```

The table is the whole contract. Pressable is the twenty-ninth runtime and shipped in 0.9.4. Touchable row is the thirtieth and shipped in 0.9.4. Keyboard avoider is the thirty-first and shipped in 0.9.5. Sheet is the thirty-second and shipped in 0.9.6. `@citrusworx/juiceui@0.9.6` publishes `startSheetRuntime`. npm `@citrusworx/sigjs` **1.1.2** `bind()` names the thirty-two through sheet. **1.1.1** names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** stops at `table`. `sheet` is a `JuiceRuntimeName` on **1.1.2**. It binds on `@citrusworx/juiceui` **0.9.6** or newer. On **0.9.5** it throws. `juice:change` comes from `[sheet-overlay]`.

The last column is how `bind` treats `state.set`. Read-only means the signal can update from the host, and `set` does not call a controller. A read-only runtime still seeds a signal.

| Runtime | Host | `detail.state` / `getState()` | Readers | Sig `bind` |
| --- | --- | --- | --- | --- |
| `switch` | `[switch]` | `{ checked: boolean }` | `isChecked`, `getState` | write-back `setChecked` |
| `checkbox` | `[checkbox]` | `{ checked: boolean }` | `isChecked`, `getState` | write-back `setChecked` |
| `disclosure` | `[disclosure]` | `{ expanded: boolean }` | `isExpanded`, `getState` | write-back `expand` / `collapse` |
| `accordion` | `[accordion]` | `{ expanded: boolean[] }` | `isExpanded`, `getState` | read-only |
| `modal` | `[modal-overlay]` | `{ open: boolean }` | `isOpen`, `getState` | write-back `open` / `close` |
| `drawer` | `[drawer-overlay]` | `{ open: boolean }` | `isOpen`, `getState` | read-only |
| `popover` | `[popover-root]` | `{ open: boolean }` | `isOpen`, `getState` | read-only |
| `menu` | `[menu-root]` | `{ open: boolean }` | `isOpen`, `getState` | read-only |
| `combobox` | `[combobox]` | `{ open: boolean, value: string }` | `isOpen`, `getState` | read-only |
| `slider` | `[slider]` | `{ value: number }` | `getValue`, `getState` | read-only |
| `progress` | `[progress]` | `{ value: number, indeterminate: boolean }` | `getValue`, `isIndeterminate`, `getState` | read-only |
| `radio` | `[radiogroup]` | `{ value: string \| null, index: number }` | `getChecked`, `getState` | read-only |
| `tabs` | `[tabs]` | `{ selected: number }` | `selected`, `getState` | read-only |
| `pagination` | `[pagination]` | `{ current: number }` | `getCurrent`, `getState` | read-only |
| `breadcrumb` | `[breadcrumb]` | `{ current: number }` | `getCurrent`, `getState` | read-only |
| `wizard` | `[wizard-shell]` | `{ current: number }` | `current`, `getState` | read-only |
| `toast` | `[toast]` | `{ shown: boolean }` | `isShown`, `getState` | read-only |
| `banner` | `[banner]` | `{ shown: boolean }` | `isShown`, `getState` | read-only |
| `tooltip` | `[tooltip-root]` | `{ shown: boolean }` | `isShown`, `getState` | read-only |
| `spinner` | `[spinner]` | `{ shown: boolean }` | `isShown`, `getState` | read-only |
| `nav` | `nav[type="sidebar"]` | `{ open: boolean }` | `isOpen`, `getState` | read-only |
| `field` | `[field]` | `{ invalid: boolean }` | `isInvalid`, `getState` | read-only |
| `select` | `select[select]` | `{ value: string }` | `getState` (native `input` / `change`) | read-only |
| `input` | `input[input]` | `{ value: string }` | `getState` (native `input` / `change`) | read-only |
| `textarea` | `textarea[textarea]` | `{ value: string }` | `getState` (native `input` / `change`) | read-only |
| `icon-button` | `[icon-button]` | `{ pressed: boolean, disabled: boolean, named: boolean }` | `getState` | write-back `toggle` when `[toggle]` and `pressed` changes |
| `avatar` | `[avatar]` | `{ loaded: boolean, fallback: boolean, hasImage: boolean }` | `getState` | read-only |
| `table` | `[table]` | `{ column: number \| null, direction: "ascending" \| "descending" \| "none" }` | `getState` | read-only |
| `pressable` | `[pressable]` | `{ pressed: boolean, longPressed: boolean }` | `getState` | read-only. Opt-in `juice:longpress` is a separate event; `bind` follows `juice:change` |
| `touchable-row` | `[touchable-row]` | `{ selected: boolean, disabled: boolean }` | `getState` | read-only |
| `keyboard-avoider` | `[keyboard-avoider]` | `{ open: boolean, inset: number }` | `getState` | read-only. `juice:change` fires when `open` flips or `inset` jumps by the threshold. Smaller steps update the custom property and `getState` without moving the signal |
| `sheet` | `[sheet-overlay]` | `{ open: boolean, detent: "peek" \| "half" \| "full", dragging: boolean, modal: boolean }` | `isOpen`, `getState` | read-only. `juice:change` bubbles from `[sheet-overlay]`. The inner `[sheet]` does not dispatch it. The first observation is silent. npm sigjs **1.1.2** names it. Binds on juiceui 0.9.6+. On 0.9.5 `bind` throws. **1.1.1** does not name sheet |

### State notes

| Runtime | Reading `state` |
| --- | --- |
| Accordion | `expanded` follows trigger order. |
| Disclosure | `expanded` is the first trigger. |
| Tabs, pagination, breadcrumb | Index is 0-based, or `-1` when nothing is current. Tabs `selected()` still returns the trigger element. |
| Radio | `value` is the checked option's `value` attribute. `index` is its position, or `-1`. `getChecked()` still returns the element. |
| Menu | `open` is whether `[menu]` is shown. |
| Nav | `open` means the sidebar lacks `hidden`. |
| Field | `invalid` is `[invalid]` on the wrapper. |
| Toast | `shown` is the `[toast]` host, not the region. |
| Icon button | `pressed` is `aria-pressed="true"` or `[pressed]`. `disabled` is `[disabled]`, `aria-disabled="true"`, or a native disabled control. `named` is a non-empty `aria-label`, an `aria-labelledby` that resolves to visible text, or visible text. `title` is not a name. A refused write snaps the signal back. |
| Avatar | `loaded` is true when at least one image has loaded. `fallback` is true when the avatar has an image, none have loaded, and none are still loading. `hasImage` is true when there is at least one `<img>`. Initials with no image are all false. |
| Table | `column` is `null` when `direction` is `"none"`. Otherwise it is the active header's `cellIndex`. There is no API to set sort. |
| Pressable | `pressed` is the transient gesture, not a latched `[pressed]`. `longPressed` is true only after `juice:longpress` for that gesture. |
| Touchable row | `selected` is `[selected]`, `aria-selected="true"`, or `aria-current` other than `"false"`. It is not the `select` word. `disabled` is `[disabled]`, `aria-disabled="true"`, or a native disabled control. |
| Keyboard avoider | `open` is inset above `threshold` (default 80) while an editable control is focused. `inset` is the measured overlap in pixels. |
| Sheet | `open` is the overlay without `hidden`. `detent` is `peek`, `half`, or `full`. `dragging` is `[dragging]` on `[sheet]`. `modal` is false only for `sheet-overlay="none"`. `getState()` is `null` when there is no `[sheet]`. |

## Sig adapter

`bind` lives in Sig. Juice runtimes do not import Sig, and Juice still runs when Sig is absent.

```ts
import { bind } from "@citrusworx/sigjs/juice";

const notes = bind(switchHost, "switch");
notes.state.get(); // { checked: boolean }, a Sig signal
notes.state.set({ checked: true }); // write-back
notes.dispose();
```

`bind(host, runtime?)` returns `{ state, dispose }`.

- `state` is seeded from `getState()` and follows `juice:change`.
- Select, input, and textarea follow native `input` and `change`.
- Write-back is switch, checkbox, disclosure, modal, and icon-button.
- Icon-button calls `toggle` only when the host has `[toggle]` and `pressed` changes. The signal is then republished from the host.
- A disabled host, or a host without `[toggle]`, refuses that write. The signal matches the host.
- Avatar, table, pressable, touchable-row, keyboard-avoider, and sheet are read-only. Table has no API to set sort. Pressable, touchable-row, and keyboard-avoider expose `getState` only. Sheet's controller can open and close; `bind` does not call them.
- The other read-only names are accordion, drawer, popover, menu, combobox, slider, progress, radio, tabs, pagination, breadcrumb, wizard, toast, banner, tooltip, spinner, nav, field, select, input, and textarea.

`JuiceRuntimeName` is thirty-two names, through `sheet`, on npm `@citrusworx/sigjs` **1.1.2**. **1.1.1** is thirty-one names, through `keyboard-avoider`, and does not name `sheet`. `@citrusworx/sigjs@1.0.0` and `@citrusworx/sigjs@0.7.2` are twenty-eight names, through `table`.

Published `@citrusworx/sigjs@0.7.0` and `@citrusworx/sigjs@0.7.1` stop at twenty-five names, through `textarea`.

Importing the adapter against `@citrusworx/juiceui@0.9.1` throws before `bind`, because the named import `startDisclosureRuntime` is missing. On **0.9.2** the module loads, and binding icon-button, avatar, or table throws. Those three exports shipped in 0.9.3. Pressable and touchable-row shipped in 0.9.4. Keyboard-avoider shipped in 0.9.5. Sheet shipped in 0.9.6. On a build that loads, binding one of those seven when its start function is missing throws the same way. On **0.9.5** sheet throws. On **0.9.6** all thirty-two bind. On **1.0.0** all thirty-two bind the same way. Start functions, state shapes, and `juice:change` detail are unchanged from **0.9.6**. The other runtimes still bind.

`dispose` drops the listeners, including when the binding was created during Sig render and the view unmounts.

`@citrusworx/juiceui` is an optional peer of Sig (`>=0.9.1 <3` in the workspace package and in published `@citrusworx/sigjs@2.0.0`; **1.1.2** declared `>=0.9.1 <1`). The main Sig entry does not import it. The subpath shipped in `@citrusworx/sigjs@0.4.0` and is not part of `@citrusworx/juiceui`.

`juice:change` and `getState()` shipped in 0.9.3. Icon button, avatar, and table ship that contract from 0.9.3. Pressable and touchable row ship it from 0.9.4. Keyboard avoider ships it from 0.9.5. Sheet dispatches it from `[sheet-overlay]`. It shipped in 0.9.6.

How to call `bind`, including disposal, is [Runtime binding](../sigjs/sig-juice-integration.md#runtime-binding).
