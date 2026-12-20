# 11 — Diagnostics and finding integrity

Two jobs: find the cause of a layout problem, and classify what you found without
inflating it.

---

## 1. The diagnostic table

Start from the symptom. The first match is usually right; the second column tells you
what to look at.

| Symptom | Most likely cause | Check | Fix |
| --- | --- | --- | --- |
| attribute has no effect at all | value does not exist | search the exact selector in the stylesheet | use a verified value |
| attribute works on one element, not another | rule is element- or position-scoped | look for `p[…]`, `[section-header][…]`, `form [field]` | use the scoped element, or a different mechanism |
| gaps unchanged after editing `gap` | element is not a flex/grid container | does it have `row`/`stack`/`grid`? | add the container primitive |
| height/width ignored | compound preset fixes the dimension | `nav[type=…]` sets `5–10vh` | change primitive, accept the preset, or document an override |
| `flex-direction` will not change | `[stack]` is `:where(…)!important` | read the declaration form | use `row`, `[stack][reverse]`, or another element |
| padding applies on two sides only | shorthand overwritten by longhand | compare specificity and source offset | set the remaining sides explicitly |
| a bar is taller than expected | element padding plus a section primitive's padding | list the element's bare rule | remove the section primitive, or absorb the padding |
| nav links spread to the edges | bare `nav{}` `justify-content:space-between` | is any `space` set on the nav? | `space="end"` (or another value) |
| nav stretches full width | bare `nav{}` `width:100%` | expected behaviour | constrain the parent, or accept |
| form content touches its border | no padding was set | does the form have a padding attribute? | `padding="cozy"` |
| panel over-padded | padding replaced `[panel]`'s 2rem | is a padding attribute present? | use `comfortable`, or omit |
| panel looks flat/same as neighbour | two surfaces at the same elevation | count surface levels in viewport | demote one to an edge rule |
| values pinned to opposite edges | `space="between"` where alignment was meant | which mechanism is on the pair container? | `grid`, or label-above-value blocks |
| three cards will not fill the row | `[card]` is `min(100%,30vw)` and centred | read the card declaration | use `grid` + `panel` |
| KPI values do not align | `[stats]` is centred and content-width | is the container `stats`? | `grid="3x1"` |
| a whole section became a column | section primitive used as chrome | is `cta`/`hero` on a header or toolbar? | `row` on the semantic element |
| table overflows the page | core has no `[table]` rule and no width | is there app CSS for overflow? | scoped overflow container |
| an `h1` ignores `fontSize` | value not one of the five tokens | read the legal set | use `sm|md|lg|xl|xxl` |
| spacing does not shrink on mobile | value is a preset? | presets scale too | expected if preset; check the scale band |
| heading looks like a paragraph | `p` element used for a title | element rule sizes `p` at clamp(1rem…1.25rem) | use a heading element |

---

## 2. The generic procedure

1. **Reproduce in source.** Find the element. Does the attribute you think applies
   exist on the element whose children look wrong?
2. **Confirm the attribute and value exist.** Search the stylesheet.
3. **Read the primitive's own declaration.** Not a descendant selector.
4. **List the element's bare rule.** Properties nobody set live there.
5. **Ask which property is unclaimed.** That is usually the answer.
6. **Check specificity, `:where()`, `!important`, and source order.**
7. **Only then consider app CSS.**

Steps 1–4 solve the large majority. Step 5 is the one that finds the hard ones.

### The HR2 example, end to end

| Step | Finding |
| --- | --- |
| 1 | the `<nav>` had `row` and `gap`, both correct |
| 2 | both existed |
| 3 | `[row]` is direction only; it sets no alignment |
| 4 | `nav{justify-content:space-between;width:100%;padding:1rem 1.5rem}` |
| 5 | `justify-content` was unclaimed → the element rule survived |
| 6 | `[space=end]` is 0-1-0 vs `nav` 0-0-1 → attribute wins |
| 7 | no app CSS needed; one attribute |

Note what was *not* the fix: adding a wrapper, changing the primitive, or writing CSS.

---

## 3. Classification

Every finding gets exactly one primary classification.

