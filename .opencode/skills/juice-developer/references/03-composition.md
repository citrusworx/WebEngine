# 03 — Composition

Most layout defects are not wrong attributes. They are the right attribute at the
wrong level. This reference is about the levels.

---

## 1. One decision per level

A composition is a tree. Each node answers one question about its own children, and
nothing else.

| Level | Question it answers | Typical primitive |
| --- | --- | --- |
| page | what are the regions, in what order? | `stack` on `<body>` or a shell |
| region | how do the region's parts relate? | `row` (brand + nav) or `grid` (panels) |
| group | how do the items inside this group relate? | `row` with `gap` |
| item | what is inside one item? | `stack` |
| field | label, control, help | `field` (+ `stack`) |

**The rule:** an attribute applied at level *n* must express a decision about level
*n*'s children. Applying a parent's primitive downward because it looked right is how
rows become columns and how links spread to the edges.

---

## 2. Group distribution is not item spacing

Two separate decisions, two separate mechanisms.

| Decision | Question | Attribute | Values |
| --- | --- | --- | --- |
| distribution | where do the children sit along the axis? | `space` | `start`, `end`, `between`, `around`, `evenly` |
| separation | how far apart are the children? | `gap` | numerics, `snug`…`expansive` |

They are not substitutes. `space="between"` with three children puts one at each end
and one in the middle — it *is* the spreading behaviour. `gap="1"` puts them together
with 1rem between each.

### The failure this prevents

WE-B003's header wanted: brand at the left, the three nav links grouped at the right,
even space between the links.

What it shipped: `space="between"` on the **nav**, so the three links went to the left
edge, the centre, and the right edge.

What it needed: two levels.

```
row  space="between"  gap="1"     ← distributes brand vs nav group
├── brand (a)
└── nav  row  wrap  space="end"  gap="0.5"    ← groups the links at the trailing edge
    └── a, a, a
```

`space="end"` on the inner nav is what groups the links; `gap="0.5"` is what spaces
them evenly. Neither alone produces the intended header.

### Diagnostic question

When a group looks wrong, ask: **is the offending attribute on the element whose
children look wrong, or one level up?** The answer is usually "one level up".

---

## 3. Verified composition patterns

All of these are drawn from the approved WE-B003 remediation. They are patterns, not
a theme.

### 3.1 Application header

```html
<header>
  <div container row space="between" gap="1" paddingY="0.5rem">
    <a href="/" aria-label="Home"><span fontSize="md"><strong>Brand</strong></span></a>
    <nav aria-label="Primary" row wrap space="end" gap="0.5">
      <a href="/a" aria-current="page">A</a>
      <a href="/b">B</a>
    </nav>
  </div>
</header>
```

| Decision | Why |
| --- | --- |
| `container` stays on the inner `div` | `<header>` must remain full-bleed; capping it would shrink the themed surface to a floating bar |
| `row` on `<nav>`, not on a wrapper | the nav is the thing being laid out horizontally |
| `paddingY="0.5rem"` | longhand at equal specificity, declared after `[container]`, so it overrides the vertical padding and keeps the bar short |
| `space="between"` on the row, `space="end"` on the nav | two levels, two decisions |
| `wrap` on the nav | allows the links to wrap rather than shrink |

Do **not** substitute `nav[type="bar"]`: it fixes `height:10vh` and `[height]` cannot
override it.

### 3.2 KPI band

```html
<section grid="3x1" gap="1.5">
  <section panel stack gap="0.25" paddingY="1rem">…</section>
  ×3
</section>
```

Equal columns, one row, collapsing to 2 at 640–1023 px and 1 at ≤639 px. Use
`grid="3x1"` when the figures must align with a 3-column panel layout beneath.
Use `stats` only when the band is meant to be centred and unaligned.

### 3.3 Pair of supporting panels

```html
<section grid="2x1" gap="1.5">
  <section panel stack gap="0.5">…</section>
  <section panel stack gap="0.5">…</section>
</section>
```

### 3.4 Record list — a stack of rows

```html
<ul list stack gap="0.75">
  <li row wrap space="between" gap="1">
    <a href="/records/1">Record one</a>
    <span fontSize="sm" fontColor="gray-400">2 hours ago</span>
  </li>
  …
</ul>
```

Two levels: the `ul` is vertical (`stack`), each `li` is horizontal (`row`). The gap
belongs to the vertical level — it is the rhythm between records. Raising it from
`0.5` to `0.75` is a density decision, not a fix.

