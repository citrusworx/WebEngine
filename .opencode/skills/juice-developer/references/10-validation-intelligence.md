# 10 — Validation intelligence

A passing suite is evidence about code. It is not evidence about an interface. The
whole point of this reference is to keep those two apart without devaluing either.

---

## 1. The two questions

| Question | Kind of evidence | Who can answer it |
| --- | --- | --- |
| Does it work? | tests, type checks, build, HTTP checks, query compilation | automated |
| Is it any good to use? | viewing the rendered interface at real sizes | a person, or a rendered capture |

WE-B003 ran both. The automated half was green at every stage and shipped four visual
defects; the human half found all four. The closure states plainly that this "does not
demonstrate independent AI visual design competency" — because the checks in place
could not see the problem, not because the code was wrong.

---

## 2. What each check can actually prove

| Check | Proves | Does not prove |
| --- | --- | --- |
| type check | types are consistent | that anything renders |
| unit tests | declared behaviour of pure functions | layout, appearance |
| integration tests | services and database agree | the interface |
| HTTP acceptance | endpoints respond correctly | what the client draws |
| production build | the artifacts exist and compile | that the CSS applies |
| CSS assertion | a selector and declaration exist in the built stylesheet | that it wins the cascade here |
| markup assertion | the intended attribute is in the source | that the result looks right |
| component/DOM test | a subtree has a shape | its size, alignment, or overflow |
| accessibility scan | some machine-detectable violations | keyboard usability, reading order, contrast against real surfaces |
| rendered inspection | appearance | nothing, if it was actually done |

### The honest ceiling

In WE-B003 the ceiling was: structure + shipped CSS + 15 HTTP checks. That ceiling
permitted a navigation occupying a third of the viewport. Name your ceiling.

---

## 3. Verdict vocabulary

Use these four, and only these four, for a completed piece of work.

| Verdict | Means | Requires |
| --- | --- | --- |
| **PASS** | verified at the stated rungs, including appearance if appearance was in scope | the evidence exists |
| **CONDITIONAL PASS** | functionally correct; a named class of verification was not performed | the missing class is named |
| **FAIL** | a check failed, or a requirement is unmet | the failing check is named |
| **NOT VERIFIED** | no claim is made | honesty, and a list of what would be needed |

Do not use "looks good", "should be fine", "fully responsive", "accessible", or
"production ready" unless you performed the corresponding check.

---

## 4. The validation report

Every substantive task ends with this block, filled in.

```markdown
## Validation

| Claim | Evidence | Rung |
| --- | --- | --- |
| every attribute/value exists in juiceui 2.0.0 | parsed index.css, sha256 … | 3 |
| layout primitives are the intended ones | markup assertion / unit test | 3 |
| responsive collapse present | built stylesheet media assertions | 3 |
| markup reached the bundle | distinctive strings in built JS | 3 |
| appearance at 360/768/1280 px | — | 0 |

Verdict: CONDITIONAL PASS — structure and shipped CSS verified; no viewport rendered.

Not performed: browser rendering, computed styles, screenshots, axe/Lighthouse,
keyboard traversal, screen-reader announcements, contrast measurement.
```

### Why the table and not prose

A prose summary compresses four different kinds of evidence into one adjective. A
table cannot. It makes the missing row visible — which is the entire mechanism that
was absent in WE-B003.

---

## 5. Structural guards you should add

Visual decisions are decisions. Decisions can be guarded cheaply, so they do not
silently regress.

WE-B003's HR2 round added three layout-contract assertions after the fact:

| Guard | Asserts |
| --- | --- |
| nav grouping | the `<nav>` carries `space="end"` |
| form padding | the `<form>` carries an explicit padding preset |
| record rhythm | the list carries a gap and its children are `row` |

These are **not** visual tests. They are regression guards for the *decisions* that
were made after visual review. Cheap, and they fail loudly when someone "tidies up"
the markup.

### What to guard

| Guard | Example assertion |
| --- | --- |
| the primitive choice | the KPI band is `grid="3x1"`, not `stats` |
| the level of a distribution | `space` appears on the row, `gap` on the nav |
| explicit internal padding | a surfaced element has a padding attribute |
| semantic element retained | brand is an `a`, not a `p`; archive is a `button` |
| no forbidden attribute | `cta` does not appear on `nav` |
| responsive primitive present | the stylesheet contains the media rule relied on |

### What not to pretend

A guard on `space="end"` does **not** prove the header looks right. It proves nobody
removed the decision. Say that when you report it.

---

## 6. Asking for a visual review

When you cannot see the result, ask precisely. A vague request gets a vague answer.

| Ask | Why |
| --- | --- |
| header height at ≥1280 px, and whether brand and links sit on one line | the exact defect class HR1/HR2 hit |
| at 360 px: does anything overflow horizontally; are all links reachable | the two phone failure modes |
| do the KPI tiles share a baseline and equal widths | grid versus stats confusion |
| is any panel's content touching its border | the padding omission |
| are label/value pairs aligned, not pinned to opposite edges | `space` misuse |
| is the primary action visually distinct but subordinate | hierarchy |
| contrast of any custom chip or badge against its surface | the one thing source cannot tell you |

Number the asks. A reviewer answering "1 yes, 2 overflow at 360, 3 yes" is far more
useful than "looks okay".

---

## 7. Recording a human finding

When a person reports a visual problem, record it in a form that survives:

| Field | Content |
| --- | --- |
| Symptom | what is visible, in measurable terms where possible |
| Reproduction | viewport, route, which element |
| Root cause | the verified declaration responsible |
| Classification | library defect / incorrect usage / missing guidance / poor reasoning / missing validation |
| Fix | the attribute or composition change |
| Guard | the assertion that prevents recurrence |
| Still unverified | what remains unchecked |

### Classification discipline

Five categories. Only the first is a library bug. In the HR1 investigation, category
one was explicitly ruled out — `[cta]` behaved exactly as declared — and the defect
was incorrect usage plus missing guidance plus poor reasoning plus missing validation.

Getting this wrong in either direction is costly:

- Calling a misuse a library defect sends a false bug report upstream.
- Calling a library behaviour a misuse prevents the contract from ever being fixed.

When you cannot tell, the correct label is **REQUIRES INVESTIGATION**, with the
question stated. That is what J11–J14 are.

---

## 8. Checklist

- [ ] Both questions were asked: does it work, and is it any good.
- [ ] The evidence table is filled with rungs, not adjectives.
- [ ] The missing row is stated, not omitted.
- [ ] A verdict from the four-word vocabulary was chosen.
- [ ] Structural guards exist for decisions made after review.
- [ ] A visual review request is numbered and specific, if one is needed.
- [ ] No claim exceeds the rung actually reached.