| Classification | Definition | Owner |
| --- | --- | --- |
| **Library implementation defect** | the code does not do what it declares, or what a reasonable contract implies | library maintainer |
| **Incorrect usage** | the code does what it declares; the consumer asked for the wrong thing | application author |
| **Missing guidance** | the behaviour is correct and undocumented in a way that invites misuse | documentation owner |
| **Poor design reasoning** | a decision was made from an invalid inference | the authoring model or person |
| **Missing validation** | the check that would have caught it did not exist | verification owner |
| **REQUIRES INVESTIGATION** | observable behaviour whose intended contract is not stated | maintainer decision |

### The rule that matters

> "The behaviour is observable" and "the behaviour is a defect" are different claims.

An attribute that does something surprising is not a bug. An attribute that does
something surprising *and contradicts its stated contract* is. An attribute that does
something surprising *with no stated contract* is an investigation.

### Applied to the preserved candidates

| Candidate | Behaviour verified? | Contract stated? | Correct classification |
| --- | --- | --- | --- |
| J11 — `nav[type=bar]` fixes `10vh` | yes | no | REQUIRES INVESTIGATION |
| J12 — `[nav-links]` hidden ≤960 px | yes | no | REQUIRES INVESTIGATION |
| J13 — `span` declared on both axes | yes | no | REQUIRES INVESTIGATION |
| J14 — `[cta]` reads like a nav style | yes | no | REQUIRES INVESTIGATION |
| bare `nav{}` full-width + space-between | yes | not filed | documented observation, awaiting filing approval |
| `:where([stack])` + `!important` | yes | no | observation; defensible design, not a defect |

Do not promote any of these. Teaching the *behaviour* is correct and useful. Teaching
a *verdict* is not authorised.

---

## 4. Retraction hygiene

Some claims get withdrawn. Keep them, with the reason, so nobody re-derives them.

| ID | Claim | Correction |
| --- | --- | --- |
| R1 | Juice root import is broken (missing `accordion.js`) | `dist/index.js` is a self-contained bundle with zero external import specifiers; the string that triggered the claim is a build region comment |
| R3 | `ul[list]`/`table[table]` duplicate core CSS | core has no rule whose selector is `[list]` or `[table]`; `[table]`'s descendants are styled, the element is not |
| R3 (corollary) | "`[list]` is a hook, not a style" | imprecise — `:where(ul,ol,div)[list]` does style a list container |

### Why R3 matters for this skill

R3 is correct as worded and wrong as usually paraphrased. "No rule matches the exact
selector" is a statement about a string. "The attribute does nothing" is a statement
about behaviour. The gap between them is Trap 2 in `09-capability-discovery.md`.

---

## 5. Reporting a possible library issue

If you believe you have found a real defect, the report needs all of this or it is not
a report:

```markdown
## <ID> — <one-line symptom>

| | |
| --- | --- |
| Package and version | |
| Classification | defect / usage / guidance / investigation |
| Status | confirmed / requires investigation |

**Why it is not a defect yet** (only if it is not confirmed): <the missing contract>

**Expected.** <what a reasonable consumer would predict>
**Actual.** <the verified behaviour>

**Minimal reproduction.**
1. <exact markup>
2. <exact conditions>
3. <observed result>

**Evidence.** <file, selector, offset, hash>

**Questions to settle.** <the decision the maintainer must make>
**Recommended resolution.** <if and only if the contract is settled>
**Acceptance criteria.** <what would prove it fixed>
**Backward compatibility.** <what breaks>
```

### What makes a report weak

| Weakness | Example |
| --- | --- |
| a claim without a selector | "Juice navigation is broken" |
| a screenshot with no markup | unreproducible |
| a contract assumed rather than quoted | "it should obviously be overrideable" |
| a fix proposed before the question is settled | prescribes a specificity change for unspecified intent |
| a descendant selector read as a primitive's contract | `nav[cta] a` treated as evidence about `[cta]` |

---

## 6. Checklist

- [ ] Symptom was traced to a verified declaration, not to a guess.
- [ ] The primitive's own declaration was read.
- [ ] The element's bare rule was listed.
- [ ] "Which property is unclaimed" was asked.
- [ ] Exactly one classification was assigned.
- [ ] Behaviour and verdict were reported separately.
- [ ] No REQUIRES INVESTIGATION candidate was promoted.
- [ ] Any retraction is recorded, not deleted.
- [ ] A library report, if written, has a reproduction and evidence.