### 3.5 Attribute pairs — `dl` with a grid

```html
<dl grid="2x2" gap="1">
  <div stack gap="0.25">
    <dt fontSize="sm" fontColor="gray-400">Email</dt>
    <dd>…</dd>
  </div>
  …
</dl>
```

This replaces `row space="between"`, which pins the label to the left edge and the
value to the right edge of the panel. Alignment is what a `dl` wants; distribution is
what a toolbar wants.

### 3.6 Form

```html
<form stack gap="1.5" padding="cozy">
  <fieldset stack gap="1">
    <legend>Identity</legend>
    <div grid="2x1" gap="1">
      <div field stack>…</div>
      <div field stack>…</div>
    </div>
  </fieldset>
  …
  <div row wrap gap="0.75">
    <button type="submit">Save</button>
    <a href="…" paddingX="cozy" paddingY="snug">Cancel</a>
  </div>
</form>
```

| Decision | Why |
| --- | --- |
| `padding="cozy"` on the `<form>` | a bordered surface needs explicit internal padding; `<form>` establishes none |
| `fieldset` + `legend` | grouping semantics that a `div` + paragraph does not carry |
| `grid="2x1"` inside a fieldset | two fields per row on desktop, one below 640 px |
| `field stack` | `form [field]` defaults to `row`, so `stack` is required for label-above-control |
| `row wrap` for actions | differently sized controls; a row, not a grid |

### 3.7 Toolbar

```html
<div row wrap gap="0.75">
  <a href="…" paddingX="cozy" paddingY="snug">Edit</a>
  <button type="submit">Archive</button>
</div>
```

Row-based because the controls differ in width. Approved decision: prefer row
composition for toolbars with differently sized controls. Keep `a` and `button`
distinct — the presentation can match, the element must not.

### The control-size trap, verified

`button` carries `padding:.625rem 1.25rem` from its element rule. It is tempting to
match that on a link with `padding="0.625rem"` — and that value **does not exist**.
The spacing grid contains `0.6rem` and `0.75rem`, never `0.625rem`. The attribute is
inert and the link gets no padding at all.

To size a link like a control, use values that exist:

```html
<a href="…" paddingX="cozy" paddingY="snug">Edit</a>
```

which is 1rem × 0.5rem at scale 1 — close to, not identical with, the button's own
padding. Matching it exactly needs a single-value attribute (`padding="0.6rem"`
closest) or application CSS; either way, say which.

---

## 4. Nesting rules that hold

| Rule | Reason |
| --- | --- |
| Only one `container` per capped region; never nest them | nesting re-applies 1280 px and padding |
| A `grid` child is a track, not a row | children of a grid are grid items; you cannot put a `row` "between" tracks |
| `panel` already stacks its children | adding `stack` is redundant but harmless; adding `row` changes the axis |
| Never put `cta` or `hero` inside a `row` toolbar | they bring 5–6rem padding and centre alignment |
| `ul list` supplies list resets; a bare `ul` keeps bullets | `ul[stack]` also removes markers and padding |
| A `row` inside a `stack` inherits no gap | gaps are per-level; set both if both need rhythm |

---

## 5. Detecting a level error

| Symptom | Likely level error |
| --- | --- |
| items spread to the two edges | `space` distribution applied where `gap` grouping was meant |
| a horizontal group became a vertical column on desktop | a section-scale primitive (`cta`, `hero`) used as chrome |
| values pinned to opposite panel edges | `space="between"` used where alignment was meant |
| everything is one column on desktop | `grid` given a legal value that is genuinely one column, or no value at all |
| nested things have uneven rhythm | gap set at the parent only, or at neither level |
| a panel's content touches its border | panel replaced by a plain element, or padding overridden to zero |
| header is enormous | an element rule's padding plus a section primitive's padding stacked |

---

## 6. Checklist

- [ ] Every level has exactly one explicit decision.
- [ ] `space` and `gap` are used for their own jobs, at the right level.
- [ ] Nested composition was chosen per level, not copied.
- [ ] No `container` nested inside another `container`.
- [ ] `field` blocks are `stack` inside forms.
- [ ] Actions are a `row`, not a `grid`.
- [ ] Nothing section-scale (`cta`, `hero`) is used as chrome.
- [ ] The rendered consequence at 360 px and 1280 px is stated.
