# 06 — Cascade and specificity

"An attribute isn't working" is almost never a broken attribute. It is a cascade
question, and it has a deterministic answer.

---

## 1. The four things that decide a computed value

In order:

1. **Importance** — `!important` declarations beat normal ones, always.
2. **Specificity** — higher wins among declarations of equal importance.
3. **Source order** — later wins among declarations of equal specificity.
4. **Inheritance / initial value** — what is left when nothing matches.

Juice's layout rules are almost all single-attribute selectors with specificity
`0-1-0`. Element rules are `0-0-1`. Compound presets like `nav[type=bar]` are `0-1-1`.

| Selector shape | Specificity | Example |
| --- | --- | --- |
| element | `0-0-1` | `nav` |
| attribute | `0-1-0` | `[row]`, `[gap="0.5"]`, `[padding=cozy]` |
| element + attribute | `0-1-1` | `nav[type=bar]` |
| two attributes | `0-2-0` | `[field][stack]` |
| element + two attributes | `0-2-1` | `form [field][stack]` (as a descendant chain) |
| inside `:where()` | **`0-0-0`** | `:where([stack])` |

---

## 2. The three cascade patterns you will actually meet

### 2.1 An attribute beats an element rule

```css
nav{justify-content:space-between}      /* 0-0-1 */
[space=end]{justify-content:flex-end}   /* 0-1-0  → wins */
```

This is why `space="end"` fixes a spread nav in one attribute.

### 2.2 A longhand attribute beats a shorthand, when it comes later at equal specificity

```css
[container]{padding:1rem}               /* shorthand */
[paddingY="0.5rem"]{                    /* longhands, later in the file, same 0-1-0 */
  padding-top:calc(0.5rem*var(--juice-spacing-scale,1));
  padding-bottom:calc(0.5rem*var(--juice-spacing-scale,1));
}
```

The vertical padding becomes `0.5rem` while the horizontal padding stays `1rem`. This
is the exact mechanism that kept the approved header bar short. It works because the
two rules have **equal** specificity and the longhand rule comes **later**.

If a longhand rule appeared earlier, the shorthand would win for all four sides.

### 2.3 A component preset beats a plain attribute

```css
nav[type=bar]{height:10vh}              /* 0-1-1 */
[height="4rem"]{height:4rem}            /* 0-1-0  → loses */
```

`height` on a `nav[type=bar]` has no effect. This is the J11 observation, verified.
The same holds for `type=brand` (10vh), `type=strip`/`breadcrumb`/`pagination` (5vh),
and `type=subnav`/`compact`/`links`/`actions` (8vh).

**Design consequence:** a preset that fixes a dimension is a component contract, not a
default. Do not pick it expecting to resize it.

---

## 3. `:where()` and `!important`

Two declarations in the whole stylesheet combine them:

```css
:where([stack]){ display:flex; flex-direction:column !important }
:where([shadow][depth=xl]){ box-shadow:8px 8px 16px var(--shadow-color) !important }
```

`:where()` contributes **zero** specificity, but `!important` outranks every normal
declaration regardless of specificity. The consequence for diagnosis is:

| Declaration | Outcome | Why it matters here |
| --- | --- | --- |
| `.my-class{flex-direction:row}` | loses | an ordinary rule cannot reach it |
| `[row]{flex-direction:row}` later in the file | loses | source order does not help either |
| a `!important` rule of equal or higher specificity | would win | possible in principle, and **not an approved pattern** |

**Do not fight it.** `[stack]` expresses a structural contract: this element composes
vertically. That is what selecting the primitive *means*. If a region must compose
horizontally, select `row`; that is a different decision, not a correction to this one.
If the order must reverse, `[stack][reverse]` is a supported vertical variant. Writing
`flex-direction` with `!important` to turn a stack into a row produces markup that
claims one primitive and behaves as another, and it defeats the readable declarative
intent the attribute exists to express.

This is the general rule, not a special case about `[stack]`: **select the primitive
whose contract matches the intent. Do not override a structural contract to manufacture
a different primitive.** See `02-primitive-selection.md` for the three categories of
primitive behaviour.

