# HANDOFF

Record objective, completed work, files, decisions, validation, blockers and next action.

## 2026-12-14 — CitrusWorx website: Phase 0 + Phase 1/2 proposals

**Objective.** Build the official CitrusWorx website (`citrusworx.com`) as a production WebEngine
reference implementation, with a reusable CitrusWorx Juice theme, while collecting operational
evidence on the revised `juice-developer` skill.

**Completed.**

- Phase 0 discovery: skills (both scopes), versions, repository state, verified Juice/Sig
  capabilities, measured CSS budget, product register.
- Phase 1: requirements, audiences, IA, architecture decision (static MPA), technology
  include/exclude table, repository structure, proposal manifest, validation plan.
- Phase 2 preliminary: brand asset plan, measured colour contrast, typography mechanics and the
  display-size gap, theme architecture (two themes), homepage composition map, showcase plan.

**Files.**

- `apps/citrusworx/docs/phase-0-initialization.md`
- `apps/citrusworx/docs/phase-1-architecture-proposal.md`
- `apps/citrusworx/docs/phase-2-creative-implementation-plan.md`
- this file

**Decisions.**

- No application code written; `apps/citrusworx/{front,back}` remain empty by design.
- No shared library, skill, or global configuration was modified. No Juice source was touched.
- Architecture recommendation: static multi-page HTML + Juice + opt-in Sig islands (not a Sig SPA),
  because Sig 2.0.0 has no server rendering and per-page SEO/no-JS content is a hard requirement.
- Dark mode must be a second theme (`citrusworx-dark`): Juice 2.0.0 has no `prefers-color-scheme`
  mechanism and the generator has no variant support.

**Validation performed.** File/byte inventory of both skill installations; contrast ratios for the
supplied palette; measured raw/gzip/brotli sizes of `libraries/juice/dist/index.css` and shipped
themes; attribute/value checks against `juice-developer/references/08-attribute-reference-2.0.0.md`
and the installed stylesheet selectors. No build, test, or browser run was attempted.

**Blockers / open decisions.** D1 rendering architecture, D2 what currently serves citrusworx.com,
D3 unverified product names, D4 contact mechanism, D5 theme packaging, D6 `/design/` visibility,
D7 Korolev delivery, D8 deployment target. See Phase 1 §9.

**Next action.** Human approval of D6–D8, then Phase 3 app scaffold.

## 2026-12-14 — CitrusWorx theme implemented (Phase 2 progress)

**Completed.** Both themes generated from YAML, drift-checked, contrast-verified, and rendered in a
validation specimen. Original mark and favicon. Twelve screenshots across six viewports in both modes.
A capability findings register with 13 entries.

**Decisions taken.** D1 static MPA, D2 greenfield, D3 research-directions list only, D4 mailto,
D5 app-owned theme were approved as recommended. Code uses the platform monospace stack (JetBrains
Mono rejected). Dark mode is a second theme, not a media query.

**Files.** `apps/citrusworx/design/*` (two YAML sources, build/check/verify/screenshot/inspect scripts,
brand mark, README), `apps/citrusworx/front/src/generated/*`, `front/src/theme-ext.css`,
`front/specimen.html`, `front/public/favicon.svg`, `front/package.json`,
`apps/citrusworx/docs/capability-findings.md`, and the Phase 2 status section.

**Validation.** `check-theme` passes (no drift), `verify-theme` passes (14 pairs + ladder per theme),
screenshots captured at 360/390/768/1024/1440/1920 light and dark. No build, unit test, accessibility
audit, or performance measurement yet — there is no application to build.

**Findings worth attention.** Generated app themes fill outline buttons (F-01, high), hardcode pill
geometry (F-02), have no dark mode (F-03), do not load theme fonts (F-04), and `status.json` is stale
(F-10). Details and workarounds in the register.

**Not done.** Showcase route, mode and mobile-nav islands, font links in real pages, OG image, all
site pages. No human visual sign-off on the specimen yet.

**Next action.** Approve the specimen screenshots (or mark specific changes), confirm D6 `/design/`
visibility, D7 Korolev licensing, D8 hosting, then Phase 3 scaffolding.

## 2026-12-14 — Phase 3 scaffold built (static MPA)

**Completed.** Vite MPA at `apps/citrusworx/front`: partial expansion plugin with per-page SEO tags,
sitemap/robots from the route table, nav/footer/head partials, mode resolver (pre-paint inline script +
island), theme CSS pipeline, `tsc` clean, production build clean. D9 approved: `!apps/citrusworx`
added to `.gitignore`, with `design/review/` kept out as regenerable evidence.

**Files.** `front/index.html`, `front/partials/{head-common,nav,footer}.html`, `front/src/{main.ts,
site.config.mjs,site.css,islands/mode.ts}`, `front/vite.config.ts`,
`front/vite-plugin-citrusworx-site.mjs`, `front/tsconfig.json`, `front/package.json`,
`front/public/favicon.svg`, `.gitignore`, `docs/phase-3-application-foundation.md`,
`design/shoot-site.mjs`, plus five new findings (F-14…F-18).

**Validation.** `npx tsc --noEmit` clean; `npx vite build` clean; built HTML verified for canonical,
OG, expanded partials, hashed CSS; sitemap contains `/` only; six site screenshots.

**Measured output.** CSS 2,408.9 kB raw / 261.4 kB gzip; JS 205.6 kB / 46.1 kB. A naive build was
6,880 kB CSS because Vite inlined ~2,000 icon SVGs; `assetsInlineLimit: 0` is now set and documented.

**Findings worth attention.** `[skip-link]` is unstyled by Juice (F-16); `[btn="text"]` loses the
cascade like outline/secondary (F-15); `[btn]` paints without the button box, so link-buttons need
application CSS (F-17); no layout-only stylesheet entrypoint (F-18).

**Not deployable yet.** Nav points at Phase 5 routes. No OG image, no 404, and the homepage is missing
the Phase 4 sections.

**Next action.** Phase 4 homepage: asymmetric hero with the architecture illustration, philosophy,
ecosystem index, WebEngine lifecycle, Juice demonstration, research band, journal teaser.

