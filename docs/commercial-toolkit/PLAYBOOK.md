# Commercial operating playbook

## Start from the decision

Use this intake in OpenCode or a chat. Fill what you have and mark the rest as unknown.

```text
Product, surface, or reporting entity:
Decision or deliverable:
Decision owner and date:
Customer segment and market:
Period, time zone, and currency:
Goal, baseline, and decision threshold:
Budget, cash floor, people, or release constraints:
Evidence with source dates and access:
```

Use the release or sales motion specific to the task. A library install, an activated trial, a qualified sales opportunity, and a new paying customer are distinct milestones. Agree which one the work should improve before choosing channels or comparing costs.

## Source the work

| Question | Start with | Cross-check |
| --- | --- | --- |
| What can we claim today? | Product docs, the exact release, feature availability and test evidence | Run the example or inspect the current user-facing flow. Record where the claim applies. |
| What is search demand? | Search Console query and URL data, page inventory and crawl results | Use current search results and direct URL checks for sampled findings. |
| What did acquisition cost? | Media invoices, ad exports, tagged events and booked or paid outcome records | Reconcile time windows, fees, currencies, refunds and duplicate credit. |
| What moved pipeline? | Dated CRM snapshot, stage definitions and recent opportunity activity | Reconcile bookings with the relevant ordering system and compare aging with historical performance. |
| What changed cash or margin? | Bank and ledger actuals, collections, payables, payroll and committed spend | Confirm settlement dates, cost inclusions and whether cash is unrestricted. |

When working in the CitrusWorx repo, useful starting points include `docs/juice/juice-getting-started.md` for Juice, `docs/sigjs/release-checklist.md` for Sig.js release checks, `docs/webengine/README.md` for WebEngine, and `packages/kiwipress/README.md` and `apps/kiwipress/README.md` for their respective KiwiPress surfaces. Verify product availability, package versions, prices, and dates against current evidence for the specific surface. Keep performance exports and internal commercial terms in authorized workspaces.

## Use consistent metric definitions

Make the numerator, denominator, cohort, window, and source visible. Compare mature cohorts over equivalent windows and record where segments or sources overlap.

| Metric | Working definition |
| --- | --- |
| Activation rate | Eligible users or accounts that complete the agreed product milestone within the stated window divided by eligible users or accounts entering the cohort. |
| Paid media CAC | Media spend divided by new paying customers associated with that spend under the stated attribution rule. If the denominator is leads, trials, or activations, label the metric by that outcome. |
| Blended CAC | Included acquisition costs divided by new paying customers in the matched window. Document which sales, marketing, partner, and labor costs are included. |
| Contribution | Net revenue less the explicitly included variable costs. State whether acquisition cost is included to keep comparisons consistent. |
| CAC payback | The point when cumulative contribution before acquisition cost for a new-customer cohort covers that cohort’s acquisition cost. Label horizon-limited observations and forecast assumptions. |
| Opportunity win rate | Closed-won opportunities divided by opportunities closed won or lost for the same cohort or period, following the stated CRM rules. |
| Ending cash | Beginning unrestricted cash plus settled inflows less settled outflows for the period. Separate financing availability and restricted cash. |
| Incremental lift | The measured difference versus a credible comparison adjusted for exposure or cohort size. Track platform-attributed outcomes alongside it when available. |

## Run a decision from brief through review

1. **Frame the decision.** The owner defines the action, deadline, constraints, and evidence. Use `/cw-market-entry` for a segment choice or `/cw-business-review` for the weekly portfolio view.
2. **Build the artifact.** Run the relevant specialist command. Include the comparison baseline, measurement plan, and conditions that would change the recommendation. Use `/cw-measurement` to settle event definitions or reconcile competing data sources.
3. **Check economics and readiness.** Use `/cw-cash`, `/cw-pricing`, or `/cw-investment` where cash, pricing or a commitment affects the outcome. Hand the proposal and its original sources to `/cw-decision-review` for a fresh disposition.
4. **Close the loop.** The decision owner records what was approved, the start date, the measured outcome, and the next action. Bring the result into `/cw-business-review` at the next checkpoint.

| Common decision | Suggested sequence |
| --- | --- |
| Launch a developer product | `/cw-positioning` → `/cw-launch` → `/cw-content-draft` → `/cw-decision-review` |
| Improve organic discovery | `/cw-seo-audit` → `/cw-seo-content` → `/cw-content-plan` |
| Fund a paid acquisition test | `/cw-acquisition` → `/cw-media-buy` → `/cw-decision-review` → `/cw-media-review` |
| Fix weak conversion from trial to activation | `/cw-acquisition` → `/cw-lifecycle` → `/cw-measurement` as needed |
| Make a discount or bundle decision | `/cw-promotion` → `/cw-pricing` → `/cw-decision-review` |
| Review a new sales route | `/cw-market-entry` → `/cw-outreach` or `/cw-partnerships` → `/cw-pipeline` once opportunities exist |
| Commit to an investment | `/cw-forecast` and `/cw-cash` → `/cw-investment` → `/cw-decision-review` |

### Decision handoff

Copy this into the reviewer’s assignment along with the proposal and underlying evidence.

```text
Decision requested and owner:
Recommendation and alternatives:
Baseline and relevant source dates:
Assumptions, unit definitions, and calculations:
Downside, deadline, and cash or spend exposure:
Operational readiness and unresolved issues:
Success threshold, stop rule, and readout date:
Original source files or links:
```

## Worked decision example

This promotion scenario uses fictional USD figures. Feed the inputs into `/cw-promotion`, then ask `/cw-decision-review` to recompute the break-even point. Over the same period, baseline sales are 100 units at $60, variable cost is $18 per unit, and the offer reduces price to $48. Assume all baseline units redeem the offer and fixed campaign cost is $600. Ignore additional refund or retention effects for this example.

| Calculation | Result |
| --- | --- |
| Baseline contribution | 100 × ($60 − $18) = $4,200 |
| Contribution lost on baseline sales | 100 × ($60 − $48) = $1,200 |
| Contribution per incremental unit | $48 − $18 = $30 |
| Break-even incremental units | ($1,200 + $600) ÷ $30 = 60 |
| Contribution at 160 total units | 160 × ($48 − $18) − $600 = $4,200 |

If the offer moves only 140 units, contribution is $3,600, which is $600 below baseline. A comparison group or another credible baseline is needed to estimate how many orders the campaign generated. The reviewer should check the assumption that all baseline sales take the offer and that capacity and unit cost hold as volume rises.
