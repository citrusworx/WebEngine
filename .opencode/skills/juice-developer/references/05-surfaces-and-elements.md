# 05 — Surfaces and native element defaults

Two ideas that are easy to conflate and expensive to get wrong: a surface is not
padding, and an element carries styling you did not write.

---

## 1. Surface is not padding

A surface is how an area is *distinguished*: background, border, radius, shadow,
blur, elevation. Padding is how much room its content has *inside* it.

They are independent. An element can have a surface and no padding — which is exactly
the bug WE-B003 shipped: a form with a visible border and content pressed against it.

| Attribute | Concern |
| --- | --- |
| `bgColor`, `surfaceTone`, `gradient`, `texture` | what the surface looks like |
| `borderColor`, `borderStrength` | the edge |
| `rounded`, `shadow`, `shadowTone`, `depth` | corner and elevation |
| `blur`, `overlay`, `variant` | compositing |
| `padding`, `paddingX`, `paddingY` | internal room |

### The rule

> Any element that is visually separable from its surroundings must have its internal
> padding decided explicitly.

"Decided explicitly" includes deciding that a component primitive already did it:
`[panel]` (2rem), `[card]` (1rem), `[container]` (1rem → 2rem → 3rem), `[cta]` and
`[hero]` (5–6rem vertical).

### Why primitives are the safer route

`panel` couples a surface with padding: `padding:2rem` is inside the same declaration
as the flex column. A hand-built `div` with `bgColor` and `borderColor` has no such
coupling, so the padding is a separate decision that must be remembered.

**Prefer `panel` for content blocks.** Use a hand-built surface when the block needs a
padding or radius that `panel` cannot express.

---

## 2. Native element rules — what exists

Only five element selectors carry their own declarations in the shipped stylesheet:

| Element | Declaration |
| --- | --- |
| `h1` | `font-size:clamp(1.8rem,2.5vw,3rem)` |
| `h2` | `font-size:clamp(1.5rem,2vw,2.5rem)` |
| `p` | `font-size:clamp(1rem,1.5vw,1.25rem)` |
| `button` | `display:inline-flex;align-items:center;justify-content:center;gap:.5rem;padding:.625rem 1.25rem;font:inherit;line-height:1.2;cursor:pointer;box-sizing:border-box` |
| `nav` | `display:flex;align-items:center;justify-content:space-between;position:relative;gap:2rem;padding:1rem 1.5rem;width:100%;box-sizing:border-box` |

`nav` also has a narrow-viewport rule: `padding:.75rem 1rem;gap:1rem` at ≤960 px.

That is the complete list. `section`, `article`, `form`, `fieldset`, `table`, `ul`,
`ol`, `dl`, `main`, `header`, `footer` carry **no** core element declarations. Any
appearance they have comes from the theme, from attributes, or from application CSS.

---

## 3. The `nav` rule, in detail

This single rule caused the second WE-B003 defect and is the most instructive
declaration in the library.

```css
nav{display:flex;align-items:center;justify-content:space-between;position:relative;
    gap:2rem;padding:1rem 1.5rem;width:100%;box-sizing:border-box}
```

| Declared | What it means for you |
| --- | --- |
| `width:100%` | every `<nav>` is a full-width flex item, regardless of content |
| `justify-content:space-between` | unless an attribute overrides it, a nav's children are pushed to the ends |
| `padding:1rem 1.5rem` | every nav is already padded; you cannot remove it (no spacing zero) |
| `gap:2rem` | a large default gap between nav children |
| `display:flex;align-items:center` | a nav is a horizontal flex container even with no attributes |

### What overrides what

| Property | Competing attribute | Winner |
| --- | --- | --- |
| `display` | `row`/`stack` (0-1-0) | attribute — same value anyway |
| `flex-direction` | `row` | attribute |
| `gap` | `gap="0.5"` | attribute |
| `justify-content` | `space="end"` | attribute (0-1-0 vs 0-0-1) |
| `justify-content` | *nothing* | **element rule wins** — this is the bug |
| `padding` | any `padding*` attribute | attribute, but it *replaces*, and there is no zero |
| `width` | nothing on a nav | `100%` stands |

### The failure it produced