## 2026-12-14 — Phase 4 homepage implemented

**Completed.** The full homepage, an original layered schematic, a verified product register with a
build-time content check, a Juice demonstration that shares one source between the code listing and
the render, a ruled lifecycle, a research band, an honest journal empty state, and a closing
composition. 34 screenshots (12 full pages, 22 section closeups) in both themes.

**Files.** `front/index.html`, `front/partials/juice-demo.html`, `front/src/home.css`,
`front/src/content/products.mjs`, `front/src/islands/demo.ts`, `front/src/main.ts`,
`front/src/theme-ext.css`, `front/partials/footer.html`, `front/vite-plugin-citrusworx-site.mjs`,
`front/scripts/check-content.mjs`, `front/package.json`, `design/shoot-home.mjs`, `design/audit.mjs`,
`design/measure.mjs`, `docs/phase-4-homepage.md`, `docs/capability-findings.md` (F-19…F-21).

**Validation.** `tsc` clean; `vite build` clean; `check-content` passed (10 products, 8 research
directions, 11 unverified names absent); structural accessibility audit 18/18; theme drift and
contrast checks pass; no horizontal overflow at 360/390/768/1024/1440/1920; no-JS content verified.

**Measured.** CSS 2,356.4 kB raw / 262.9 kB gzip / 114.9 kB brotli; JS 201.2 kB / 44.7 kB; HTML 33.9 kB
/ 7.4 kB; first load 8 requests, 395.8 kB; lab LCP 568 ms and CLS 0.0134 on localhost, unthrottled.

**Remediated during review.** Eight visual defects, including a paper block behind every aligned
section header (F-19), page-wide horizontal overflow from a `<pre>` in a grid (F-20), a scroll-only
table on phones (F-21), a four-line hero headline, a 500 px research void, and three generic
lifecycle cards.

**Not done.** Phase 5 routes, `/og.png`, `404.html`, the `/design/` showcase, contact address (D4).
The build is not deployable while nav destinations are missing.

**Next action.** Human visual review of `design/review/`. Phase 5 waits for approval.

## 2026-12-14 — Phase 4 visual remediation

**Trigger.** Human review: technically accepted, not creatively accepted. "Engineering whitepaper"
rather than flagship site.

**Preserved first.** `docs/baseline/phase-4/src/` (10 sources, SHA-256 prefixes recorded in this
history) and `design/review/baseline-phase-4/` (34 screenshots). Nothing historical was overwritten.

**Completed.** New isometric hero scene; 16-symbol graphic system with a documented grammar; proposed
mark A/B/C (A shipped, pending approval); icon theme control; six-principle editorial index; ecosystem
recast as flagship spread + six symbol entries + supporting directory (table removed from the
homepage); four-stage lifecycle; project-workspace Juice demo; four illustrated research features;
slim journal band; brand footer; public copy rewritten to remove verification language.

**Publication model.** The name blacklist is replaced by classification: `PRODUCTS`, `SUPPORTING`,
`RESEARCH`, `VISION`, with `data-publication` regions and a placement check. 12 direction names are
permitted only inside research/planned regions.

**Validation.** tsc clean; build clean; content check passed (7 products, 4 supporting, 8 research,
12 direction names confined); structural a11y 18/18; no overflow 360–1920; theme drift and contrast
pass; 34 screenshots re-captured in both themes.

**Measured.** CSS 263.1 kB gzip / 115.9 kB brotli; JS 44.7 kB gzip; HTML 8.8 kB gzip; first load
8 requests, 397.4 kB; lab LCP 532 ms, CLS 0.0253.

**New findings.** F-22 (`[row][centered]` overrides `space="between"`), F-23 (theme paints every
`article`). Design-competency record at `docs/design-competency-findings.md`.

**Remaining.** Mark approval; D4/D6/D7/D8; Phase 5 routes, `/og.png`, `404.html`, full catalog.

**Next action.** Human visual review of the remediated homepage. Stop at the gate.

## 2026-12-15 — Phase 4 final creative refinement

**Trigger.** Human review accepted the revised direction and requested one bounded pass on seven
findings (V-01…V-07) plus a workflow research finding.

**Completed.**

- **V-01 resolved.** Surface-aware brand tokens (`--cw-brand-ink/plate/wedge/marker`) remapped on
  footer, hero, CTA and deep named surfaces in both themes; `[logo="text"]` given a real treatment.
  Root cause of the invisible mark was a custom-property alias frozen at the theme root.
- **V-02 resolved.** Hero scene rebuilt with slab planes, heavier hierarchy, 11px labels, leader
  dashes, a 2.25 citrus spine with haloed nodes; annotations hidden below 768 where they would render
  at 5–6px.
- **V-03 resolved.** Rhythm re-derived: header gaps 5rem → 3.5rem, closing band 11rem → 3.5rem,
  footer 4rem → 3rem, explicit margins for the research and supporting blocks.
- **V-04 resolved.** Product entries are two-child stacks with `space="between"`; metadata aligns per row.
- **V-05 resolved.** `<ul>` preserved, native markers replaced by a citrus tick (the reset had removed
  list padding).
- **V-06 resolved.** Static `role="progressbar"` + value attributes; `[card]` → `[panel]` for the
  single component (`[card]` is 30vw); source listing rewritten by the island so listing and render
  cannot disagree.
- **V-07 partially resolved.** Section markers and the spine motif added; identity depth remains a
  human judgement.

**Files.** `front/index.html`, `partials/{nav,footer,juice-demo}.html`,
`partials/graphics/hero-architecture.html`, `src/{home.css,theme-ext.css}`,
`src/islands/demo.ts`, `docs/{phase-4-closure,webengine-workflow-research}.md`,
`docs/capability-findings.md` (F-24…F-27).

**Validation.** tsc, build, content check, theme drift, contrast, structural a11y 18/18, no overflow at
six widths, no-JS document all pass. CSS 263.3 kB gzip, JS 44.8 kB gzip, first load 397.9 kB, lab LCP
532 ms, CLS 0.0115.

