# Phase 6.2 — Visual and responsive validation

## 1. Method

- Ten routes reviewed as full pages, light and dark at 1440, and light at 390
  (`design/review/page-*`). The homepage additionally has 360/390/768/1024/1440/1920 in both themes
  (`design/review/home-*`) and per-section captures.
- Overflow measured programmatically at 360, 390, 768, 1024, 1440 and 1920 for all ten routes.
- The Phase 5.1 compositions were reviewed again after the Phase 6 fixes (nav control, error ink, code
  block focus) to confirm nothing regressed.
- No new creative redesign was undertaken. Phase 4 is the visual baseline.

## 2. Route-by-route composition

| Route | Composition | Opens with | Distinguishing device |
| --- | --- | --- | --- |
| `/` | editorial narrative | dark hero + isometric scene | citrus CTA band; principle index; Juice proof |
| `/ecosystem/` | atlas | reading-order strip + five layer bands | citrus spine on each band |
| `/products/` | catalogue | table, then eleven detail blocks | status badges and "what it is not" lines |
| `/webengine/` | specification | dark opening with a portrait sequence diagram | four stations, three artifacts, return path |
| `/research/` | laboratory index | dark masthead with R-numbers | two features + six field notes |
| `/journal/` | masthead | honest empty state + categories | the record that already exists |
| `/about/` | manifesto | large statement + "what we are" | six principle cards (2 rem padding) |
| `/developers/` | documentation | page index strip | install/use code pairs |
| `/contact/` | channels | four numbered blocks | no fabricated address |
| `/design/` | specimen sheet | palette with measured ratios | live components in both modes |

The pages no longer share one shape: three use a dark opening (home, webengine, research), two use a
page-header only, ecosystem uses a cover strip, developers uses an in-page index.

## 3. Responsive

| Width | Result |
| --- | --- |
| 360 | no overflow on any route; single column; nav collapses to the mobile toggle; tables stack |
| 390 | no overflow; hero copy precedes the illustration; theme control reachable in the sidebar |
| 768 | no overflow; grids move to two columns; the sequence diagram remains legible |
| 1024 | no overflow; the homepage scene's annotations are at their smallest readable size |
| 1440 | no overflow; full compositions |
| 1920 | no overflow; 1280 container with deliberate margins |

Line lengths stay within the intended measures (`page-header` 46 rem, article copy ~44 rem, lede 44 rem).
Code blocks scroll inside their column rather than pushing the page (the `min-width: 0` rule).

## 4. Known visual weaknesses, re-assessed

| Weakness | Status | Classification |
| --- | --- | --- |
| Hero diagram annotation size around 1024 | Still true: 9–13 px at a ~600 px figure. Legible in captures; small | Non-blocking improvement |
| Limited product identity differentiation | Six entries share one treatment; only symbols differ (no approved product identities) | Future creative development |
| Limited illustration variety | One scene, one sequence, 23 symbols; no editorial illustration for philosophy or journal | Future creative development |
| Journal content availability | Empty by design and honest | Blocked on content, not design |
| WebEngine diagram read as shipped behaviour | Mitigated: in-figure "intended sequence · scaffold at 0.3.0", stage caption, status panel | Non-blocking after mitigation |
| Footer brand mark on dark surfaces | Resolved in Phase 5.1 (surface-aware tokens); verified in both themes | — |

## 5. Theme consistency

Both themes were compared page by page. Surfaces step as designed; citrus is used as fill, rule or marker
and never as body text on light; the dark CTA band is the one loud moment. The new Phase 6 error ink
(light `#8F2F1E`, dark `#FF9B8A`) is visible in both modes.

## 6. What the visual review cannot establish

- Human preference. Phase 4 was accepted by the operator; **Phase 5 and 5.1 have not received a recorded
  human visual approval**. This document records that the pages meet the documented language, not that
  they are approved.
- Print, projection, or unusual colour profiles.
- Motion: the site has no scroll animation, so only focus/hover transitions apply.
