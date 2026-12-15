# WebEngine methodology retrospective — Phases 0–6

Interim retrospective. It evaluates the method as used, not the libraries' quality.

## 1. What held

| Element | Evidence |
| --- | --- |
| **Architecture first** | The static-MPA decision (Phase 1) survived five phases without rework. No library was added to "use the ecosystem"; the site depends on Juice and two Sig islands |
| **Declarative discipline** | 0 classes, 0 inline styles, 88 Juice attributes, all verified against the installed stylesheet |
| **Content traceability** | Every product claim maps to a `package.json` and that package's docs; checks enforce catalogue blocks, research coverage and publication classes |
| **Theme as a product** | One YAML source per mode, generated output, drift check, contrast and ladder checks. The generator's limits (no variants, no radius tokens) were worked around in a bounded extension, not in the library |
| **Evidence discipline** | Baseline hashes, screenshots, axe JSON, measurements, byte-identical rebuilds. Each phase left a record and a check behind |
| **Human gates** | Phase 4 was rejected on sight and the rejection was recorded; deferred decisions are tracked as release conditions rather than quietly resolved |

## 2. What did not hold

| Failure | Evidence | Cause |
| --- | --- | --- |
| **Visual quality was not gated** | Phase 4 passed every check and was rejected | No composition plan, no mandatory visual self-review, no creative reviewer |
| **Public copy carried engineering language** | repository paths, "stubs", fabrication rationale on the site | Verification pressure leaked into the wrong layer |
| **Cross-page claim consistency was unchecked** | Scaffold vs "In development" | Checks were per-page or per-field, not per-claim |
| **Responsive utility reachability was unchecked** | theme control absent ≤ 960 px | The browser matrix did not test interaction, only layout |
| **Version claims conflated sources** | workspace vs npm versions | No registry step in the pipeline |
| **The reviewer and the implementer were the same agent in Phase 6** | this phase | No specialised delegation; self-verification disclosed |

## 3. The methodology's strongest idea

**Turn every finding into a check.** Each review round added one: link fragments, per-entry catalogue
blocks, nav/footer contract, journal model, meta-description equality, duplicate ids. The later phases
found fewer regressions than the earlier ones, and the same class of defect did not recur. That is the
mechanism worth preserving.

## 4. The methodology's weakest idea

**Assuming that tests measure the product.** They measure the parts. A site can be correct and still fail
at its purpose; a review that only re-runs tests cannot see it. The two failures that mattered most —
creative quality and public copy — were found by a human reading the page.

## 5. Same-agent review, disclosed

Phase 6 findings, remediation and verification were performed in one pass. The checks are reproducible and
independent of the agent, but the judgement of *what to fix* and *whether the fix is good* was not
independent. Phase 5 had a separate code reviewer; Phase 6 did not. No claim of independent verification is
made.

## 6. Opportunities (no instructions changed)

1. **Two missing checks**: claim consistency across pages, and utility reachability at 390 px. Both are
   cheap and both would have caught real defects.
2. **A mandatory visual pass** with screenshots open, recorded as findings, before any human gate.
3. **A copy pass** against audience, separate from content verification.
4. **A role record per phase** (who implemented, who reviewed) in the handoff, so "reviewed" is never
   ambiguous.
5. **Registry comparison** as a build step where public packages are described.
6. **A page-introduction primitive** and **nav paint scoping** would remove two recurring application
   workarounds (F-28, F-30) — proposals for the library, not for this app.

## 7. Verdict on the method as used

The method produced a site that is architecturally sound, declarative, accessible to the limit of local
automation, reproducible and honestly documented. It did not, by itself, produce a distinctive website;
that required a second creative pass and human rejection to surface. The method is a strong correctness
method and an incomplete quality method. Track C is the proposed answer to the second half; Track D to the
performance cost of the first.

## 8. Limits

- One application, one implementing model, one reviewer, three review rounds.
- No controlled comparison with another method or model.
- The creative outcome is judged by humans; this retrospective records process evidence, not taste.