**Dev server** left running at http://127.0.0.1:5173/ for review.

**Next action.** Human review of V-01…V-07 evidence and the closure recommendation. Phase 5 stays
closed until explicit authorization.

## 2026-12-15 — Phase 4 closed

**Decision.** Human review accepted the closure recommendation. Phase 4 is complete.

Accepted: the homepage, surface-aware brand identity, hero illustration and its mobile treatment,
vertical rhythm, technology row alignment, research list, Juice demonstration semantics, the brand
expression refinement as a foundation, mark proposal A as the working mark, and the lifecycle status
disclosure.

**State.** Dev server running at http://127.0.0.1:5173/. Working tree uncommitted (67 files under
`apps/citrusworx`, plus `docs/engineering` and the `.gitignore` exception). No commit has been made;
commit authorization is separate.

**Not authorized.** Phase 5. The site is not deployable: nine linked routes, `/og.png`, `404.html`,
`/design/`, and the D4 contact address are outstanding.

**Next action.** Hold at the closed state. Begin Phase 5 only on explicit authorization; the Phase 5
scope is already recorded in `docs/README.md` and `phase-1-architecture-proposal.md`.

## 2026-12-15 — Phase 5: supporting pages built

**Completed.** Nine supporting routes, a 404 page, an OG image, and the tooling to keep them honest.

- `/ecosystem/` (diagram-led, three layers, declared-dependency table)
- `/products/` (catalog table plus eleven detail blocks, anchored)
- `/webengine/` (what it does, four-stage lifecycle, dependencies, what it is not)
- `/research/` (eight classified areas, label definitions)
- `/journal/` (masthead, categories, the record that already exists)
- `/about/` (manifesto, six principles, how we work)
- `/developers/` (verified Juice and Sig.js quick starts, docs, repositories, releases)
- `/contact/` (GitHub is the working channel; no fabricated address)
- `/design/` (palette with measured contrast, type, space, elements, forms, modes, rules)
- `/404.html`, `public/og.png` (generated from the shipped stylesheet)

**Architecture.** `site.config.mjs` is the single route table (path, title, description, built);
Vite inputs, sitemap and SEO read from it. `check-content.mjs` now verifies metadata, one h1, catalog
coverage, research coverage, publication classification, placeholders and every internal link across
all pages. `audit.mjs` runs structural checks on all ten pages; `shoot-pages.mjs` captures 30 images;
`og.mjs` renders the social card with the site's own CSS.

**Validation.** tsc, build, content check, theme drift, contrast, structural audit (10 pages), overflow
at six widths: all pass. CSS 263.7 kB gzip / 116.9 kB brotli; JS 44.8 kB gzip; 11 HTML files; first
load 398.4 kB; lab LCP 544 ms, CLS 0.0115.

**Defects fixed.** Page-wide horizontal overflow on `/developers/` (F-20 recurrence); doubled intro
gaps (F-28); oversized ecosystem scene; inconsistent layer lists; mixed research index; paper blocks
behind index items (F-23); journal categories; contact copy that discussed its own implementation.

**Deviations.** No CMS (journal is static by Phase 1 decision); contact has no email until D4; vision
names omitted rather than listed without a source; `/design/` public as approved in principle.

**Next action.** Human review of Phase 5. Phase 6 (production validation) not authorized.

## 2026-12-15 — Phase 5 review and fixes

**Independent review** (separate agent, `webengine-compliance` criteria, no edits) returned:
attribute validity PASS; silent-failure combinations, links/semantics and design consistency
CONDITIONAL PASS; content claims vs register FAIL; `pages.css` scope FAIL.

**Fixed in response.** WebEngine badge and both descriptions said "In development" where the status is
`Scaffold`; the footer's `/research/#directions` had no target; the ecosystem h1 promised five layers
while the page showed three groups (now five rows matching the figure); the dependency table omitted
Sugar and the Sig.js peer; Mineral was described as a border token it is not; the catalogue's mobile
layout dropped column labels; nine inline palette hexes moved into page-scoped CSS; the specimen `h3`
override (16 px vs 18 px) removed; the `:has()` spacing override replaced by authored `padding-top`;
the design page's duplicate theme toggle removed; the radiogroup named; the contrast row relabelled; the
contact licensing claim softened; nav/footer exports are now verified against the rendered partials
instead of being dead code; the sprite is included only where symbols are used; `app-shell` and anchor
offsets are defined rather than inert.

**Hardened checks.** `check-content` now verifies per-entry catalogue blocks, fragments (27 links),
duplicate ids, description drift and the nav/footer contract. Two corrupted files were found and restored
during this work (`partials/nav.html`, `site-config` text) — a PowerShell replacement bug, not a library
issue.

**Recorded, not fixed.** `data-specimen`/`data-swatch` as content markers (no Juice primitive exists);
nav active state (static partial); hand-authored nav/footer duplication (recommend a `render` directive).

**Validation after fixes.** tsc, build, content check (10 pages, 11 entries, 27 links, nav/footer
contract), 10-page structural audit, overflow 360–1024: all pass. CSS 263.9 kB gzip / 116.6 brotli;
JS 44.8 kB gzip; 11 HTML files; first load 398.6 kB; LCP 544 ms, CLS 0.0115.

**Next action.** Human review. Phase 6 not authorized.

## 2026-12-15 — Phase 5.1 creative remediation

**Trigger.** Human review of the supporting pages via continuous screen recording: strong theme
portability and consistency, but the ecosystem, WebEngine, research and About compositions needed
creative work.

**Completed.**

- **Ecosystem**: the reused homepage SVG is gone. New engineering atlas — a dark reading-order strip,
  five layer bands with a citrus spine, index numbers, purpose and version/status per layer.
- **WebEngine**: dark opening with an original portrait sequence diagram (four stations, three
  artifacts, a dashed return path labelled "operate feeds back"), plus an artifacts section explaining
  blueprint, environment and manifest. The four-stage grid was removed as duplication.
- **Research**: laboratory index — R-01…R-08 numbering, two features with 52 px symbols, six compact
  field notes with 24 px symbols, and a new `cw-research-native` symbol.
