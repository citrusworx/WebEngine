# 02 — Primitive selection

A primitive is a layout behaviour with a name. Choose it by the behaviour you need,
then read what it actually declares. Every declaration below is quoted from
`@citrusworx/juiceui` 2.0.0 `dist/index.css`.

---

## 1. The verified primitives

| Selector | Declaration | What it is |
| --- | --- | --- |
| `[row]` | `display:flex;flex-direction:row` | horizontal composition of children |
| `[row]` @ ≤768 px | `flex-direction:column;flex-wrap:wrap` | rows stack on narrow viewports |
| `[row][wrap]` | `flex-wrap:wrap` | allows wrapping instead of shrinking |
| `[stack]` | `display:flex;flex-direction:column !important` (inside `:where()`) | vertical composition |
| `[stack][reverse]` | `flex-direction:column-reverse` | vertical, last-first |
| `[grid]` | `display:grid` | grid container with no template — useless alone |
| `[grid="NxM"]` | `grid-template-columns:repeat(N,1fr);grid-template-rows:repeat(M,1fr)` | N columns by M rows |
| `[container]` | `max-width:1280px;width:100%;margin:0 auto;padding:1rem;gap:1rem` | capped, centred page column |
| `[panel]` | `display:flex;flex-direction:column;gap:1rem;padding:2rem;border-radius:1rem` | a content block that is already padded |
| `[card]` | `display:flex;flex-direction:column;gap:1rem;width:min(100%,30vw);margin:0 auto;padding:1rem` | a narrow, centred block |
| `[stats]` | `display:flex;flex-wrap:wrap;gap:3rem;justify-content:center;align-items:stretch` | centred band of figures |
| `[cta]` | `flex-direction:column;align-items:center;text-align:center;gap:1.5rem;padding:5rem 1.5rem` | page-section call-to-action band |
| `[hero]` | `flex-direction:column;align-items:center;text-align:center;gap:2rem;padding:6rem 1.5rem 5rem` | page-opening band |
| `[bleed]` | `width:100vw;margin-left:calc(50% - 50vw)` | escapes a centred container |

`[stats]`, `[cta]`, `[hero]` and `[card]` all apply **their own** padding and
alignment. That is the whole point of them, and the whole danger of them.

### Three kinds of primitive behaviour

A primitive's declarations fall into three categories. They are governed differently,
and confusing them is the root of most primitive misuse.

| Category | What it is | Examples | How it is governed |
| --- | --- | --- | --- |
| **Structural contract** | the defining behaviour of the primitive — the reason it exists | `row` composes horizontally; `stack` composes vertically; `grid` composes in two dimensions | **Chosen, never overridden.** If you need different structure, select a different primitive |
| **Presentation default** | configurable appearance supplied as a starting point | padding, gap, colour, typography, borders, shadows, surface, alignment where supported | **Explicit attributes override these** — this is the intended architectural contract |
| **Responsive contract** | a documented change in composition across viewport widths | `row` becomes a column at 768 px; `grid` steps 3→2→1 | **Preserved.** A documented transition is the contract working, not the primitive contradicting itself |

Applied:

- `[panel]`'s `padding:2rem` is a **presentation default**. `padding="cozy"` on the
  panel is a legitimate override of it.
- `[row]`'s collapse at 768 px is a **responsive contract**. Seeing a column on a phone
  does not mean `row` failed.
- `[stack]`'s `flex-direction:column !important` is a **structural contract**. Reaching
  for `!important` to make it a row is not an override; it is choosing the wrong
  primitive and then disguising it.

The test for which category you are in: *if this declaration changed, would the
primitive still be the same primitive?* Padding changes and `panel` is still a panel.
Direction changes and `stack` is no longer a stack.

---

## 2. The decision procedure

Answer in this order. Stop at the first question you can answer.

1. **Is this the page's outer column?** → `container`. One per page region that needs
   capping. Never nested.
2. **Is this a set of peer values that must align in both axes?** → `grid="NxM"`.
   Continue to step 3 only to choose N and M.
3. **Is this a set of figures meant to be read as one comparative band, centred, with
   no alignment grid?** → `stats`.
4. **Is this a page-opening or single-message band with its own generous vertical
   space?** → `hero` (page opening) or `cta` (section-level call to action). **Not**
   for a header, toolbar, or navigation.
5. **Is this a block that needs its own surface and internal breathing room?** →
   `panel` (fluid within its parent) or `card` (narrow, centred). Prefer `panel` when
   the block should fill its track.
6. **Is this a horizontal sequence?** → `row` (+ `wrap` if it may overflow).
7. **Is this a vertical sequence?** → `stack`.
8. **Nothing fits?** → semantic element with `stack`/`row` and explicit spacing. Do
   not invent a primitive; propose an addition instead (see §7).

---

## 3. Intent-to-primitive map

| Design intent | Primitive | Why |
| --- | --- | --- |
| page content column | `container` | caps measure, centres, supplies responsive padding |
| dashboard KPI row (3 figures) | `grid="3x1"` | equal tracks, one baseline, collapses 3→2→1 |
| two supporting panels side by side | `grid="2x1"` | equal halves on desktop, stacked below 640 px |
| label/value pairs in a block | `grid="2x2"` of `stack` blocks | aligns labels and values without pinning to edges |
| a vertical list of horizontal records | `stack` of `row` | two levels, two purposes |
| toolbar of differently sized controls | `row` | one axis, controls centre, no equal-width assumption |
| navigation link group | `row wrap` on the `<nav>` | horizontal, wraps instead of hiding |
| a single message needing emphasis | `panel` | surface and padding without page-scale vertical space |
| marketing-style call to action | `cta` | centred column with 5rem padding — section scale only |
| one hero statement at page top | `hero` | centred column with 6rem padding |
| a narrow product/tile block | `card` | 30vw cap; three per row at 1280 px is borderline |
| decorative full-bleed strip | `bleed` | escapes the container |