There are 82 `:where()` rules in the stylesheet. Most are defensive resets (list,
skeleton, table, sheet). Only the two above add `!important`.

**Verification note:** the WE-B003 record describes this primitive as
`[stack]{display:flex;flex-direction:column}`. The actual declaration is the
`:where()` + `!important` form above. The difference changes what you can override.

---

## 4. The diagnosis procedure

When something is not applying, work through this in order and stop at the first hit.

1. **Does the value exist?** Search the stylesheet for the exact selector. Most "not
   working" cases end here. `gap="0"`, `padding="12px 24px"`, `fontSize="2rem"`,
   `[align=center]` on a non-`p` — all inert.
2. **Is the property already set by something more specific?** Check compound presets
   (`nav[type=…]`, `form [field]`, `button[scale=…]`).
3. **Is the property set by a bare element rule?** `nav` sets five properties;
   `button` sets eight; `h1`, `h2`, `p` set font size.
4. **Is it `!important` somewhere?** `[stack]` direction and `[shadow][depth=xl]`.
5. **Is the property even meaningful here?** `gap` needs a flex/grid parent.
   `justify-content` needs a flex/grid parent. `align` needs a `p` or
   `[section-header]`.
6. **Is an inline style or application rule present?** Inline styles beat everything
   except `!important`; application rules are usually `0-1-1` or higher because they
   are scoped by theme attribute.

### The question that finds the answer

> Which property is unclaimed?

In the HR2 nav defect, `row` and `gap` were applying correctly. The property that
*was* taking effect — `justify-content` — had no competing declaration. Asking "which
attribute am I missing" was unproductive; asking "which property is unclaimed" found
it in one step.

---

## 5. Specificity you should avoid creating

| Pattern | Why it hurts |
| --- | --- |
| `[theme] .page .card .title` | `0-3-1`; almost nothing can override it later |
| `#id` selectors | `1-0-0`; unfixable without `!important` |
| `!important` in app CSS | starts an arms race with the theme |
| over-scoping `[theme]` onto leaf elements | makes a global reset impossible |
| inline `style="…"` | bypasses the whole attribute system |

Keep application rules at `0-1-1` or `0-2-1` and scoped by theme, and they remain
overridable — which is what a layered system needs.

---

## 6. Source order is a real mechanism, not trivia

The stylesheet is generated, so order is stable but not intuitive:

- `[container]` appears early; `[paddingY=…]` appears later. Longhand wins vertically.
- `[row]` and its ≤768 px collapse are separate rules; the media rule is later.
- `[span="N"]` is declared twice: `grid-column:span N` then `grid-row:span N`. The row
  declaration is later, so it wins. J13 is exactly this.
- `[space=between]` appears twice identically; harmless duplication.

When you need to know whether a longhand beats a shorthand, the answer is "equal
specificity → later wins", and the only way to know which is later is to look.

---

## 7. Diagnostic table

| Symptom | Likely cause | Check |
| --- | --- | --- |
| attribute has zero effect | value not in the stylesheet | search the exact selector |
| attribute has no effect on one element type | rule is element-scoped (`align`) | look for the element prefix |
| height/width ignored | compound preset with fixed dimension | `nav[type=…]` |
| `flex-direction` won't change | `[stack]` is `!important` | use `row` instead |
| padding partially applies | longhand/shorthand interaction | compare specificity and order |
| app CSS is not winning | app rule specificity too low | raise scope one level, not `!important` |
| different result in a component | descendant chain adds specificity | `form [field][stack]` etc. |

---

## 8. Checklist

- [ ] Every "not working" case was traced to existence, specificity, order, or importance.
- [ ] The bare element rule for each used element was checked.
- [ ] No `!important` was added to beat the library.
- [ ] App CSS specificity stays at `0-1-1`–`0-2-1`.
- [ ] No `#id` or deep descendant chains were introduced.
- [ ] Any longhand-over-shorthand dependency is documented, because it is fragile.
