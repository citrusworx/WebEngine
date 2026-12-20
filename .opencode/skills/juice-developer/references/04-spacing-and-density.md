# 04 — Spacing and density

Spacing is the design decision people skip. It is also the one WE-B003 got wrong
twice after every test passed.

---

## 1. The three spacing mechanisms, and what each is for

| Mechanism | CSS | Answers | Example |
| --- | --- | --- | --- |
| `gap` | `gap` | how far apart are sibling children? | `gap="0.75"` between records |
| `padding` / `paddingX` / `paddingY` | `padding*` | how much room inside this element's edge? | `padding="cozy"` on a form |
| `space` | `justify-content` | where do children sit along the axis? | `space="end"` groups links right |

They are not interchangeable, and `space` is not spacing — it is distribution. A
fourth mechanism, `margin*`, exists for one-off separation from neighbours and should
be the last resort, because it does not collapse predictably inside flex/grid.

---

## 2. The responsive scale

Every numeric spacing value is multiplied by a root variable:

```css
[padding="2rem"]{ padding: calc(2rem * var(--juice-spacing-scale, 1)) }
[gap="0.75"]{ gap: calc(0.75rem * var(--juice-spacing-scale, 1)) }
```

The scale changes at four bands:

| Viewport | `--juice-spacing-scale` | `gap="1"` | `padding="2rem"` |
| --- | --- | --- | --- |
| at least 1024 px | `1` | 16 px | 32 px |
| 768 to 1023 px | `0.8` | 12.8 px | 25.6 px |
| 640 to 767 px | `0.75` | 12 px | 24 px |
| at most 639 px | `0.5` | 8 px | **16 px** |

**Consequence:** numeric spacing is already responsive. A `padding="2rem"` block is
32 px on desktop and 16 px on a phone without any media query. Do not "make it
responsive" by writing a second rule; the scale already did it.

**Consequence 2:** because the scale moves, a small numeric gap shrinks a lot in
absolute terms. `gap="0.5"` is 8 px on desktop and 4 px on mobile. If the rhythm
matters, prefer a named preset, whose intent survives the scale change.

---

## 3. The five named presets

Presets express intent. They are legal on `padding`, `paddingX`, `paddingY`, `gap`,
and on the four longhand padding attributes.

| Preset | Base | 1024+ | 768–1023 | 640–767 | 639 or less | Use for |
| --- | --- | --- | --- | --- | --- | --- |
| `snug` | 0.5rem | 8 px | 6.4 | 6 | 4 px | dense rows, chip interiors, tight lists |
| `cozy` | 1rem | 16 px | 12.8 | 12 | 8 px | form interiors, list padding, comfortable items |
| `comfortable` | 2rem | 32 px | 25.6 | 24 | 16 px | panel interiors, section separation |
| `roomy` | 4rem | 64 px | 51.2 | 48 | 32 px | generous section separation |
| `expansive` | 6rem | 96 px | 76.8 | 72 | 48 px | page-scale bands only |

**Two of these — `roomy` and `expansive` — are absent from the WE-B003 record and from
`docs/juice/juice-spacing.md`.** They exist in the shipped stylesheet and are verified.

### Why to prefer presets

`padding="cozy"` says "the normal inside of a form". `padding="1rem"` says "one rem".
They compute identically at scale 1 and diverge in meaning the moment the scale
changes, or the theme overrides it.

---

## 4. Discovery hazard: quoted versus unquoted selectors

The stylesheet publishes numeric values quoted and named values unquoted:

| Selector form | Matches |
| --- | --- |
| `[padding="0.5rem"]` | numeric |
| `[padding=cozy]` | preset |
| `[fontSize=md]` | all font sizes are unquoted |
| `[grid="3x1"]` | all grids are quoted |

Quote style does not affect whether your markup matches. It affects whether a
**search** finds the value. A regex built only for the quoted form will report 3,629
numeric padding values and zero presets — which is exactly how an earlier report
concluded presets did not exist.

Always search both forms, and prefer parsing (`09-capability-discovery.md`).

---

## 5. What does not exist

None of the following matches any rule. Each is inert and silent.

