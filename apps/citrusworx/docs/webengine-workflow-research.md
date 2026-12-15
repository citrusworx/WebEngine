# WebEngine workflow research finding
## Technical validation and creative quality are different gates

Two implementations of the same homepage exist in this repository's history:

| | Phase 4 original (baseline) | Revised creative implementation |
| --- | --- | --- |
| Evidence | `docs/baseline/phase-4/`, `design/review/baseline-phase-4/` | current `front/`, `design/review/` |
| Verdict | technically accepted; **not** creatively accepted | accepted as the foundation |

The original passed every check the workflow had:

```text
tsc, production build, content verification, theme drift, contrast, structural accessibility,
no-JavaScript rendering, responsive overflow, no horizontal scroll at six widths
```

It was still rejected on sight as "an engineering whitepaper." That is the central finding: **the
workflow measured correctness and could not see quality.** Every gate was green while the site failed
at its purpose.

---

## 1. Where the two implementations diverged

| Dimension | Original | Revised | What decided it |
| --- | --- | --- | --- |
| Technical correctness | correct | correct | unchanged — this dimension did not distinguish them |
| Functional completeness | complete for the brief | complete | unchanged |
| Declarative compliance | good | good | the original was not a Juice failure |
| Accessibility | 18/18 structural | 18/18 structural | unchanged; the original was not inaccessible |
| Responsive correctness | no overflow | no overflow | unchanged |
| **Visual correctness** | correct but sparse: a four-line hero, a table, three cards | composed: isometric scene, symbol system, flagship spread, ruled timeline | visual composition judgement, not validation |
| **Creative quality** | none of the graphics were original; nothing memorable | an identifiable graphic language and a memorable hero | art direction and illustration work |
| **Brand coherence** | brand present as palette only; wordmark invisible on the footer | brand present as motif, mark, marker, spine | identity decisions expressed in components |
| **Public communication** | verification prose leaked into marketing copy | claims and status only | editorial judgement applied to copy |

The distinguishing dimensions are the last four. None of them is measured by the automated suite. All
of them were measured by a human looking at screenshots.

---

## 2. Why the original passed and still failed

1. **Checks answer questions of the form "is this broken?"** They do not answer "is this good?" A page
   with no overflow, valid attributes and passing contrast can be entirely unmemorable.
2. **The workflow's evidence was structural.** Attribute inventories, DOM audits and token ratios
   describe the parts. Composition is a property of the whole.
3. **The first brief's language was easy to satisfy literally.** "Engineered rather than decorated,"
   "restraint," "no unnecessary complexity" were implemented as fewer graphics, smaller type, more
   prose. The same words also support a designed, deliberate site; the difference is judgement.
4. **Verification pressure shaped the copy.** Because claims had to be traceable, the page explained
   its own evidence rules to visitors. Correctness leaked into the wrong layer.
5. **No artifact forced a visual decision.** There was no composition plan, no illustration system, no
   section-level art direction — so the default (header, paragraph, card grid, footer) won by inertia.

---

## 3. Responsibilities the workflow does not currently assign

The evidence supports three distinct responsibilities that were collapsed into "implement the brief":

**Creative direction.** Deciding the narrative, the composition grammar, the graphic language, and what
each section must make a visitor feel and understand. Output: a composition plan per section and a
reusable graphic grammar, before markup.

**Design implementation.** Turning that plan into declarative markup, symbols and theme work — the part
the Juice Developer skill genuinely governs. Output: the page, with a visual pass at real viewports.

**Independent creative review.** Someone other than the implementer judging the rendered result against
the direction, with the authority to reject it. Output: findings like V-01…V-07 with severities.

Today the same agent performs all three. That is why the first submission could pass its own tests: the
reviewer and the implementer shared the same blind spot.

---

## 4. What would have prevented it

Cheap, evidence-backed measures, in order of effect:

1. **A composition plan before implementation.** One paragraph per section saying what kind of
   composition it is (spread, index, diagram, band), what the visitor should notice first, and what
   original graphic it carries. The original had none; the remediation brief effectively supplied one.
2. **A required visual self-review with the screenshots open.** Not "screenshots captured" but "the
   screenshots were read and three defects were listed." The baseline screenshots contained the
   evidence of every creative failure — the four-line headline and the paper block behind headers were
   visible before any reviewer saw them.
3. **A graphic asset inventory as a deliverable.** If the brief requires visual identity, the deliverable
   list should require assets: hero illustration, symbol set, rule system. Assets cannot be satisfied by
   prose.
4. **Separation of public copy from engineering records.** The verification register belongs in
   `docs/`, not in the hero. A copy pass with an explicit audience would have caught it.
5. **An explicit "distinctiveness" criterion in review**, phrased as a question a human answers:
   "Would a visitor remember this page tomorrow? What is the one image or composition they would
   describe?" Neither implementation was reviewed against that before the human gate.

---

## 5. Recommendations (not executed)

- Represent **creative direction** and **creative review** as named responsibilities in the workflow,
  with their own deliverables and gates, distinct from implementation and from technical validation.
- Require a **composition plan** and a **graphic asset list** for any public-facing application.
- Make **visual review of rendered screenshots** a mandatory step performed before the human gate, with
  findings recorded — not a screenshot capture step counted as done.
- Keep engineering verification in records; require public copy review against audience and message.
- Do **not** treat a passing suite as evidence of design quality in any report, gate, or summary.

## 6. Limits of this finding

- One application, one model, one reviewer, two iterations. This is a case study, not a controlled
  comparison.
- The improvement cannot be attributed to any single change: direction, illustrations, copy and spacing
  moved together.
- No measurement of creative quality exists; the judgement is human and therefore contestable.
- No workflow files, skills or gates were modified. This document records evidence and recommendations
  only.
