# Phase 6 — Closure and release readiness

## 1. Workstream results

| Workstream | Result |
| --- | --- |
| 6.0 Initialisation and Phase 5 closure | Complete — instructions and skills loaded, decisions recorded, baseline hashed (`phase-6-baseline.md`, `decisions.md`, `phase-5-closure.md`) |
| 6.1 Architecture and declarative compliance | Complete — `phase-6-architecture-audit.md`; manifest gap found and fixed |
| 6.2 Visual, responsive, design system | Complete — `phase-6-visual-responsive.md`; axe and overflow clean |
| 6.3 Accessibility and browsers | Complete — `phase-6-accessibility.md`; Chromium, Firefox, WebKit all pass |
| 6.4 Performance and stylesheet | Complete — `phase-6-performance.md`; slow-4G LCP misses target |
| 6.5 Content, SEO, security, reliability | Complete — `phase-6-content-seo-security.md` |
| 6.6 Controlled remediation | Complete — ten corrections, all re-verified |
| 6.7 Readiness | This document |

## 2. Remediations applied in Phase 6

All were reproduced, classified, fixed at application level, and re-verified. No shared library, generator
or skill was touched.

| # | Defect | Evidence | Correction |
| --- | --- | --- | --- |
| 1 | Scrollable code block not keyboard focusable (`/`, both themes) | axe `scrollable-region-focusable` | `tabindex="0"` + `aria-label` on the `<pre>` |
| 2 | On-surface link ink overrode button ink (`/webengine/` dark) | axe `color-contrast` | on-surface link rules scoped with `:not([btn])` |
| 3 | Error ink near-black on dark surfaces (`/design/` dark) | axe `color-contrast`; theme binding | error ink overridden per theme (F-31) |
| 4 | No theme control at ≤960 px | cross-browser script could not click a visible toggle | second toggle in the mobile sidebar, revealed by the same island |
| 5 | Workspace versions shown as the installable version | npm registry read; five packages differ | `npmVersion` in the register, both versions on the catalogue and developers pages, check added |
| 6 | Application manifest missing | deliverable list vs repository | `design/webengine.yaml` created as an application record |
| 7 | VISION check false-positive on "registry" | content check failure | copy reworded; limitation recorded |
| 8 | Nav sidebar and primary landmark both labelled "Primary" | phase 5 reviewer observation | sidebar labelled "Primary, mobile" |
| 9 | Design page shipped a duplicate theme toggle | phase 5 reviewer | removed |
| 10 | About cards had no internal padding | measured 0 → 16 → 32 px | `padding="comfortable"`; root cause documented as application composition |

Not remediated, by scope: the Juice stylesheet strategy (investigation, F-32), nav/footer generation from
the route table (recommendation), `data-specimen` reduction (accepted deviation), slow-4G LCP (needs a
library-level change).

## 3. Validation summary

```text
tsc --noEmit                        clean
vite build                          clean (11 HTML entries)
check-content                       passed: 10 pages, 11 catalogue entries, 8 research
                                    directions, 27 links/fragments, nav/footer contract
theme drift + contrast              passed, both themes
structural audit                    10 pages × 9 checks + homepage keyboard/no-JS
axe-core 4.10.2                     0 violations, 10 pages × light + dark
cross-browser                       Chromium 147, Firefox 148, WebKit 26.4 — 24/24 checks
overflow 360–1920                   none on any route
no-JavaScript                       all routes render with content and theme
font-blocked render                 content intact, no overflow, fallback stack applies
build reproducibility               two builds, 2,037 files, byte-identical
```

Performance (Chromium, localhost): CSS 264.1 kB gzip / 117.4 kB Brotli; JS 44.8 kB gzip; 8 requests;
398.9 kB first load; cold LCP 520 ms average; CLS 0.0097–0.0115; **slow 4G LCP 2,824 ms**; INP not
measured.

## 4. Release readiness matrix

### Engineering readiness — **PASS with conditions**

| Criterion | Verdict | Evidence |
| --- | --- | --- |
| Architecture and boundaries | PASS | `phase-6-architecture-audit.md` |
| Declarative compliance | PASS | 136 attributes, 88 Juice, 0 classes, 0 inline styles |
| Build and reproducibility | PASS | byte-identical rebuilds |
| Content verification | PASS | checks + registry comparison |
| Performance targets | **CONDITIONAL** | LCP passes locally, misses on emulated slow 4G; INP untested |
| Accessibility (automated + structural) | PASS | axe 0, structural 10/10 |
| Accessibility (manual SR, zoom, forced colours) | **NOT TESTED** | §accessibility 6 |
| Cross-browser | PASS | 24/24 |
| Reliability / progressive enhancement | PASS | direct loads, no-JS, fallback fonts |
| Security (application surface) | PASS | static, no secrets, no third-party scripts; advisories not reachable |

**Conditions:** INP must be measured on a representative profile; manual accessibility passes must be run;
the host must serve `404.html` and the recommended headers; the slow-4G LCP gap is accepted or addressed by
a Juice capability decision.

### Publication readiness — **BLOCKED**

