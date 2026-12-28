# CitrusWorx Commercial Toolkit

Reusable prompts, OpenCode commands, and specialist agents for running CitrusWorx's business, marketing, sales, and finance work. Start with a decision and the evidence behind it. Each workflow returns a usable artifact such as a media buy, a prioritized search backlog, a pipeline forecast, or a cash model.

## Start here

- **Any chat** — Copy a prompt from the [prompt library](PROMPTS.md) and attach the evidence required for that decision.
- **OpenCode v2** — Launch from the WebEngine project root and run a `cw-` command. Commands select their owning agent in the current session.
- **Codex CLI** — Launch from the same root and invoke a workflow with `$cw-media-buy` or another `$cw-…` skill. To use a specialist, ask Codex to delegate explicitly to a project agent such as `cw-finance`.
- **Claude Code** — Launch from the same root and run `/cw-media-buy` or another `/cw-…` skill. The skill runs in its named specialist’s context and returns the result. You can also ask Claude to use that subagent directly.
- **Recurring operations** — Use the [operating playbook](PLAYBOOK.md) for intake, metric definitions and review. Start the weekly review with `/cw-business-review` and give `/cw-decision-review` a material proposal plus its evidence for independent review, preferably in a fresh session.

Enter the product or entity, decision, audience or segment, timeframe, constraints, and authorized evidence after the command. These examples show the expected level of detail. Add or attach your actual sources before running them.

```text
/cw-seo-audit Juice docs | prioritize index coverage and duplicated intent | last 90 days | Search Console and crawl exports attached
/cw-media-buy KiwiPress package | WordPress developer audiences | USD 3,000 test cap including fees | qualified activation | quotes attached
/cw-cash CitrusWorx | as of the supplied bank date | 13 weeks in USD | receivable, payable, payroll and spend schedules attached
```

## Command directory

| Command | Deliverable | Example assignment |
| --- | --- | --- |
| [`/cw-business-review`](../../.opencode/commands/cw-business-review.md) | Prepare the weekly operating decisions across product, growth, sales, and cash. | KiwiPress &#124; this week versus last week &#124; attach product, funnel, CRM, and cash summaries |
| [`/cw-market-entry`](../../.opencode/commands/cw-market-entry.md) | Choose which market or customer segment deserves a pilot. | WebEngine &#124; compare agency and internal platform teams as candidate segments &#124; six weeks |
| [`/cw-positioning`](../../.opencode/commands/cw-positioning.md) | Turn verified capabilities into differentiated positioning and copy. | Juice &#124; frontend teams maintaining design systems &#124; docs and homepage &#124; attach reference URLs |
| [`/cw-launch`](../../.opencode/commands/cw-launch.md) | Produce a release-aware launch brief with claims, assets, owners, and decision gates. | KiwiPress &#124; choose package or app from the supplied release brief &#124; docs, demo, and outreach |
| [`/cw-promotion`](../../.opencode/commands/cw-promotion.md) | Design a promotion with eligibility, contribution, and a testable lift threshold. | Specify product, segment, baseline units and price, proposed incentive, variable cost, and cash cap |
| [`/cw-seo-audit`](../../.opencode/commands/cw-seo-audit.md) | Prioritize crawl, index, visibility, and conversion issues with reproducible checks. | Juice docs &#124; production URLs plus Search Console export &#124; last 90 days &#124; prioritize index coverage |
| [`/cw-seo-content`](../../.opencode/commands/cw-seo-content.md) | Map intent to existing pages and brief content with measurable value. | WebEngine &#124; developer setup and migration intent &#124; sitemap, docs, and query export |
| [`/cw-content-plan`](../../.opencode/commands/cw-content-plan.md) | Plan a content series with proof, distribution, and a measurable customer action. | Sig.js &#124; developers evaluating reactivity libraries &#124; four weeks &#124; one substantive asset per week |
| [`/cw-content-draft`](../../.opencode/commands/cw-content-draft.md) | Write a publishable-format draft grounded in CitrusWorx product evidence. | KiwiPress &#124; 90-second voice-over &#124; target WordPress developers &#124; attach release and demo links |
| [`/cw-media-buy`](../../.opencode/commands/cw-media-buy.md) | Choose paid placements and reconcile the test to its spending ceiling. | Specify product, market, conversion event, budget and currency, quotes or channel costs, and test dates |
| [`/cw-media-review`](../../.opencode/commands/cw-media-review.md) | Choose which campaigns to pause, repair, hold, or increase. | Attach campaign, analytics and billing exports &#124; use a mature conversion window &#124; specify approved cap |
| [`/cw-acquisition`](../../.opencode/commands/cw-acquisition.md) | Find the limiting funnel stage and plan a measurable acquisition test. | Specify product and funnel stages &#124; attach cohort counts, spend, activation events, and conversion windows |
| [`/cw-lifecycle`](../../.opencode/commands/cw-lifecycle.md) | Create an activation, retention, or win-back sequence with trigger rules. | Specify product, activation milestone, cohort, event availability, consent basis, and channel |
| [`/cw-pipeline`](../../.opencode/commands/cw-pipeline.md) | Triage deals and reconcile sales forecast categories to pipeline evidence. | Specify team, quarter, stage rules and forecast target &#124; attach CRM snapshot with recent activity |
| [`/cw-outreach`](../../.opencode/commands/cw-outreach.md) | Draft verified account outreach and a discovery plan with clear qualification. | Specify target account or segment, use case, public context, product proof, and requested channels |
| [`/cw-partnerships`](../../.opencode/commands/cw-partnerships.md) | Evaluate a partner and design a bounded co-marketing or channel pilot. | Specify partner candidates, overlap evidence, contribution from each side, and desired outcome |
| [`/cw-measurement`](../../.opencode/commands/cw-measurement.md) | Specify metrics and reconcile marketing, sales, product and billing data. | Specify funnel and reporting systems &#124; attach sample source rows, event history, and definitions |
| [`/cw-cash`](../../.opencode/commands/cw-cash.md) | Identify shortfalls and timing risks with a weekly direct cash forecast. | Specify entity, currency, as-of date, unrestricted cash, receivables, payables, and committed spend |
| [`/cw-forecast`](../../.opencode/commands/cw-forecast.md) | Build a driver model for revenue, margin, and spend decisions. | Specify product and entities, time horizon, monthly actuals, forecast drivers, and budget |
| [`/cw-pricing`](../../.opencode/commands/cw-pricing.md) | Evaluate price or package changes against contribution, conversion, and retention. | Specify product, current plans, cohort data, revenue, direct and variable costs, and CAC inputs |
| [`/cw-investment`](../../.opencode/commands/cw-investment.md) | Weigh strategic spend, build versus buy, or financing against cash and return. | Specify proposed commitment, alternatives, cash flows, horizon, hurdle rate and liquidity constraints |
| [`/cw-decision-review`](../../.opencode/commands/cw-decision-review.md) | Check the evidence, math, and downside before committing spend or publishing claims. | Attach the proposal and source material &#124; state approval decision, date, and spend or claim at issue |

