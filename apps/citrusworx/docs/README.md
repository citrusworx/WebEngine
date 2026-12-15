# CitrusWorx website — engineering records

Record of decisions, evidence and open questions for `apps/citrusworx`.
Current status: **Phase 6.1 complete — engineering ready with conditions; publication and deployment blocked; visual approval outstanding.**

## Records, in order

| File | What it holds |
| --- | --- |
| `phase-0-initialization.md` | Discovered skills and versions, verified capabilities, measured constraints, product register, blockers |
| `phase-1-architecture-proposal.md` | Requirements, IA, static-MPA decision, technology selection, structure, validation plan |
| `phase-2-creative-implementation-plan.md` | Palette measurements, typography mechanics, theme architecture, composition plan |
| `phase-3-application-foundation.md` | Vite MPA, partials plugin, SEO, mode resolver, build measurements |
| `phase-4-homepage.md` | Homepage sections, shared-source Juice demo, first visual pass |
| `phase-4-remediation.md` | First creative remediation: copy, graphic system, ecosystem recast |
| `phase-4-closure.md` | Final refinement V-01…V-07, validation, closure record |
| `phase-5-supporting-pages.md` | Nine supporting pages, 404 and OG image; per-page composition, checks, deviations |
| `phase-5.1-creative-remediation.md` | Atlas, WebEngine sequence, research index, journal model, About padding diagnosis |
| `phase-5-closure.md` | Consolidated Phase 5 closure |
| `phase-6-baseline.md` | Hashes, versions, commands, route inventory |
| `phase-6-architecture-audit.md` | Boundaries, build, declarative audit |
| `phase-6-visual-responsive.md` | Route compositions, responsive matrix, known weaknesses |
| `phase-6-accessibility.md` | Axe, structural audit, cross-browser |
| `phase-6-performance.md` | Measurements and stylesheet investigation |
| `phase-6-content-seo-security.md` | Claims, discovery, security, reliability, reproducibility |
| `phase-6-closure.md` | Remediation record, readiness matrix, checkpoint, disclosure |
| `agent-competency-findings.md` | Who did what, and what each review caught |
| `decisions.md` | Human decision register, including publication classification |
| `phase-6.1-manual-validation.md` | Keyboard, zoom, reflow, forced colours, reduced motion, interaction latency |
| `phase-6.1-visual-review-package.md` | Review package and approval status |
| `j15-native-element-handoff.md` | Native-element and cascade findings for J15 |
| `track-c-creative-design-intelligence.md` | Proposed creative track |
| `track-d-capability-aware-generation.md` | Proposed stylesheet research track |
| `phase-6.1-retrospective.md` | Phases 0-6 methodology retrospective |
| `phase-6.1-closure.md` | Final closure, readiness, checkpoint, disclosure |
| `content/journal-articles.md` | Journal entry shape and rendering plan (no content yet) |
| `design-competency-findings.md` | Why the creative deficiencies happened; what Juice could and could not support |
| `webengine-workflow-research.md` | Why technical validation did not predict creative quality; responsibility recommendations |
| `capability-findings.md` | F-01…F-27, with evidence, severity, workaround and proposed action |
| `baseline/phase-4/` | Frozen pre-remediation sources and hashes |

Screenshots live in `design/review/` (git-ignored, regenerable).
`design/review/baseline-phase-4/` holds the pre-remediation set.

## Regenerating evidence

```bash
yarn workspace @citrusworx/citrusworx-front dev        # http://localhost:5173
yarn workspace @citrusworx/citrusworx-front theme:check
yarn workspace @citrusworx/citrusworx-front theme:verify
yarn workspace @citrusworx/citrusworx-front build
node design/shoot-home.mjs http://127.0.0.1:5173/ home
node design/shoot-pages.mjs http://127.0.0.1:5173/
node design/og.mjs http://127.0.0.1:5173
node design/audit.mjs http://127.0.0.1:5173/
node design/measure.mjs http://127.0.0.1:4173/          # against a preview server
```

## What Phase 7 owes this baseline

Phase 7 must configure hosting, headers, 404 mapping and rollback, and must not deploy until D8,
D4, D7 and the brand mark are decided. The visual system is the contract: index rules, section
markers, the symbol set and the spine motif should not be re-litigated without a review.