---

## 4. Traps, each verified

### `[cta]` is a section band, not a navigation style

`[cta]{flex-direction:column;align-items:center;text-align:center;gap:1.5rem;
padding:5rem 1.5rem}`. Applied to `<nav>` it produces a centred vertical column about
328 px tall on desktop.

The selector that misleads is the *descendant* rule `nav[cta] a`, which styles links
inside a CTA section. It says nothing about what `[cta]` does to its own element.

**Rule:** read the primitive's own declaration. A descendant selector is evidence
about descendants only.

### `[stats]` centres and does not align

`justify-content:center;gap:3rem;flex-wrap:wrap`. Children are content-width, centred,
and will not share a column edge. Correct for three figures read as a band. Wrong for
a KPI row where the three values should line up with three panels below.

`[stats]` is **not prohibited** — this is the approved decision. It is simply a
different presentation from a grid.

### `[card]` is width-constrained

`width:min(100%,30vw);margin:0 auto`. Three cards in a row at 1280 px is 90vw of card
plus gaps. If you want equal fluid tiles, use `grid` with `panel` children, not cards.

### `[grid]` without a value does nothing visible

`[grid]{display:grid}` with no template produces one implicit column. Always supply a
value.

### There are exactly eight grid values

`2x1`, `2x2`, `3x1`, `3x2`, `3x3`, `4x1`, `4x3`, `4x4`.

No `1x3`, no `5x1`, no `2x3`. `grid="1x3"` is inert and silent. A three-row stack is
`stack`, not `grid="1x3"`.

Rows are fixed, not a wrapping hint: `grid="3x2"` creates two equal rows.

### `[row]` and `[stack]` set direction only

Neither supplies a gap or padding. `[row]` with no `gap` has zero gap. `[row]` with no
`space` uses the flex default (`flex-start`), except inside a `<nav>`, where the bare
element rule supplies `space-between` — see `05-surfaces-and-elements.md`.

### `[panel]` and `[card]` are already padded

`panel` 2rem, `card` 1rem. Adding `padding="2rem"` on top of a panel replaces that
value rather than adding to it — which is usually what you want, but do it knowingly.

### `[stack]` is `!important`

`:where([stack]){display:flex;flex-direction:column !important}`. Zero specificity but
`!important`, so a later `flex-direction` will **not** override it. If you need a
different direction, use `row`, `[stack][reverse]`, or a different element — not a
CSS override. See `06-cascade-and-specificity.md`.

---

## 5. Compositional attributes, not primitives

These modify an existing container rather than establishing one.

| Attribute | Values | Effect | Requires |
| --- | --- | --- | --- |
| `space` | `start`, `end`, `between`, `around`, `evenly` | `justify-content` | a flex container |
| `gap` | numerics + 5 presets | `gap` | flex or grid |
| `wrap` | presence | `flex-wrap:wrap` | `row` |
| `centered` | presence | axis centring | `row`, `stack`, `container`, `content`, `section-header` |
| `reverse` | presence | reversed main axis | `stack` |
| `align` | `left`, `right`, `center`, `justify` | text/aligned axis | **only** `p[align=…]` and `[section-header][align=…]` |
| `padding`, `paddingX`, `paddingY` | numerics + 5 presets | internal space | any element |
| `span` | `1`–`6` | grid spanning | grid child — **axis ambiguous, see §6** |

`align` is the notable trap: `align="center"` on a `div` matches nothing. It is an
element-scoped text alignment, not a flex alignment utility.

---

## 6. Known-ambiguous and unresolved

Do not present these as settled. State the behaviour, avoid the dependency.

| Attribute | Verified behaviour | Posture |
| --- | --- | --- |
| `span="N"` | declared twice — `grid-column:span N` and `grid-row:span N`; source order decides the winner | axis is not selectable. Prefer separate `grid` groups over spanning |
| `nav[type="bar"\|"subnav"\|"links"\|"actions"\|"compact"\|"brand"]` | fixes a viewport height (`10vh`, `8vh`, `10vh`) | `[height="…"]` cannot override it. Use `row` on `<nav>` when the bar must size to content |
| `[nav-links]`, `[nav-actions]` | `display:none` below 960 px | a toggle recipe is not published; do not adopt without verifying at 360 px |

These correspond to the unresolved candidates J11–J13. They are documented
observation, not confirmed defects.

---

## 7. If no primitive fits

Do not invent one, and do not smuggle a new primitive in as a `data-*` attribute.

1. Compose from `row`/`stack`/`grid` plus spacing — most "missing primitives" are a
   composition, not a primitive.
2. If it genuinely is new, write the proposal: selector, declaration, responsive
   consequence, accessibility consequence, contract class, and tests.
3. Record the gap in the task report under "Not verified / library gap".

The correct failure is a stated gap. The incorrect failure is markup that looks right
and matches no rule.

---

## 8. Checklist

- [ ] Each level has an explicitly chosen primitive.
- [ ] The primitive's own declaration was read, not inferred from its name.
- [ ] `grid` has one of the eight legal values.
- [ ] `card` was not used where a fluid tile was needed.
- [ ] `cta`/`hero` were not used for chrome (header, toolbar, nav).
- [ ] Compose-only attributes are attached to a real container.
- [ ] `span` and `nav[type=…]` dependencies are absent or explicitly justified.
- [ ] Any unsupported need is reported, not invented.