`<nav row gap="0.5">` inside a `row space="between"` header. `row` and `gap` won.
Nothing set `justify-content`, so `space-between` survived: three links spread to the
left edge, the centre, and the right edge.

The fix was one attribute — `space="end"` — because that is the property that had no
competing declaration. **The diagnosis was "which property is unclaimed?"**, not
"which attribute is missing".

---

## 4. The `button` rule, in detail

```css
button{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;
       padding:.625rem 1.25rem;font:inherit;line-height:1.2;cursor:pointer;
       box-sizing:border-box}
```

- A `button` is already padded and already centred. Adding `padding` replaces it.
- `font:inherit` means a button never inherits a heading's size by accident — but it
  also means a button inside a `fontSize` wrapper inherits that size.
- There is no `[button]` attribute and no rule for the `button` element's colours;
  those come from the theme's button roles.
- `button[scale=sm|lg]` and `button[full]` exist as modifiers.

**Never restyle an `<a>` to be a button.** Both can be padded and rounded so their
presentation matches — the approved pattern is a link with `padding` plus a shared
`[theme] a[padding]` radius rule — but the element must stay `a` for navigation and
`button` for action.

---

## 5. Where a theme ends and application CSS starts

Juice's own position is that themes own identity. In practice a consumer application
needs a small owned layer. Keep it small, scoped, and justified.

| Legitimate app CSS | Illegitimate |
| --- | --- |
| chip styling for `nav a` (padding, radius, hover, `aria-current`) | re-implementing `row`/`stack` |
| table overflow and width (Juice styles table descendants, not the table) | width rules duplicating what `[table]` already does |
| a single-edge header/footer rule replacing a shadowed panel | deleting the element rule's padding because it was inconvenient |
| skip link | using `!important` to beat `:where([stack])` |
| focus-ring adjustments the theme does not cover | introducing utility classes |

Rules for the owned layer:

1. Scope every selector with the theme attribute (`[theme] …`) so it cannot leak into
   another theme.
2. One line of comment per rule saying why Juice cannot do it.
3. Never target a Juice primitive to change its meaning — only to add identity.
4. Never write a rule whose only purpose is to undo a semantic element's styling.
   Fix the theme instead. Approved decision: "correct the theme rather than replacing
   meaningful semantic elements to dodge unwanted styling."

---

## 6. Surfaces and hierarchy

Elevation is a hierarchy signal, and like type size it should have few levels.

| Level | Typical | Signal |
| --- | --- | --- |
| page | theme background | the ground |
| region | border or single edge rule | separation without weight |
| content block | `panel` surface | "this is a unit" |
| transient overlay | shadow + blur via `[modal]`, `[popover]`, `[sheet]` | "this is above" |

Two adjacent surfaces at the same level flatten the hierarchy. Three shadowed regions
in one viewport usually means one of them should be a single edge rule.

**Verified constraint:** `[shadow][depth=xl]` is declared inside `:where()` with
`!important` — the same pattern as `[stack]`. Do not try to override it.

---

## 7. Diagnostic table

| Symptom | Cause | Remedy |
| --- | --- | --- |
| nav stretches full width | bare `nav{}` `width:100%` | expected; constrain the parent or accept it |
| nav children spread to edges | bare `nav{}` `justify-content:space-between` | `space="end"` (or another `space` value) |
| nav is taller than its content | bare `nav{}` `padding:1rem 1.5rem` | absorb it, or override with documented CSS |
| button is oddly sized | `button` element padding replaced or inherited font changed | check `padding` and the `fontSize` context |
| form content touches border | no padding was set on the form | `padding="cozy"` |
| two panels look like one | same surface level, no gap | add gap, or demote one to an edge rule |
| an `h1` ignores your size | `fontSize` value not in `sm|md|lg|xl|xxl` | use a legal token |

---

## 8. Checklist

- [ ] Every surfaced element has explicit internal padding, or uses a primitive that does.
- [ ] The bare `nav` and `button` rules were checked before adding overrides.
- [ ] App CSS is scoped by theme, commented, and minimal.
- [ ] No semantic element was replaced to escape styling.
- [ ] No `!important` was used to fight a `:where()` declaration.
- [ ] Surfaces have at most three levels in one viewport.
