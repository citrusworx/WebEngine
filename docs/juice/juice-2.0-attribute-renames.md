# Juice 2.0: runtime state attributes lose `data-`

Juice no longer uses `data-*` attributes anywhere. Runtime state is carried by
named Juice attributes. This is a breaking change for 2.0.

| 1.x | 2.0 |
|---|---|
| `[data-motion-state]` | `[motion-state]` |
| `[data-nav-toggle-icon]` | `[nav-toggle-icon]` |
| `[data-value]` | `[option-value]` |
| `[data-step]` | `[step-value]` |
| `[data-sort-value]` | `[sort-value]` |

`[data-table]` was never a Juice attribute; it appears only in prose as an
app-level dashboard hook and was removed from the docs.

## Notes

- `step` is unchanged: `step="pending|active|completed"` is the wizard tracker
  state. `step-value` is the pairing token (`step-value="welcome"`).
- `option-value` replaces `data-value` on `[combobox-option]`. It avoids the
  native `<li value>` ordinal attribute.
- `motion-state` is written by `runMotion`: `entering`, `entered`, `exiting`,
  `exited`.
- `nav-toggle-icon` is written by the navigation runtime on an empty mobile
  toggle.
- `sort-value` is read from table body cells.

## Migrating markup

```html
<!-- 1.x -->
<li step="active" data-step="welcome">Welcome</li>
<li combobox-option data-value="us">United States</li>
<td data-sort-value="42">42 kg</td>
<div drawer-overlay data-motion-state="entering">…</div>

<!-- 2.0 -->
<li step="active" step-value="welcome">Welcome</li>
<li combobox-option option-value="us">United States</li>
<td sort-value="42">42 kg</td>
<div drawer-overlay motion-state="entering">…</div>
```

## Migrating selectors and observers

```css
/* 1.x */
[drawer-overlay][data-motion-state="entering"] { … }

/* 2.0 */
[drawer-overlay][motion-state="entering"] { … }
```

`MutationObserver` `attributeFilter` arrays that watched `data-sort-value` or
`data-step` must watch `sort-value` and `step-value`.

## Guarantee

`libraries/juice/src/juice.no-data-attributes.test.ts` fails if a `data-*`
attribute appears anywhere in `src`, `dist/index.css`, `dist/index.js`,
`dist/fonts.css`, `dist/utilities/pairs.css`, or a shipped theme.
