# 07 — Responsive behaviour

Juice's responsive behaviour is built in. Fighting it is the usual cause of "it breaks
on mobile"; relying on it blindly is the usual cause of "it breaks on desktop".

---

## 1. The breakpoints that exist

Extracted from the shipped stylesheet — sixteen media queries in total, of which these
are the layout-relevant ones:

| Breakpoint | Used for |
| --- | --- |
| `max-width: 639px` | phone: grids to one column, spacing scale `0.5` |
| `640–767px` | spacing scale `0.75` |
| `640–1023px` | grids step from N columns to 2 |
| `max-width: 767px` | spacing scale band boundary |
| `max-width: 768px` | `[row]` collapses to a column; `[stats]` becomes a column; `[card]` goes to 100% width |
| `768–1023px` | spacing scale `0.8` |
| `max-width: 900px` | component-specific |
| `max-width: 960px` | `nav` padding shrinks; `[nav-links]` and `[nav-actions]` are hidden |
| `min-width: 1024px` | `[container]` padding 3rem; spacing scale `1` |
| `min-width: 1280px` | component-specific |
| `min-width: 1536px` | `[container]` max-width reasserted |
| `prefers-reduced-motion: reduce` | animation suppression |

**Do not invent breakpoints.** There is no 480, no 992, no 1200. If a component needs
a new step, say so as a gap; do not add a media query that only your page uses and
call the result "Juice".

---

## 2. The three automatic behaviours

### 2.1 `[row]` collapses at 768 px

```css
@media screen and (max-width:768px){ [row],[row][centered]{ flex-flow:column wrap } }
```

A horizontal composition becomes vertical. This is why a header built as
`row` + `row` stacks brand above links on a phone with no extra work.

**Consequence:** a `row` is not a permanent horizontal layout. If horizontal must hold
at 360 px, `row` is the wrong primitive — but check first whether stacking is actually
unacceptable, because stacking is usually the right answer.

### 2.2 `[grid="NxM"]` steps down

Every grid value follows the same decay:

| Columns at ≥1024 | 640–1023 | ≤639 |
| --- | --- | --- |
| 2, 3, or 4 | 2 (or 1 if N is 2) | 1 |

Precisely: `2x1` → 2 at tablet, 1 at phone. `3x1` and `4x1` → 2 at tablet, 1 at phone.

`grid-template-rows` becomes `auto` below 1024 px, so fixed row heights do not
survive the step-down. Row counts are a desktop-only promise.

### 2.3 The spacing scale moves

Already covered in `04`. Every numeric spacing value shrinks by 50–80% at phone
widths. This is the reason a `padding="comfortable"` panel stays usable on a phone
without a media query.

---

## 3. What is *not* automatic

| Thing | Status |
| --- | --- |
| `[stack]` | always vertical at every width |
| `[card]` | becomes 100% width at ≤768 px, but stays centred |
| `[container]` | padding steps, `max-width` stays 1280 px |
| `[stats]` | becomes a column at ≤768 px |
| `[cta]` / `[hero]` | reduce padding/gap at ≤768 px; stay centred |
| `[panel]` | no responsive change; its 2rem padding is fixed |
| A hand-built `div` with `row` | collapses like any row |
| A `table` | **no** core rule; overflow is your responsibility |
| `nav[type=…]` fixed heights | `10vh`/`8vh`/`5vh` at every width — they scale with viewport *height*, not width |
| Anything hidden | only `[nav-links]`/`[nav-actions]` below 960 px |

### The table problem

Core styles `[table]`'s descendants (caption, cells, rows) but has **no rule whose
selector is `[table]`** and sets no width. A wide table therefore overflows its
container. The approved pattern is application CSS supplying width and an overflow
container, scoped by theme, with a comment saying Juice omits it.

---

## 4. The navigation problem, stated fully

This is the area with the least settled contract. Verified behaviour:

