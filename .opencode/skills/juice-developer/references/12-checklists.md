# 12 — Checklists

Three passes. They are short on purpose: a checklist long enough to skip will be
skipped.

---

## Pass 1 — before writing markup

Answer these in order. One line each.

```
Intent:       this region exists so that <person> can <do/see>, and <what> dominates
Element:      <header/main/nav/section/ul/dl/form/table> chosen because <reason>
Levels:       page → region → group → item, with the primitive for each
Density:      compact / standard / relaxed, applied uniformly because <reason>
Version:      juiceui <version>, stylesheet sha256 <hash>
```

If you cannot fill a line, you are not ready. Ask, or state the assumption and
proceed.

---

## Pass 2 — before finishing

### Structure

- [ ] Semantic element chosen before any attribute.
- [ ] One dominant element per region.
- [ ] `a` for navigation, `button` for action, never swapped for convenience.
- [ ] Headings in order; no visual heading built from a `p` when a heading is meant.
- [ ] Collections are `ul`/`ol`/`table`/`dl`, not div soup.
- [ ] Every wrapper has a structural reason.
- [ ] `fieldset`/`legend` used for grouped input.

### Primitives

- [ ] Each level's primitive chosen by behaviour, not by name.
- [ ] The primitive's own declaration was read.
- [ ] `grid` uses one of the eight legal values.
- [ ] `cta`/`hero` used only at section or page scale, never as chrome.
- [ ] `card` not used where a fluid tile was needed.
- [ ] `span` not relied on across an ambiguous axis.
- [ ] `nav[type=…]` not used where the bar must size to content.

### Spacing

- [ ] Every flex/grid container that needs separation has an explicit `gap`.
- [ ] Every surfaced element has explicit internal padding, or uses a primitive that
      supplies it.
- [ ] Presets used where intent has a name.
- [ ] No `0`, no shorthand, no numeric longhand padding.
- [ ] Density uniform within each surface, or the deviation stated.

### Cascade

- [ ] The bare rule of every used element was checked.
- [ ] No `!important` added to fight the library.
- [ ] App CSS is scoped by theme and commented.
- [ ] No semantic element replaced to escape styling.
- [ ] Any longhand-over-shorthand dependency is noted, because it is fragile.

### Responsive

- [ ] Every breakpoint used exists.
- [ ] The collapse consequence of every `row` and `grid` is stated.
- [ ] Nothing depends on `[nav-links]` without a verified toggle.
- [ ] Tables have explicit overflow handling.
- [ ] Fixed grid rows are not load-bearing below 1024 px.

### Verification

- [ ] Every attribute and value confirmed against the installed stylesheet.
- [ ] Version and hash recorded.
- [ ] Structural guards added for decisions made after review.
- [ ] The validation table is filled with rungs.
- [ ] The missing row is stated, not omitted.
- [ ] Verdict is PASS / CONDITIONAL PASS / FAIL / NOT VERIFIED.
- [ ] No claim exceeds the rung reached.

---

## Pass 3 — reviewing someone else's work

Read the markup and the stylesheet, not the description.

### Findings

- [ ] Any attribute or value that matches no rule. *Highest priority — silent.*
- [ ] Any primitive chosen by name with a contradicting declaration.
- [ ] Any `space` used where `gap` grouping was meant, or one level up.
- [ ] Any surfaced element with no explicit padding.
- [ ] Any spread or pinned layout explained by a bare element rule.
- [ ] Any semantic element that was replaced to dodge styling.
- [ ] Any `!important` in application code.
- [ ] Any dependency on a fixed-height nav preset or on `span`.

### Claims

- [ ] Every claim of "responsive" has a named breakpoint.
- [ ] Every claim of "accessible" has a named check.
- [ ] Every claim of "tested" names the tests.
- [ ] No library behaviour is described as a defect without a stated contract.
- [ ] No REQUIRES INVESTIGATION candidate is presented as settled.

### Verdict

- [ ] Exactly one of PASS / CONDITIONAL PASS / FAIL / NOT VERIFIED.
- [ ] Severity assigned per finding, with a file or selector location.
- [ ] Successful compilation was not treated as evidence of correctness.

---

## Severity, for review output

| Severity | Meaning |
| --- | --- |
| BLOCKER | the interface cannot be used for its purpose |
| HIGH | a primary journey is broken or meaning is lost |
| MEDIUM | a region is wrong, misleading, or inconsistent |
| LOW | polish, naming, or a local inconsistency |
| INFORMATIONAL | an observation with no action required |

A silent no-op attribute is at least MEDIUM: it looks correct and does nothing.

---

## The three lines that must never be written without evidence

| Line | Requires |
| --- | --- |
| "fully responsive" | a rendered check at ≥3 viewports |
| "accessible" | a keyboard pass plus contrast measurement, at minimum |
| "production ready" | both of the above, plus security and data decisions outside this skill |

If you did not do those, write what you did instead.
