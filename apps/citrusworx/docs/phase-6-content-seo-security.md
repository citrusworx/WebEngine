# Phase 6 — Content integrity, SEO, security, reliability

## 1. Content integrity

**Publication classes** are unchanged and enforced: `PRODUCTS` (7), `SUPPORTING` (4), `RESEARCH` (8),
`VISION` (12 names permitted only in research/planned regions). `check-content.mjs` verifies catalogue
blocks, research coverage, placement, links, fragments, nav/footer contract and journal shape.

**Version finding (fixed).** The site published workspace versions as if they were what a visitor
installs. Published npm versions were read on 2026-12-15 and differ for five packages:

| Package | Workspace | npm |
| --- | --- | --- |
| WebEngine | 0.3.0 | 0.3.2 |
| Seltzer | 0.11.0 | 0.12.1 |
| Nectarine | 0.6.0 | 0.8.0 |
| KiwiPress | 0.5.0 | 1.0.2 |
| Sugar | 0.3.2 | 0.3.1 |

The catalogue now shows the npm version beside the workspace version, the intro states that versions are
workspace versions with npm noted where different (checked 2026-12-15), and the developers page lists
the npm versions it links to. The register carries `npmVersion` and the check fails if a differing npm
version is not shown.

**Status claims.** WebEngine is `Scaffold` in the badge, the status panel, the lifecycle caption and the
catalogue. The orchestration runtime is never described as shipped. The journal says it has no articles.
Research is labelled investigation or proposed direction; no research item claims availability.

**Copy.** Public pages carry no repository paths, stub language or verification rationale. Two
exceptions are deliberate and factual: "docs/webengine — the reality check" (a link label) and the
status notes. Status is stated once per page rather than repeated as caveats.

**Journal.** Model documented and guarded; no article, author, date or series invented. Previously written
material was not republished.

**Tooling limitation found.** The VISION check matches names case-insensitively on word boundaries, so
ordinary prose ("npm registry") trips on `Registry`. The copy was reworded; the check's precision is
recorded as a tooling improvement (match proper-noun contexts, or allow an explicit allow-list per
region).

## 2. SEO and discoverability

| Item | Result |
| --- | --- |
| Unique `<title>` per route | yes (10/10) |
| Meta description, equal to the route table | yes (10/10) |
| Canonical URL | yes (10/10), `https://citrusworx.com/...` |
| Open Graph + Twitter card | yes, with `og.png` 1200×630 |
| `og.png` present | yes (53.1 kB) |
| Sitemap | 10 indexable URLs, no 404 |
| robots.txt | `Allow: /`, sitemap reference |
| Semantic structure | one `h1`, ordered headings, landmarks (audit) |
| Internal linking | 27 links and fragments resolve; nav/footer contract checked |
| Link text | descriptive; "Documented separately" replaced a bare "separate" |
| Error page | `404.html` emitted with `noindex` |
| Structured data | **none by decision** — no verified company address, social profiles or availability data to describe |

**Host finding:** `vite preview` returns status 404 for unknown paths but serves its own body, not
`404.html`. The host must map 404 → `404.html` (release configuration, not an application defect).

## 3. Security and privacy

**Surface.** Static HTML/CSS/JS; no server code, no forms, no authentication, no data collection, no
cookies, no analytics, no third-party scripts.

| Item | Finding |
| --- | --- |
| Dependency advisories | `yarn npm audit` reports many advisories in the monorepo tree (high: `ws` via `react-native`, `zod` via `webengine`). None is reachable from the site bundle: no `zod`, `ws`, `react-native` or `express` strings in `dist`, and the site's only runtime dependency is `@citrusworx/juiceui` |
| Dependency provenance | workspace packages plus Vite/TypeScript/Playwright; lockfile unchanged (`42793D7C…`) |
| Build scripts | one app-local Vite plugin (partials + SEO), no postinstall scripts added |
| Secrets | none in source or `dist` (scan for key patterns: no matches); `.env` files exist elsewhere in the monorepo and are not used by this app |
| Public source maps | none (`*.map` in dist: 0) |
| Untrusted content | none rendered; all copy is authored |
| External links | `github.com/citrusworx/WebEngine`, `npmjs.com`, package docs paths — all `https` |
| Third-party requests | fonts only: `fonts.googleapis.com`, `fonts.gstatic.com`, `use.typekit.net`. No scripts |
| Contact mechanism | none; no implied delivery |
| Tracking | none |
| CSP | not set; belongs to hosting. A policy for this app: `default-src 'self'; style-src 'self' https://fonts.googleapis.com https://use.typekit.net; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; base-uri 'none'; frame-ancestors 'none'` (inline pre-paint script would need a hash) |
| Headers | recommend `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` minimal, HSTS at the host |

**Privacy note (D7).** Loading the Adobe kit and Google Fonts sends visitor IPs to third parties and is
part of the unresolved font decision. Self-hosting licensed fonts would remove both requests.

## 4. Reliability and progressive enhancement

| Check | Result |
| --- | --- |
| Every route directly loadable | 10/10, HTTP 200 |
| No-JavaScript document | 10/10 with text (1,751–7,942 chars), theme applied, controls hidden |
| Missing route | status 404 from preview; body is the host's, not `404.html` (host configuration) |
| Theme initialisation | pre-paint inline script; no flash observed in captures |
| Font failure | with both font providers blocked: content renders, no overflow, fallback stack applies |
| Interactive initialisation | toggles reveal only after binding; demo control hidden without JS |
| Demonstration honesty | labelled "Illustrative project data"; actions lead to real routes |

## 5. Build reproducibility

| Check | Result |
| --- | --- |
| `tsc --noEmit` | clean |
| `vite build` | clean (11 HTML entries) |
| `check-content` | passed |
| Two builds into different directories | 2,037 files each, **byte-identical** (SHA-256 per file) |
| Lockfile | unchanged during this phase |
| Workspace install | not run (would rewrite `yarn.lock`, which has pre-existing unrelated changes); package scripts are equivalent |

## 6. Outstanding content/SEO/security items

1. Host must serve `404.html` for unknown paths and set the security headers above.
2. D7: font provider decision affects privacy and availability.
3. Structured data remains absent until verified company details exist.
4. No analytics by design; measurement strategy is a publication decision.
