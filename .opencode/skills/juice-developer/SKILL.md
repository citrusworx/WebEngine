---
name: juice-developer
description: Design, review, and diagnose Juice UI interfaces — semantic intent, primitive selection, layout composition, spacing and density, cascade and element defaults, responsive behavior, capability verification against the installed stylesheet, and validation discipline. Use for any Juice markup, layout, styling, spacing, responsiveness, cascade, theming-adjacent, or visual-quality task in WebEngine.
---

# juice-developer

Juice is an attribute-driven, CSS-first styling library. Markup carries structure and
layout intent; a theme supplies identity. This skill is about **declarative design
judgement** — deciding what a region is for, choosing the primitive that expresses
that, and being honest about what you have verified.

This file is a router. Read the sections below always; load references on demand.

---

## 1. Non-negotiables

1. **Semantic intent precedes styling.** Choose the element for what the content is,
   then express layout on it. Never let an attribute decide the element.
2. **Select primitives by intended behaviour, not by name.** Read the primitive's own
   declaration before using it; a descendant selector is not evidence of what its parent
   does. Structural contracts (`row` horizontal, `stack` vertical, `grid` two-dimensional)
   are **chosen, not overridden** — select a different primitive rather than disguising
   one as another. Presentation defaults (padding, gap, colour, surface) *are* overridable
   by explicit attributes. Responsive contracts are preserved.
3. **Verify every attribute and value against the installed stylesheet.** Juice
   validates nothing. An unsupported value is inert, silent, and looks correct in
   source. See `references/09-capability-discovery.md`.
4. **Never invent an attribute, value, unit, or shorthand.** There is no `gap="0"`,
   no `padding="12px 24px"`, no `fontSize="2rem"`.
5. **Group distribution and item spacing are different decisions at different
   levels.** `space` distributes children; `gap` separates them.
6. **A surface is not padding.** A bordered or surfaced element needs its internal
   padding decided explicitly.
7. **Check the bare element rule before blaming your own attribute.** `nav`, `button`,
   `h1`, `h2`, `p` carry defaults that survive next to attribute rules.
8. **Functional correctness is not experiential correctness.** Passing tests do not
   mean the interface is right. State what you verified and what you did not.
9. **Distinguish a confirmed defect, incorrect usage, and unverified behaviour.**
   Only one of those is a library bug, and none of them is a guess.
10. **Prefer native Juice attributes over application CSS**, and preserve Juice's
    responsive behaviour rather than fighting it.

---

## 2. Routing

Load only what the task needs. Paths are relative to this skill.

| Task | Load |
| --- | --- |
| Deciding what a region is, hierarchy, density, information order | `references/01-design-intent.md` |
| Choosing between `row`, `stack`, `grid`, `stats`, `card`, `panel`, `cta`, … | `references/02-primitive-selection.md` |
| Nesting primitives, toolbars, lists of records, dashboard composition | `references/03-composition.md` |
| Spacing, gaps, padding, density, named presets, responsive spacing | `references/04-spacing-and-density.md` |
| Surfaces, borders, elevation, bare element defaults | `references/05-surfaces-and-elements.md` |
| An attribute "doesn't work", overrides, specificity, `!important` | `references/06-cascade-and-specificity.md` |
| Breakpoints, collapsing, anything that must hold at 360/768/1280 px | `references/07-responsive-behavior.md` |
| Exact legal values for a specific attribute | `references/08-attribute-reference-2.0.0.md` |
| How to establish what is supported at all | `references/09-capability-discovery.md` |
| Proving the result is right; writing a validation report | `references/10-validation-intelligence.md` |
| Something is wrong and you need a cause, or a finding to classify | `references/11-diagnostics.md` |
| Before finishing, and when reviewing someone else's work | `references/12-checklists.md` |
| A themed industry build (restaurant, clinic, law firm, …) | `prompts/industries/` — read **only** the matching file, and see `references/README.md` for the index |

Load at most three references for one task. If a task spans four or more, the
composition is probably being designed at the wrong level: decide the page structure
first, then load the reference for the level you are working on.

---

## 3. Working order

1. **Name the intent.** One sentence: what is this region for, and what should a
   person see first, second, third?
2. **Choose the semantic element.** Landmarks for page structure, headings in order,
   lists for collections, `form`/`fieldset`/`legend` for grouped input, `table` for
   tabular data, `nav` for navigation, `a` for navigation and `button` for action.
3. **Choose the primitive per level** from `references/02` — one decision per level.
4. **Set spacing from intent**, using presets where the intent has a name.
5. **Check the element defaults** that apply to each element you used.
6. **Verify every attribute and value** you wrote.
7. **Check the responsive consequence** at the documented breakpoints.
8. **Report**: what changed, what you verified, what you could not verify.

---

## 4. Output contract

Every substantive Juice task ends with these four lines, filled in honestly:

```
Structure:  what regions exist and what each is for
Primitives: which Juice primitive carries each level, and why that primitive
Verified:   which attributes/values were confirmed against the installed stylesheet,
            and which checks were run
Not verified: rendering, viewport behaviour, keyboard, contrast, runtime — whatever
            you did not actually establish
```

Do not write "fully responsive", "accessible", or "production ready" unless you
performed the check. If you had no browser, say so.

---

## 5. Version discipline

Attributes and values are version-specific. State the version you verified against,
and re-derive rather than recall when the installed version differs.

| Package | Verified in this skill's reference set |
| --- | --- |
| `@citrusworx/juiceui` | **2.0.0**, `dist/index.css` SHA-256 `56420A7E…4B1CD9`, 32,743 rules, 117 valued attributes |

`references/08-attribute-reference-2.0.0.md` is pinned to that build.
`references/09-capability-discovery.md` explains how to regenerate the inventory for
a different version instead of trusting memory.

---

## 6. Boundaries

- Use Juice for layout and styling. Do not introduce Tailwind, Bootstrap, a CSS
  framework, or utility-class soup.
- Do not use `data-*` attributes as substitutes for Juice primitives.
- Do not modify Juice source, or paper over a library behaviour by replacing a
  semantic element with a `div`.
- Application CSS is legitimate for identity and for gaps Juice does not cover; scope
  it and say why. Prefer fixing the theme over dodging the element.
- An unresolved library question stays unresolved. Do not present a REQUIRES
  INVESTIGATION candidate as a confirmed defect. See `references/11-diagnostics.md`.