## Specialist agents

Select an agent directly when the task needs sustained work in its domain. Use the command for a defined output.

| Agent | Ownership |
| --- | --- |
| [Commercial strategy lead](../../.opencode/agents/cw-commercial.md) | Own portfolio choices, market entry, and the weekly operating review. |
| [Product marketing lead](../../.opencode/agents/cw-product-marketing.md) | Own positioning, launches, offers, and promotion economics. |
| [SEO strategist](../../.opencode/agents/cw-seo.md) | Own technical SEO, search opportunity, and evidence-led content briefs. |
| [Content marketing lead](../../.opencode/agents/cw-content.md) | Own editorial programs, proof gathering, and channel-ready drafts. |
| [Paid media planner](../../.opencode/agents/cw-paid-media.md) | Own media plans, placement evaluation, and spend diagnostics. |
| [Growth and lifecycle lead](../../.opencode/agents/cw-growth.md) | Own customer acquisition, activation, retention, and experiments. |
| [Sales and partnerships lead](../../.opencode/agents/cw-sales.md) | Own qualification, pipeline decisions, outreach drafts, and partner pilots. |
| [Revenue operations analyst](../../.opencode/agents/cw-revenue-ops.md) | Own event definitions, attribution, reconciliation, and reporting QA. |
| [Corporate finance and FP&A analyst](../../.opencode/agents/cw-finance.md) | Own cash forecasts, operating models, pricing economics, and capital decisions. |
| [Commercial decision reviewer](../../.opencode/agents/cw-reviewer.md) | Independently check business, campaign, sales, and finance recommendations. |

The OpenCode profiles are for analysis and drafts in chat. Their permissions allow reading, search and public research, and ask before accessing files outside the active location. External sends, live changes and spend require action from the responsible owner. [OpenCode agents](https://opencode.ai/docs/agents/) · [Commands](https://opencode.ai/docs/commands/) · [Permissions](https://opencode.ai/docs/permissions/)