- **Journal**: empty state preserved; content model documented (`content/journal-articles.md`) and
  guarded by build checks (`JOURNAL.requiredFields`, rendered-title check).
- **About**: root cause established by measurement — the theme paints `article` as a surface and the
  author had set no padding (the skill's "a surface is not padding"). Cards now `padding="comfortable"`
  (32 px, matching the 32 px grid gap).
- **Developers**: in-page `<nav id="page-index">` linking install, documentation, repositories, releases.

**New finding.** F-30: generated themes paint every `nav` as a bar, so an in-page index needs an
override or becomes a second navbar.

**Validation.** tsc, build, content check (27 links/fragments, journal model), 10-page structural audit,
overflow 360–1920: all pass. CSS unchanged at 263.9 kB gzip; first load 398.8 kB; LCP 564 ms;
CLS 0.0115. Screenshots re-captured for all ten pages (light/dark 1440, light 390).

**Next action.** Human review of Phase 5.1. Phase 6 not authorized.

## 2026-12-15 — Phase 6: production validation and release readiness

**Performed under the WebEngine-Reviewer role** with `webengine-compliance`; the specialised
Architect/Developer agents were not delegated (recorded in `agent-competency-findings.md`).

**Phase 5 closed** as engineering-complete (`phase-5-closure.md`). Decisions recorded in
`decisions.md`: D6 public, brand/D4/D7/D8 deferred.

**Baseline** (`phase-6-baseline.md`): master @ ff632c3e, 71 changed entries, source hashes, versions,
lockfile hash, commands, routes. No commit or install performed.

**Validation.**

- Architecture: boundaries, library usage (Juice + two Sig islands only), build, content model,
  progressive enhancement. Missing application manifest found and created
  (`design/webengine.yaml`).
- Declarative: 136 attributes, 88 Juice, 1 theme-provided, **0 classes, 0 inline styles**, 8 documented
  hooks.
- Accessibility: axe 4.10.2 — **0 violations across 10 pages × light/dark** after three fixes;
  structural audit 10/10; no-JS on all routes.
- Cross-browser: Chromium 147, Firefox 148, WebKit 26.4 — **24/24** checks, including the theme toggle at
  390 px (which exposed a real defect: no theme control on mobile).
- Responsive: no overflow 360–1920 on any route.
- Performance: CSS 264.1 kB gzip / 117.4 Brotli; 8 requests; 398.9 kB; cold LCP 520 ms; CLS 0.0097–0.0115;
  **slow-4G LCP 2,824 ms** — misses the 2.5 s objective; INP not measured. Stylesheet investigation
  measured 94.8 % unused selectors, 86.7 % generated matrices (F-32).
- Content: workspace vs npm versions differed for five packages — both now shown, check added. SEO:
  titles/descriptions/canonical/OG/sitemap/robots/og.png/404 all present; no structured data by decision.
- Security: static surface, no secrets, no sourcemaps, no third-party scripts, font requests only;
  monorepo advisories not reachable from the bundle.
- Reproducibility: two builds, **2,037 files byte-identical**.

**Remediated (10):** code-block focus, on-surface link ink, dark error ink (F-31), mobile theme control,
npm version display, application manifest, VISION false positive, duplicate landmark label, duplicate
design toggle, About card padding.

**Readiness:** engineering PASS with conditions (INP, manual accessibility, host headers/404, slow-4G LCP);
publication BLOCKED (brand, D4, D7, journal); deployment BLOCKED (D8). Proposed git checkpoint documented,
not executed.

**Next action.** Human review of Phase 6. Phase 7 not authorized.

## 2026-12-15 — Phase 6.1 final closure

**Completed.** Remaining browser-performable accessibility checks (keyboard traversal, focus visibility,
200 % zoom, 400 % reflow, forced colours, reduced motion, demo and mobile-nav keyboard operation) all pass;
interaction latency measured at 6–89 ms per control with no handler above 16 ms. J15 handoff, Track C and
Track D charters, the methodology retrospective and the visual review package are written.

**Performance disposition.** Slow-4G LCP 2,824 ms against the 2,500 ms objective: **unmet** under those
conditions, caused by F-32. Conditional engineering readiness stands; no library change or purge attempted.

**Publication classification.** Mandatory blockers: brand mark, D4, D7, visual approval of Phases 5–6.1.
Optional: journal content (pending separate owner decision), structured data. Deployment blocked on D8.

**Checkpoint prepared, not executed.** `git add --dry-run` verified 114 files (0.8 MB) across
`.gitignore`, `apps/citrusworx/{design,docs,front}`, the app's package files and
`docs/engineering/HANDOFF.md`; no dist, review images, env files or libraries included. Exact commands and
message in `phase-6.1-closure.md` §10.

**Disclosure.** Screen-reader, OS forced-colours, physical devices, field INP and Lighthouse remain
unavailable/unperformed. Review and remediation were performed by the same agent. Three false failures in
my own scripts were diagnosed as harness bugs and corrected before recording results.

**Next action.** Human review; then decisions on brand, D4, D7, journal and the checkpoint. Phase 7, J15,
Track C and Track D remain unauthorized.

## 2026-12-15 — Checkpoint committed

Commit `db86cf3b` — `feat(citrusworx): site, theme, validation and engineering records`.
115 files, 19,147 insertions: `.gitignore`, `apps/citrusworx/{design,docs,front}`, the app package files
and `docs/engineering/HANDOFF.md`. Unrelated working-tree changes were not staged.

Git normalized LF to CRLF for the staged text files (Windows `core.autocrlf`); the committed content is
normalized, and a later checkout may present CRLF line endings.

## 2026-12-16 — Docker image for the website

**Done.** `apps/citrusworx/docker/` now holds a two-stage image (Node 24 build, nginx runtime), a hardened
compose file, and the site's headers/routing. 114 MB. Verified on 10 routes: 200 + `<h1>`, fonts loaded,
theme toggle working, no overflow, **0 CSP violations and 0 console errors** in Chromium. The image's
2,037 served files hash identically to the locally audited `front/dist`. 404 mapping, gzip, cache
durations, dotfile denial, `POST → 405`, `/healthz`, read-only rootfs and dropped capabilities all pass.

**Two decisions.** The image consumes the published `libraries/{juice,sig}/dist` instead of rebuilding
them: Sig's Juice adapter imports Juice's declarations and Juice's build needs Sig's, so a clean tree
cannot bootstrap either — the committed dist closes the cycle and is the artifact the evidence covers.
A Dockerfile-specific ignore file narrows the context from 1.01 GB to 11.75 MB.

**Defects found by running it.** A doubled `sha256-sha256-…` CSP prefix that would have blocked the
pre-paint theme script; Typekit's `p.typekit.net` stylesheet blocked (console error on every page); the
stock nginx `50x.html` left in the document root; a conflicting `/healthz` content-type header.

**Not done.** No registry push, no deployment, no TLS/HSTS, no multi-arch build, no load test. Hosting
(D8), DNS, rollback and the runbook remain open. Phase 7 is not closed by this work.

**Disclosure.** The first build attempt was killed by me after I mistook buffered output for a hang, and I
restarted Docker Desktop unnecessarily in the course of that misdiagnosis. The image was written and
verified by the same agent; no independent review.

## 2026-12-16 — CitrusWorx rebuilt: Seltzer serves everything

**Scope.** `apps/citrusworx` was deleted (2,289 files) and rebuilt so that one Seltzer
process serves the static site, the security headers and the content API. No nginx, no
reverse proxy, one container. Approved as D11 after the nginx + sidecar design was
rejected: the flagship should be served by WebEngine.

**Reused, not rewritten.** Site source and theme were restored from `a52a3621`; the
restored build reproduces the audited asset hashes exactly. Old Phase 0–6.1 records are
not restored and remain in git history at `a52a3621`.

**Result — the performance objective is met for the first time.** Slow 4G + 4x CPU:
2,232 ms and 2,276 ms (previous nginx build 2,824 ms; Seltzer with per-request gzip
3,016 ms). Payload 163.8 kB against 322.9 kB. The stylesheet is served as 120,219 bytes
brotli from a build-time sidecar instead of 270 kB gzip compressed per request.

**Verification.** 17/17 tests; structural audit on 10 pages; keyboard, zoom, reflow,
forced colours and reduced motion pass; 27/27 container checks including 304 without a
body, per-representation ETags, dotfile and traversal refusal, HEAD, API and 405 on
writes. Container is non-root, read-only and `cap_drop: ALL`, and is healthy.

**Known limits.** No TLS/HSTS (D8 open), no byte ranges, ~4,000 generated sidecar files,
and Seltzer's own router 404s for nested unknown `/api` paths can miss the CSP header.
One stale Vite process could not be killed and still holds `front/src`; the directory was
emptied and reused.

**Uncommitted.** 69 modified, 43 deleted, 13 new under the app. Nothing committed, pushed
or deployed.
## 2026-12-16 — CitrusWorx journal from markdown

**Done.** Journal entries are markdown with frontmatter in
`apps/citrusworx/content/journal/`. `front/scripts/journal.mjs` renders them with
marked into attribute-only HTML (0 classes, code fences as titled windows, heading
anchors); `render-journal.mjs` writes `front/journal/<slug>/` pages and
`front/public/journal.json`. The journal index lists the entries, and
`/api/journal` serves the same manifest, so pages and API cannot disagree. One
entry is published: "Serving the site with Seltzer".

**Model.** This replaces the Juice-style browser rendering with build-time pages:
the Juice docs are 4.6 kB shells that fill `article.innerHTML` in the browser,
which cannot hold on a no-JavaScript site.

**Checks.** `check-content.mjs` now validates every entry (required fields,
categories, date format), requires each entry to be listed and rendered, and fails
if the empty state survives published entries. Server tests 17/17.

**Cost.** `marked` added to the front's devDependencies (one lockfile line). The
lockfile still carries unrelated changes and remains uncommitted.

## 2026-12-17 — Nectarine Gate 0: source and release reconciliation

**Objective.** Execute reconciliation actions R1–R5 for the reported repository/manifest discrepancy
(Nectarine `0.6.0` in the tree vs `0.8.0` on npm) without implementing, publishing, or rewriting history.

**Completed.**

- Recovered the published 0.8.0 source. It exists on the unmerged branch
  `chore/release-cut-2026-12-03`, which is also on `origin`.
- Verified identity: all 87 files of the published tarball equal that branch's committed `dist/` after
  line-ending normalization (`realDiffs=0`). The 58 apparent diffs were CRLF from `git archive`.
- Explained the unreachable `gitHead` (`d710fe0`): the publish preceded its release commit, and a later
  `chore(security): stop tracking local .env files` commit rewrote history. Recorded as a permanent
  exception.
- Established that the 0.8.0 capabilities, tests, smoke harness, CI services, and rebuilt `dist` all
  entered git in one WIP snapshot commit (`bed3b15e`); the two release commits (`be59d1bb`,
  `054799d7`) changed only `CHANGELOG.md` and `package.json`.
- Compared published capabilities one by one: Mongo resource setup, Mongo named CRUD, vendor-aware
  compilation, MySQL named upserts, the revised MySQL migration path, MySQL JSONB identifier handling,
  the live smoke harness, declarations/exports, and documentation records.
- Confirmed published 0.8.0 shipped with its two live database gates **open**, per its own status page.
- Searched for `N09`/`N10`: no occurrence in any Git object, tracked file, documentation directory, other
  clone, or worktree. Their descriptions are corroborated against the transaction and migration course
  lessons, not recovered.
- Proposed a ten-requirement release provenance standard modeled on the failures found.

**Files (all new except the last).**

- `docs/nectarine/reconciliation/README.md`
- `docs/nectarine/reconciliation/01-provenance-and-recovery.md`
- `docs/nectarine/reconciliation/02-capability-comparison.md`
- `docs/nectarine/reconciliation/03-capability-register.md`
- `docs/nectarine/reconciliation/04-release-provenance-standard.md`
- `docs/nectarine/reconciliation/05-architecture-contracts.md`
- `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md`
- this file

**Decisions recorded.** D-N22–D-N30 in the new decision register, plus the eight human decisions Q1–Q8.
Notable: baseline is content rather than a branch (D-N23); recovered source is reviewed, not re-presented
(D-N27); `onUnknown` added (D-N22); one acquisition timeout (D-N25); Mongo named queries independent of
transactions (D-N26); compiler correctness before runtime work (D-N28); 0.8.0 `gitHead` is a permanent
exception (D-N29).

**Validation performed.** Read-only Git inspection only: `worktree list`, `branch -a`, `tag -l`, `log`,
`show`, `diff --stat`, `fsck --unreachable`, `git archive` extraction, and `git grep` across refs.
Registry inspection of the 0.8.0 packument and tarball. Content comparison of 87 files with line-ending
normalization. No build, typecheck, test, or database run. No history, index, or tracked file was
modified other than these documents.

**Not done.** No core Nectarine change. No B1. No merge of the release branch. No version bump (0.9.0
remains a candidate only). No tag created. No publish or deploy. Rebuild equality `src → dist` for 0.8.0
(action R6) not performed. Corner Slice Phase 2A remains paused.

**Blockers.** Release-branch landing mechanism (Q9); unrecoverable `N09`/`N10` text; open live MySQL and
MongoDB gates for the published version; unresolved `v1/libraries` `1.0.0` claim; missing tags; stale
`master` release-gate baseline (0.4.0).

**Next action.** Human review of the six reconciliation documents and the decision register. If approved,
B1 (contracts only) is the first authorized implementation step.

## 2026-12-17 — Nectarine Gate 0-R1: controlled recovery and verification

**Objective.** Execute R1 controlled source recovery and verification on isolated branch
`nectarine/reconcile-0.8.0` without implementing B1, publishing, tagging, merging to `master`, or
disturbing the main working tree.

**Completed.**

- Created isolated worktree branch from `master` `dd8c12de`; main tree preserved with 75 entries
  (61 modified, 14 untracked) and `master` unchanged.
- Selectively recovered Nectarine-relevant 0.8.0 content from `chore/release-cut-2026-12-03` (83 files:
  Nectarine src/tests/fixtures/dist/docs, smoke harness, CI workflow, engine host integration + compiled
  modules); excluded unrelated release-branch work.
- Updated consumer manifests only: `engines/webengine/package.json` and
  `packages/kiwipress/package.json` `@citrusworx/nectarine` range `^0.6.0` → `^0.8.0` (D-N32); package
  versions unchanged.
- R6 build verification: Nectarine typecheck/build exit 0; **corrected 2026-12-18** — committed
  `dist` vs published tarball is 29 byte-identical + 58 EOL-only (87/87 content-equal after
  normalization); fresh Windows `tsc` build is 87/87 byte-identical; 0 source-map/functional/missing/extra
  diffs; `pack:check` 90 files. B0-8 resolved. Published `gitHead` provenance exception remains separate.
- API compatibility: root `index.d.ts` identical; nine export subpaths/peers unchanged; 4 declaration
  files changed additively/non-breaking; package-exports test passed.
- Tests: Nectarine full unit suite 16/17 files, 214/215 tests — single real failure is `ENOENT` for
  untracked `apps/miamakes/back/src/store` (B0-10, not waived); targeted export/compiler/migration/PG/
  MySQL/Mongo subset 6 files / 113 tests passed; WebEngine typecheck exit 0, tests 6 files / 60 passed.
- Live disposable verification: PostgreSQL 17 (temporary scripts later removed) passed migrations
  transaction rollback on simulated failure, retry/skip, vendor-aware quoting, named CRUD, kernel
  lifecycle + Seltzer HTTP; MySQL 8.4 passed recovered `test:databases` smoke (migrations, upserts, JSON
  path, named CRUD, kernel/Seltzer HTTP); MongoDB 8.0 passed smoke (ensureResource idempotency, unique
  index, named CRUD, kernel/Seltzer HTTP). No test credential values recorded.
- Amended proposed transaction contract (D-N31, proposed, not self-approved): outcomes
  `notStarted | committed | rolledBack | unknown`; uncertain outcomes never `rolledBack`; failed `BEGIN`
  never assumes healthy connection; `onUnknown` vs `onRollback` separated. Updated acceptance matrix and
  blockers.
- Appended register findings P08–P11; wrote R1 Deliverables 1–13 under
  `docs/nectarine/reconciliation/r1/`; updated reconciliation README and decision register D-N32/D-N33.
- Reviewed reconciliation records and HANDOFF amendment for secrets: no passwords, connection strings,
  private `.env` values, or test credential values recorded.

**Not done.** No Nectarine core implementation beyond recovered source; no B1; no managed transactions;
no new query grammar or strict validation implementation; no schema constraints; no runtime; no Corner
Slice changes; no version bump; no publish/deploy; no tags; no merge to `master`; no history rewrite.
Lockfile churn (B0-9) and EOL-only dist/tsbuildinfo noise were not committed at R1; B0-9 was resolved
in the 2026-12-18 follow-up.

**Files.** 83 recovered baseline files + two consumer manifest range changes + reconciliation records
(`docs/nectarine/reconciliation/**`, `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md`, this
file). See R1 Deliverables 3 and 13 for the full inventory.

**Blockers.** B0-1 landing mechanism (Q9); B0-2 permanent gitHead exception; B0-3 N09/N10 text
unavailable; B0-4 published 0.8.0 open gates cannot be retroactively qualified (D-N33); B0-5
`v1/libraries`; B0-6 no tags (Q14); B0-7 stale master release-gate doc. B0-8 resolved in R1; B0-9
(lockfile) and B0-10 (test dependency) resolved in the 2026-12-18 follow-up.

**Next action.** Independent engineering review of Deliverables 1–13 and branch
`nectarine/reconcile-0.8.0`; human decisions on D-N31 and Q9–Q14. Stop after verification; do not
self-approve, publish, deploy, tag, merge, or begin B1.

## 2026-12-18 — Nectarine R1 reproducibility remediation (B0-9, B0-10; R6 evidence correction)

**Objective.** Resolve the R1 reproducibility blockers on the isolated reconciliation checkout
(`nectarine/reconcile-0.8.0`, starting at `030c18b3`), correct the R1 build-comparison evidence, and
hand off for independent review before B1 or release work. Main tree preserved on `master` `dd8c12de`.

**Completed.**

- **B0-9 resolved:** regenerated `yarn.lock` from tracked workspace manifests (`yarn install`) and
  committed it (18,419 → 10,703 lines). Added 7 missing workspace dirs (6 site frontends, `tooling/sugar`
  case correction); removed 9 stale workspace dirs (drewwinkles, kiwipress back/front, 5 miamakes apps)
  and 792 distinct npm resolutions (1,068 descriptor keys) unique to them. No third-party version
  changed for packages remaining in the graph. Material additions: `@citrusworx/juiceui@npm:1.0.0`
  (`apps/juice` pins exact `1.0.0` while workspace is `2.0.0`; flagged for review) and transitive
  `@citrusworx/sigjs@npm:1.1.2`. Verified `yarn install --immutable` exit 0 from a fresh worktree with no
  `node_modules` (peer warnings only; lockfile unchanged).
- **B0-10 resolved:** `libraries/nectarine/src/compiler/no-hardcoded-sql.test.ts` now scans the tracked
  fixture `libraries/nectarine/src/compiler/__fixtures__/miamakes-store/` (7 `.ts` files mirrored from
  the local MiaMakes store) instead of untracked `apps/miamakes/back/src/store`. Verified with MiaMakes
  absent.
- **R6 evidence corrected:** committed `dist` vs published tarball is 29 byte-identical + 58 EOL-only
  (87/87 content-equal after normalization); fresh Windows `tsc` build is 87/87 byte-identical.
  Published `gitHead` `d710fe0` unreachable exception remains separate (D-N29).
- **D-N31 kept `proposed`:** recorded reviewer-requested per-driver evidence for transaction start
  (`notStarted` vs `unknown`) and safe connection reuse after failed `BEGIN`, plus the §5.1
  `afterRollback` row vs `TransactionOptions`/`TransactionPhase` naming inconsistency and roadmap B4
  (Postgres) vs vendor matrix (PostgreSQL and MySQL `Proposed`) scope inconsistency. No contract
  semantics changed.

**Commands and results (isolated worktree, follow-up).**

| Check | Command | Result |
|---|---|---|
| Immutable install | `yarn install --immutable` | exit 0 |
| Fresh-checkout immutable install | `yarn install --immutable` in new worktree with no `node_modules` | exit 0 |
| Nectarine typecheck | `yarn workspace @citrusworx/nectarine typecheck` | exit 0 |
| Nectarine build | `yarn workspace @citrusworx/nectarine build` | exit 0; fresh dist 87/87 byte-identical to tarball; restored EOL state |
| Nectarine full tests | `yarn workspace @citrusworx/nectarine test` | 17/17 files, 215/215 tests passed |
| Nectarine pack check | `yarn workspace @citrusworx/nectarine pack:check` | exit 0; 90 packed files |
| WebEngine typecheck | `yarn workspace @citrusworx/webengine typecheck` | exit 0 |
| WebEngine tests | `yarn workspace @citrusworx/webengine test` | 6/6 files, 60/60 tests passed |

No check was skipped. Live database smoke suites were not rerun in this follow-up (they were run in R1
and are unaffected by lockfile/test-fixture changes; containers had been removed). D-N31 remains
proposed; no B1, transaction implementation, version change, tag, merge, publish, or deployment.

**Files.** `yarn.lock`; `libraries/nectarine/src/compiler/no-hardcoded-sql.test.ts`; 7 tracked fixture
files under `libraries/nectarine/src/compiler/__fixtures__/miamakes-store/`; R1 records and registers
under `docs/nectarine/reconciliation/**`, `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md`,
and this file.

**Next action.** Independent engineering review of the follow-up commit and R1 deliverables; human
decisions on D-N31 (with the recorded clarifications) and Q9–Q14. Stop after verification; do not
self-approve, publish, deploy, tag, merge, or begin B1.

## 2026-12-18 — Nectarine Gate 0-R3: canonical baseline preparation

**Objective.** Prepare the canonical integration of the reconciliation branch without merging, touching
the dirty `master` working tree, implementing B1, bumping versions, tagging, publishing, or deploying.

**Human disposition accepted.** The independent review of `486da09b` is accepted for its stated recovery
and reproducibility scope. Accepted findings: fresh immutable install; evidence-consistent workspace
reconciliation; 17/17 files and 215/215 tests; SQL guard independent of Mia Makes and rejecting
prohibited SQL in its fixture inputs; 87/87 byte-identical fresh distribution; 75 master working-tree
entries preserved. This does **not** release-qualify `0.8.0`, approve D-N31, or authorize B1.

**Completed.**

- Closed B0-8 (reproducible distribution build), B0-9 (immutable installation), and B0-10
  (clean-checkout reproducibility) in the blocker register, contracts doc, README, capability register,
  and decision register (D-N34).
- Recorded the B0-10 consumer coverage limitation as **F-R3-01** (tracked fixture no longer covers live
  Mia Makes source) and proposed an ownership model separating library verification, consumer contract
  verification, application conformance, and release verification.
- Inventoried the complete branch vs `master`: **114 files** (48 M, 66 A), two commits, direct
  descendant of `dd8c12de`; recovered source/tests/fixtures, 16 dist files, engine host integration,
  CI, docs/records, consumer manifests, and the reconciled lockfile. No unrelated app/Juice changes.
- Prepared a non-destructive isolated-worktree integration strategy and identified manual reconciliation
  for `HANDOFF.md`, `yarn.lock`, the divergent untracked reconciliation/decision copies, EOL-only
  `dist` state, and `.env` files (preserve, never stage).
- Reviewed D-N31 verbatim (motivation, documented alternatives, compatibility, dependencies,
  verification, uncertainties). It remains **proposed**; per-driver BEGIN/session evidence and the
  callback/roadmap inconsistencies remain unresolved.
- Reviewed Q9–Q14 verbatim; all remain open and are returned individually for human disposition.
- Produced a vendor qualification matrix distinguishing implementation, unit, live integration,
  independent reproduction, consumer verification, and release qualification. No live DB run was
  repeated; R1 evidence is not described as independently reproduced.
- Produced an executable integration acceptance checklist and a recommended R4 prompt.

**Verification performed in R3.** Documentation and repository inspection only. No builds, installs, tests,
or live database checks were rerun in this gate; the accepted independent review results are cited, not
re-executed.

**Files.** New records `docs/nectarine/reconciliation/r3/01..11`; updates to
`docs/nectarine/reconciliation/{README,03-capability-register,05-architecture-contracts}.md`,
`docs/nectarine/reconciliation/r1/12-remaining-blockers.md`,
`docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` (D-N34), and this file.

**Blockers.** B0-1 (Q9 integration/adoption), B0-2 (permanent gitHead exception), B0-3 (N09/N10 text),
B0-4 (release history not qualified), B0-5 (Q11 `v1/libraries`), B0-6 (Q14 tags), B0-7 (release-gate doc
drift), F-R3-01 (consumer conformance coverage), F-R3-02 (untracked record divergence), F-R3-03 (doc
drift), F-R3-04 (`apps/juice` Juice 1.0.0 pin), F-R3-05 (working-tree overlap). B0-8/9/10 closed as above.

**Next action.** Human dispositions on D-N31 and Q9–Q14, then Gate 0-R4 executes the isolated integration
and acceptance checklist. Stop before B1, main-tree adoption, merge, tag, publish, or deploy.

## 2026-12-18 — Nectarine Gate 0-R4: isolated integration candidate and verification

**Objective.** Execute Gate 0-R4 in an isolated worktree: integrate the accepted recovered `0.8.0`
baseline and reconciliation records onto a candidate branch based on `master` `dd8c12de`, verify the
acceptance checklist (`r3/10`), apply bounded documentation corrections (`r3/06`), and hand off to the
independent Reviewer. Do not merge to `master` or touch the dirty main tree, implement B1, bump versions,
tag, publish, or deploy.

**Candidate.**

- Branch `nectarine/integration-candidate-0.8.0`, isolated worktree
  `C:\Users\Stink\AppData\Local\Temp\opencode\worktrees\nectarine-integration-r4`.
- `git merge --no-ff nectarine/reconcile-0.8.0` (`b31d2b43`) onto `dd8c12de` -> candidate commit
  **`0f05bed7a3f04448128d9c30b26aa253bdfc6ed3`**; `dd8c12de` verified ancestor of both.
- Integration diff vs `dd8c12de`: **125 files, 48 modified, 77 added, 0 deleted** (7,808 insertions /
  9,173 deletions; large deletion count is the reconciled lockfile + recovery diff).

**Verification performed (R4 executor reruns at candidate; not independent reproduction).**

| Check | Command | Result |
|---|---|---|
| Immutable install | `yarn install --immutable` in fresh worktree (no `node_modules`) | exit 0; lockfile SHA-256 unchanged `0B0A…F984223`; peer warnings only |
| Nectarine typecheck | `yarn workspace @citrusworx/nectarine typecheck` | exit 0 |
| Nectarine tests | `yarn workspace @citrusworx/nectarine test` | **17/17 files, 215/215 tests passed** |
| SQL guard + negative control | guard standalone; temporary injected `"SELECT * FROM users"` fixture | guard 1/1 passed; negative control exited 1 as expected; temp file removed |
| Build/dist comparison | build against published `0.8.0` tarball | fresh Windows build **87/87 byte-identical**; committed `dist` 29 byte-identical + 58 EOL-only, 0 functional/missing/extra; committed `dist` restored |
| Pack / exports | `pack:check`; `package-exports.test.ts` | exit 0; 90 files; 5/5 tests |
| Public API | manifest/declaration inspection | 9 subpaths; version 0.8.0; peers unchanged; root `index.d.ts` content-equal; `withTransaction` on pg; no `transaction` on mg; 4 additive/non-breaking declaration changes |
| WebEngine | `yarn workspace @citrusworx/webengine typecheck` / `test` | exit 0; **6/6 files, 60/60 tests passed** |
| Live DB (disposable) | PG 17.12 temporary scripts; MySQL 8.4.13 + MongoDB 8.0.40 via `test:databases` | all passed direct checks, kernel lifecycle + Seltzer HTTP; containers/scripts/temp env removed; no credential values recorded |
| Docs corrections | bounded edits from `r3/06` on candidate | 9 current-facing docs corrected; remaining grep matches classified historical; no `extendSchema`/`validateData` in src/dist |
| Main tree preservation | `git -C G:\CitrusWorx rev-parse HEAD` / `status --porcelain` | `master` `dd8c12de`; 75 entries before and after (61 M, 14 untracked; diff 0); no `.env` staged |

**Records.** New R4 deliverables `docs/nectarine/reconciliation/r4/01..15`; updated
`docs/nectarine/reconciliation/README.md`, decision register Part 3c, and this file.
Documentation corrections were committed as docs-only commits on the candidate branch (release-gates
file separated from Nectarine docs per `r3/06` separation guidance).

**Not done / limits.** No main-tree adoption or merge to `master`; no B1 or proposed transaction
contracts; no version bump, tag, publish, deploy, or history rewrite. R4 live database reruns are
executor evidence, not independent reproduction. F-R3-01 remains open (application conformance is not
covered by tracked-fixture SQL guard or consumer contract tests). Release qualification remains
**none**; D-N31 remains **proposed**; Q9–Q14 remain **open**.

**Next action.** Independent engineering review of the candidate branch and R4 records; human
dispositions on D-N31 and Q9–Q14 (including Q9 adoption mechanism for the dirty `master` tree). Stop
before merge to `master`, B1, tag, publish, or deploy.