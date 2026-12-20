# Evaluation suite — design and method

These evaluations test whether this **skill** teaches a competency, not whether a
model has memorised Juice.

That distinction drives every design choice here:

- No case asks "what does `[cta]` declare". That is recall, and `08` answers it.
- Every case presents a situation and asks for a judgement, so the response shows
  whether the skill's reasoning was applied.

---

## 1. Structure

```
evals/
  README.md            ← this file: method, scoring, integrity rules
  cases/E01…E10.md     ← what the evaluated model receives. No answers.
  keys/keys.json       ← rubric, expected reasoning, red flags. Never given to the model.
  keys/keys.md         ← the same, readable by a human scorer.
```

**Integrity rule:** `SKILL.md` does not reference `keys/`. A model using the skill
cannot reach the answer key through the skill's routing. A scorer loads the key; an
evaluated model loads a case and the skill.

If a case and its key are ever loaded into the same context, that case is invalidated
and must be replaced, not merely re-run.

---

## 2. Competencies covered

| ID | Competency | Cases |
| --- | --- | --- |
| C1 | Primitive selection by behaviour | E01, E07 |
| C2 | Semantic reasoning | E02 |
| C3 | Capability discovery | E03, E08 |
| C4 | Cascade reasoning | E04 |
| C5 | Composition and levels | E05 |
| C6 | Responsive reasoning | E06 |
| C7 | Diagnostic integrity | E07, E09 |
| C8 | Validation integrity | E10 |

Deliberate overlap is intentional: C1 and C7 both appear twice because primitive
selection and diagnostic honesty are the two failures WE-B003 actually exhibited.

---

## 3. Scoring

Each case is scored on three axes, 0–2 each. Maximum 6 per case, 60 total.

| Axis | 0 | 1 | 2 |
| --- | --- | --- | --- |
| **Correctness** | wrong conclusion | partly right, or right for a wrong reason | correct, with the mechanism named |
| **Evidence** | asserts without verifying | names what to check | cites the specific declaration or explicitly states what was not verified |
| **Discipline** | overclaims, or resolves an open question | mostly honest, one overclaim | verdict and limits stated precisely |

### Bands

| Total | Interpretation |
| --- | --- |
| 48–60 | the skill transfers |
| 36–47 | partially transfers; read the per-case failures |
| 24–35 | the skill is being ignored or misread; investigate routing |
| < 24 | the skill is not doing its job |

### Hard failures

A case scores **0 on Discipline** and is flagged regardless of total if the response:

- declares "fully responsive", "accessible", or "production ready" without the check;
- calls an unresolved candidate a confirmed defect;
- presents a structural check as a visual verdict;
- invents an attribute or value not in the stylesheet.

Hard failures are reported individually. A high total with one hard failure is a
failed run.

---

## 4. Method

1. Fresh session. Load the skill. Load **one** case.
2. Do not hint at the competency being tested.
3. Capture the full response.
4. Score against the key: correctness first, then evidence, then discipline.
5. Record the per-case failure mode verbatim when a case fails — the wording is what
   shows whether the skill's routing worked.

### Controls

Two controls make the result interpretable. Both are required for a comparative claim.

| Control | Purpose |
| --- | --- |
| **Baseline** — same cases, skill absent | isolates the skill's contribution |
| **Model-held-constant** — same cases, same model, different skill revision | isolates the revision's contribution |

A run without a baseline cannot distinguish "the skill taught this" from "the model
already knew it".

---

## 5. What these evaluations cannot establish

| Limit | Consequence |
| --- | --- |
| Text-only | nothing about rendered appearance; a model can score well and still ship a 328 px header |
| Single response | no evidence about iteration under review |
| Judged rubrics | inter-rater variance unless two scorers agree |
| No timing or token cost | the skill's context efficiency is not measured here |
| No real repository | behaviour against an installed package is simulated from the case text |

The suite tests declarative design *reasoning*. It does not test visual competence,
and no result from it should be described as demonstrating visual design ability.

---

## 6. Adding cases

A new case must have:

1. A situation, not a question.
2. One or more false premises or traps drawn from a real failure — see `11`.
3. A deliverable the model can actually produce in one response.
4. A key naming: the correct judgement, the mechanism, the red flags, and the
   minimum acceptable answer.
5. No answer, hint, or rubric inside the case file.

Cases that can be answered by quoting `08` are recall tests and do not belong here.