| Written | Status |
| --- | --- |
| `gap="0"` | no rule — spacing starts at `0.1` |
| `padding="0"` | no rule |
| `margin="0"` | no rule |
| `padding="12px 24px"` | no rule — no multi-value shorthand exists |
| `padding="1rem 2rem"` | no rule |
| `padding-top="0.5rem"` | no rule — longhand padding accepts **only** the five presets |
| `fontSize="2rem"` | no rule — `fontSize` accepts `sm`, `md`, `lg`, `xl`, `xxl` only |
| `grid="1x3"` | no rule — eight grid values, listed in `02` |

### The zero problem

There is no zero in the spacing scale. You therefore cannot remove spacing that a
component or element rule supplies — you can only replace it with the smallest
available value or override it with application CSS.

Verified example: the bare `nav{}` rule sets `padding:1rem 1.5rem`. No attribute can
remove it. That padding remains the dominant vertical contributor inside a header
whose own row is `paddingY="0.5rem"`.

**Design consequence:** when you cannot remove padding, absorb it deliberately —
either let it be the bar's height, or neutralise it with a negative-margin application
rule and say why.

---

## 6. Internal padding is an explicit decision

Selecting `<form>`, `<section>`, or `<article>` establishes **no** internal padding.
A bordered or surfaced element with content touching its edge is a decision that was
never made.

| Element | Has default padding? | Consequence |
| --- | --- | --- |
| `[panel]` | yes, 2rem | already padded |
| `[card]` | yes, 1rem | already padded |
| `[container]` | yes, 1rem then 2rem then 3rem | already padded, responsively |
| `[cta]`, `[hero]` | yes, 5rem / 6rem vertical | already padded |
| `form`, `section`, `article`, `div` | **no** | you must set it |

### Choosing the preset

| Context | Preset | Rationale |
| --- | --- | --- |
| form interior | `cozy` | tight enough to keep fields related, enough to clear the border |
| panel interior (default) | `comfortable` | matches `[panel]`'s own 2rem |
| card interior | `cozy` | matches `[card]`'s own 1rem |
| dense list container | `snug` | records stay scannable |
| section interior | `comfortable` or `roomy` | depends on how much the section should breathe |

**Parity decision, stated:** if a form sits between panels padded at 2rem, a form at
`cozy` (1rem) is visibly tighter. That is a legitimate choice — the approved WE-B003
record calls it intended — but it must be a choice. `padding="comfortable"` is the
parity option.

---

## 7. Density as a system

Density is the ratio of information to space. Set it once per surface, then keep the
whole surface consistent.

| Density | Gap | Padding | Typical use |
| --- | --- | --- | --- |
| compact | `0.25` to `0.5`, or `snug` | `snug` | long directories, admin tables |
| standard | `0.75` to `1`, or `cozy` | `cozy` | forms, panels, dashboards |
| relaxed | `1.5` to `2`, or `comfortable` | `comfortable` | reading surfaces, detail views |
| spacious | `roomy` or more | `roomy` or more | page openings, single-message bands |

**Consistency rule:** within one surface, one density. A dashboard with a compact KPI
band and relaxed panels reads as two designs.

**Deviation rule:** if a surface deviates, say where and why. "The form is `cozy`
inside `comfortable` panels because the reviewer asked for a tighter form" is a
recorded decision. Silence is a defect.

---

## 8. Diagnostic table

| Symptom | Cause | Remedy |
| --- | --- | --- |
| spacing unchanged after editing `gap` | element is not a flex/grid container | add `row`/`stack`/`grid` |
| spacing changed nothing at all | value does not exist (`0`, shorthand, wrong unit form) | use a verified value |
| gaps look huge on desktop, fine on mobile | numeric value large at scale 1 | use a preset |
| content touches a surface edge | no padding was set | set a preset |
| panel looks over-padded after adding padding | padding replaced `[panel]`'s 2rem with a larger value | choose `comfortable` or omit |
| a bar is taller than expected | bare element padding plus attribute padding | inspect the element rule |
| cannot remove padding | no zero exists | absorb or override, and document |

---

## 9. Checklist

- [ ] Every container that needs separation has an explicit `gap`.
- [ ] Every surfaced element has explicit internal padding.
- [ ] Presets were preferred over raw numbers where intent has a name.
- [ ] No `0`, no shorthand, no longhand numeric padding.
- [ ] Numeric spacing was chosen knowing the scale multiplies it.
- [ ] Density is uniform within each surface, or the deviation is stated.
- [ ] Spacing that cannot be removed was accounted for.