| Fact | Source |
| --- | --- |
| bare `nav` is `width:100%`, `justify-content:space-between`, `padding:1rem 1.5rem`, `gap:2rem` | element rule |
| at ≤960 px, `nav` padding becomes `.75rem 1rem`, gap `1rem` | element rule media block |
| `[nav-links]` and `[nav-actions]` are `display:none` at ≤960 px | media block |
| `nav[type=bar]` is `height:10vh`, `justify-content:space-around` | compound preset |
| `nav[type=mobile]` is a 2.75rem circular control, `display:none` above 960 px, `inline-flex` below | compound preset + media |
| `nav[type=sidebar]` is `display:none` until `:not([hidden])` below 960 px | compound preset |

**What is not published:** the markup that brings `[nav-links]` back below 960 px.
A `createNavigation` runtime exists and `nav[type=mobile][nav-toggle-icon=default]`
defines a hamburger, so a toggle is evidently intended — but no worked recipe ships,
and focus return / `aria-expanded` / Escape behaviour is unverified.

**Therefore:** do not adopt `[nav-links]` + `[nav-actions]` for a production header
without verifying at 360 px that every link is reachable by keyboard. The safe
verified alternative is `row wrap` on the `<nav>`, which hides nothing and collapses
to a column at 768 px. That is what the approved application uses.

This is J12. It stays REQUIRES INVESTIGATION.

---

## 5. Verifying responsiveness without a browser

You can prove a great deal from the artifact. You cannot prove it looks right.

### Provable from the built CSS

| Claim | How |
| --- | --- |
| the primitive you rely on exists | search the built stylesheet for the selector |
| the breakpoint is present | search for the media query string |
| the collapse direction is what you expect | read the declaration inside the media block |
| your markup reached the bundle | search the built JS for a distinctive string |
| spacing will shrink | find the `--juice-spacing-scale` assignments |

### Not provable from the built CSS

| Claim | Why |
| --- | --- |
| nothing overflows at 360 px | requires layout |
| the header is a reasonable height | requires rendering |
| text does not collide | requires layout and fonts |
| focus order is sensible | requires the DOM and keyboard |
| contrast is adequate | requires computed colours |

### The honest sentence

> The responsive primitives are present in the built stylesheet and collapse at 768 px
> and 639 px as documented. No viewport was rendered, so no claim is made about
> appearance at 360, 768, or 1280 px.

That sentence is acceptable. "Fully responsive" is not.

---

## 6. Design decisions that survive stepping down

| Decision | Desktop | Tablet | Phone | Sound? |
| --- | --- | --- | --- | --- |
| `grid="3x1"` KPI band | 3 across | 2 across | 1 across | yes |
| `grid="2x1"` panel pair | 2 across | 2 across | 1 across | yes |
| `row` header with `wrap` | brand left, links right | collapses | stacked | yes |
| `row` toolbar | inline | collapses | stacked buttons | usually acceptable |
| `stats` band | centred row | centred | column | yes if comparison is not the point |
| three `card`s in a row | 3 × 30vw | 100% each | 100% each | **no** — use grid of panels |
| `nav[type=bar]` top bar | 10vh | 10vh | 10vh + hidden links | **not without a toggle** |
| fixed `grid="4x3"` | 4×3 | 2×auto | 1×auto | row intent lost; state it |

The last one is the subtle case: `grid="4x3"` promises three rows on desktop and
silently stops promising it below 1024 px. If the row grouping carried meaning, that
meaning is now carried by child order alone — which may be fine, but should be a
decision rather than a surprise.

---

## 7. Checklist

- [ ] Every breakpoint used is one that exists.
- [ ] The collapse consequence of every `row` and `grid` is stated.
- [ ] Nothing depends on `[nav-links]` without a verified toggle.
- [ ] Tables have explicit overflow handling.
- [ ] Fixed grid rows are not load-bearing below 1024 px.
- [ ] Numeric spacing was chosen knowing the scale shrinks it.
- [ ] The report distinguishes "primitives present" from "appearance verified".