| Item | State |
| --- | --- |
| Brand mark | provisional (Proposal A); approval outstanding |
| Contact channel (D4) | none; page is truthful but offers only GitHub |
| Font entitlement (D7) | unrecorded; third-party requests carry a privacy consideration |
| Journal content | none; model documented, no article |
| Design route (D6) | approved public and validated |

### Deployment readiness — **BLOCKED**

| Item | State |
| --- | --- |
| Hosting provider (D8) | undecided |
| Infrastructure, DNS, TLS | none; nothing provisioned |
| 404 configuration | host must map unknown paths to `404.html` |
| Security headers / CSP | defined as a recommendation, not configured |
| Rollback and operational runbook | not written (Phase 7) |

**Do not conflate:** the application is engineering-ready with conditions; it is not publishable and not
deployable.

## 5. Remaining defects and findings

| Item | Class | Disposition |
| --- | --- | --- |
| Slow-4G LCP 2.82 s vs 2.5 s target | Performance / library capability | BLOCKED on F-32 decision |
| INP unmeasured | Validation gap | NOT TESTED |
| Manual screen-reader, zoom, forced colours | Validation gap | NOT TESTED |
| F-31 error ink (generator binding) | Library defect | Mitigated in app; report upstream |
| F-32 monolithic stylesheet | Library limitation | DEFERRED (investigation) |
| Hero annotation size at 1024 | Non-blocking improvement | DEFERRED |
| Product identity differentiation, illustration variety | Future creative development / Track C input | DEFERRED |
| Journal empty | Content | BLOCKED on content |
| Nav/footer hand-authored duplication | Architecture improvement | DEFERRED |
| `data-specimen` × 26 | Accepted deviation | RECORDED |
| VISION word-boundary false positive | Tooling limitation | RECORDED |
| 404 body served by host, not by preview | Host configuration | DEFERRED to Phase 7 |

## 6. Proposed Git checkpoint (not executed)

Staging would include, and only include:

```text
.gitignore
apps/citrusworx/design/**        (sources, scripts, brand, manifest)
apps/citrusworx/docs/**
apps/citrusworx/front/**         (pages, partials, src, scripts, public, config; dist ignored)
docs/engineering/HANDOFF.md
```

Excluded: `libraries/**`, `apps/**` other than citrusworx, `yarn.lock`, `.env*`, `design/review/**`
(evidence is regenerable and git-ignored).

Proposed message:

```text
feat(citrusworx): site, theme and Phase 6 validation

Static multi-page site with an app-owned Juice theme (light and dark),
ten routes plus 404 and an OG card, verified product register with content
and link checks, and the Phase 6 validation records.

Validation: tsc, build, content check, theme drift/contrast, structural
accessibility audit, axe (0 violations, 10 pages x 2 themes), Chromium/
Firefox/WebKit matrix, reproducible build (2,037 files byte-identical).

Open: brand mark, contact channel, font entitlement, hosting.
```

**No commit, stage, stash or reset was performed.** Awaiting explicit approval.

## 7. Disclosure

**Not performed**

- Lighthouse (not installed); no Lighthouse score is claimed.
- INP / interaction traces.
- Physical-device testing (engines are Playwright builds).
- Screen-reader, 200 % zoom, forced-colours sessions.
- A clean install in an isolated clone (would rewrite `yarn.lock`); reproducibility was demonstrated by
  two builds from the same tree instead.

**Tools unavailable or not used**

- axe-core was loaded from the jsDelivr CDN (version pinned) because it is not a dependency of the repo.
- No hosting environment existed to test headers, compression or 404 mapping.

**Decisions taken without explicit guidance**

- Error ink colours (`#8F2F1E` / `#FF9B8A`) chosen and measured; recorded as F-31 mitigation.
- Showing both workspace and npm versions, with the registry read dated.
- Adding the mobile theme toggle to the sidebar rather than restructuring the header.
- Creating the manifest file the deliverable list required.

**Deviations from plan**

- Package scripts were invoked with `npx` rather than `yarn workspace` to avoid rewriting `yarn.lock`.
- The Phase 5 reviewer used a general code-review subagent rather than the specialised reviewer role; Phase
  6 remediation was not independently verified (self-verified with reproducible checks).

**Unverified assumptions**

- That the npm versions read on 2026-12-15 remain current at publication.
- That Korolev's Adobe kit covers this domain (D7).
- That the intended host will support the recommended headers and 404 mapping.

**Remaining risks**

- A provisional mark could ship if the brand decision is not made before publication.
- The contact page may be seen as unhelpful until D4 is answered.
- Slow mobile connections may exceed the LCP target until the stylesheet strategy changes.
- The site's claims depend on repository state; a stale register would misdescribe a package.

## 8. Recommended next actions

1. Human review of this phase and the Phase 5.1 visuals.
2. Decide the brand mark; answer D4 and D7; choose hosting (D8).
3. Phase 7: deployment configuration, headers, 404 mapping, rollback and runbook — after approval.
4. Raise F-31 and F-32 with the Juice maintainers; decide whether a capability-aware stylesheet is worth a
   library change.
5. Phase 8 retrospective and the operational skill evaluation.

**Phase 6 stops here. Phase 7 is not authorised.**
