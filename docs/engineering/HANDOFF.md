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

## 2026-12-17 — Corner Slice Pizza benchmark (Stages 1–2)

**Objective.** Build a small working carryout ordering site for the WebEngine
architect/developer/reviewer benchmark: server-rendered menu, Sig.js configurator
and cart, Juice theme, Seltzer order boundary, Nectarine schema/query contract,
and durable demo orders.

**Agent record.** Stage 1 ran as the `webengine-architect` role and stopped at
the Developer handoff. Stage 2 ran as the `webengine-developer` role in the same
session after the operator asked to continue; this is a disclosed fallback
because no `webengine-developer` subagent is available here. No separate
OpenCode agent invocation or model pin occurred. Skills loaded through the skill
tool: `webengine-architect`, `juice-developer`, `sigjs-developer`,
`seltzer-developer`, `nectarine-developer`, and `webengine-compliance`.

**Completed.**

- App scaffold at `apps/corner-slice` (git-ignored local app), with orchestrator
  package and `@citrusworx/corner-slice-shared`.
- WebEngine kernel boot (`core`, `web`, `nectarine`), explicit Seltzer routes,
  server-rendered pages, Sig islands, and a generated Juice app theme.
- Cart continuity in `localStorage`; authoritative server pricing in integer
  cents; order + line price snapshots; file store and Nectarine pg executor.
- Duplicate protection with Seltzer `Idempotency-Key` plus durable unique key;
  controlled 503 failure and retry path; persisted receipts.
- Theme drift and contrast scripts, unit tests, and a Playwright acceptance
  script that starts the normal entry point on an ephemeral port.

**Files.** `apps/corner-slice/**` (see its README for the route and order-flow
maps), `apps/corner-slice/design/*`, `apps/corner-slice/test/*`,
`apps/corner-slice/scripts/acceptance.mjs`. Root `yarn.lock` gained workspace
resolution during install; the pre-existing user changes in that file were
preserved. No core library source changed.

**Architectural decisions.**

- Multi-page server HTML + Sig islands, because Sig.js 2.0.0 has no SSR and
  `mount` replaces children. No hydration claim.
- Kernel `WebEngine.init()` is the entry; Seltzer is wired explicitly because
  `startSeltzerFromKernel` would also expose unpriced generated CRUD.
- Submission accepts identifiers/quantities/name only; client totals are
  ignored. `orders.idempotency_key` is unique; replay works after restart.
- Default file store is a zero-setup local fallback. With `PG_*`, the same
  boundary uses Nectarine compiled queries through the pg adapter in one
  transaction. Both modes compile and assert the Nectarine contract at boot.

**Validation performed.**

- `yarn workspace @citrusworx/corner-slice build`, `typecheck`, and `test`
  passed (3 test files, 7 tests).
- `yarn theme:check` and `verify:theme` passed; 14 used text/background pairs
  meet AA (nav 6.50, footer 11.55, order action 4.72).
- `node scripts/acceptance.mjs` passed all gates: build/startup, direct `/menu`
  HTML, live price and cart updates, continuity, invalid option/no row,
  client-total rejection, persisted receipt and restart, duplicate replay,
  503/retry with cart intact, keyboard/focus, and 375 px overflow.
- Disposable Postgres 17 container on port 55432: `yarn migrate` created
  `orders` and `order_lines`; inserts, line snapshots, unique-key replay, and
  restart replay were inspected with `psql`. `GET /api/health` reported
  `store: "postgres"` and Nectarine connected.

**Known gaps.** WebEngine's `web` module has no renderer; Seltzer hand routes
provide HTML. Seltzer has no global response-header hook; headers are attached
per response. File mode does not execute Nectarine SQL. Sig `bindList` is
experimental. Cart state is client-only until checkout. No core library
changes or production claims.

**Next action.** Stage 3: `webengine-reviewer` independently reruns the gates
using `apps/corner-slice/README.md` and `scripts/acceptance.mjs`, loading
`webengine-compliance`. The Developer handoff with exact reproduction context
is the final benchmark response.

## 2026-12-17 — Corner Slice visual direction implemented (Stage 2 continuation)

**Objective.** Apply the approved mobile/desktop design brief to the existing
app: visible radio-card pizza choices, server/client preselection, a readable
cart with explicit details/quantity/line-total spacing, horizontal mobile
quantity controls, premium original food art, and comparable before/after
screenshots.

**Completed.**

- Replaced the pizza dropdown with native radio cards; size and topping are
  full-label radio cards with checked, selected-surface, and focus states.
- Featured links use `?pizza=<id>#builder`; server HTML checks the radio and
  renders the matching price, and the Sig builder reads
  `#builder[data-selected-pizza]`.
- Added `front/src/app.css` with only E1 (cart/quantity reflow), E2
  (radio-card selected/focus), and E3 (responsive food art), documented in
  `apps/corner-slice/design/exceptions.md`.
- Rebuilt the cart with `[list-content]` and `[list-trailing]`: labeled line
  total, `− / Qty / +` group, long-label wrapping, and two-digit quantities.
  Subtotal/checkout is a separate group.
- Added original textured SVG food art and a two-column desktop hero, one
  column on mobile. Hosted image generation was attempted and failed with
  `Invalid credential`; original local art is the fallback.
- Added `design/visual-brief.md`, `design/exceptions.md`,
  `design/review/README.md`, and matching before/after captures at 1440 and
  375 px. The populated cart fixture has two configurations, a long option
  label, and quantity 10.

**Validation.** `theme:check`, `verify:theme`, `build`, `typecheck`, `test`, and
`verify` all passed. The acceptance suite now covers preselection, 2 px
selected border/focus ring, the two-configuration cart fixture, horizontal
quantity controls, 77×49 px targets, long-text fit, and no overlap/overflow.
Evidence is in `design/review/after` and `design/review/acceptance.txt`.

**Remaining gaps.** Juice 2.0.0 lacks a responsive complex list/trailing
primitive, label-card selected/focus recipes, and a responsive image utility.
These are covered only by E1–E3. No canonical theme source change was needed;
the existing generated theme remains the single color/typography/surface
source. No core library changes.

**Next action.** Human visual approval of `design/review/after` against
`design/review/before`, then independent Reviewer recheck of the affected
usability and theme gates.
## 2026-12-17 — Builder pass: one menu, illustrated options, live preview

**Objective.** Scope the approved baseline to the builder: one pizza-choice set,
illustrated sizes and toppings, a larger responsive live preview, and the
existing ordering behavior.

**Completed.**

- Removed the duplicate menu grid. `/menu` is now the builder with one card per
  pizza; homepage featured links still preselect through
  `?pizza=<id>#builder` and the server-rendered radio/price agrees with the Sig
  builder.
- Added relative-size pizza illustrations and ingredient thumbnails for all
  sizes and toppings. Each image is decorative beside a visible label and the
  whole native radio label is selectable.
- Added a larger preview: right of all choices on desktop, between pizza and
  size/topping choices on mobile. It updates pizza image, name, size, and
  topping through the existing signals; the image is the base pizza and the
  topping is always named in text.
- Extended the documented exceptions with E4 (preview grid areas) because
  Juice grids have no named areas or per-breakpoint child order. E1–E3 remain
  scoped and unchanged in intent.
- Added `design/review/capture-builder.mjs` and evidence in
  `design/review/builder`: default and configured (Large + Hot honey) captures
  at 1440 and 375, preview closeups, and `geometry.json`.

**Validation.** `theme:check`, `verify:theme`, `build`, `typecheck`, `test`, and
`verify` passed. Browser acceptance covers one pizza-choice set, seven option
images, preview image/name/size/topping updates, desktop right placement,
mobile preview before size controls, 3-choice reachability, preselection, and
no overflow. The accepted cart geometry remains: quantity row horizontal,
77×49 px targets, no overlap, long label and quantity 10 fit.

**Next action.** Human visual review of `design/review/builder`, then Reviewer
recheck of builder layout/selection gates. Homepage and cart remain the
approved baseline.
## 2026-12-17 — Corner Slice Phase 2 catalog proposal (planning only)

**Objective.** Plan the expansion from the approved pizza app to a 40–60
product restaurant catalog without changing the approved homepage, cart, or
pizza builder and without modifying core WebEngine libraries.

**Status.** No application implementation started. The proposal is in
`apps/corner-slice/docs/phase-2/`:

- `README.md` — executive findings and five approval decisions
- `01-audit-and-requirements.md` — current audit and 47-product catalog
- `02-product-architecture.md` — standard/configurable/bundle model,
  validation, pricing, snapshots, pizza compatibility adapter
- `03-nectarine-data-and-query.md` — verified capability matrix, proposed
  catalog/cart/order tables, indexes, and named-query patterns
- `04-menu-theme-imagery.md` — routes, product presentations, Juice/theme
  evaluation, and photography specification
- `05-implementation-plan.md` — phased delivery, mixed-cart acceptance matrix,
  and capability research register

**Key findings.** The current domain is pizza-specific in `shared/src/menu.ts`,
`shared/src/pricing.ts`, `front/src/cart-store.ts`, and the order schema. A
generic catalog model is required before adding categories. Nectarine supports
the needed tables, FKs, unique indexes, JSONB, named queries, and migrations,
but does not emit joins, limit/offset, group-by, or general CHECK constraints.
Unknown query keys can be silently ignored; every new query must be compiled
and asserted. Composite primary keys must be modeled as surrogate ids plus
unique indexes.

**Proposed preservation.** `/menu`, the pizza builder, the approved homepage,
and E1–E4 remain intact. `/catalog` is proposed first for the expanded menu.
The order boundary keeps the old pizza payload and `order_lines`; generic
`order_items` and modifier snapshots are additive. PostgreSQL is the full
Nectarine path; the development file/memory store remains app-local.

**Next action.** Human approval of the five decisions in
`docs/phase-2/README.md`. No substantial implementation until then.
## 2026-12-17 — Corner Slice Phase 1 catalog domain implemented

**Objective.** Implement the approved Phase 1 catalog domain, seed, Nectarine
resources, additive order schema, query contracts, generic pricing/validation,
and legacy pizza adapter, preserving the approved visual/functional baseline.

**Completed.**

- `shared/src/catalog/`: generic types, snapshot validation, configuration
  pricing, and legacy pizza adapter.
- `back/src/catalog/seed.ts`: versioned 47-product seed (8 categories, 75
  variants, 10 modifier groups, 38 options, 5 bundles).
- `back/src/schemas/catalog/*`: 12 catalog tables, 16 reads, 12 idempotent seed
  writes, and API contract.
- `back/src/schemas/order/*`: additive `order_items`,
  `order_item_modifiers`, and `order_bundles`; legacy `orders`/`order_lines`
  retained. Legacy query key renamed from `order_item` to `order_line`.
- `back/src/catalog/sql.ts`: compile-and-assert contract plus recursive guard
  for unsupported query keys.
- `scripts/sql-report`, `scripts/nectarine-probes`, tests, and Phase 1
  checkpoint/evidence docs.
- `seed.ts` now applies the versioned seed to PostgreSQL when `PG_*` is set and
  keeps the development file fallback otherwise.

**Validation.** `build`, `typecheck`, `test` (7 files/33 tests), and full
browser `verify` passed. A disposable PostgreSQL 17 database migrated to 18
tables and accepted the seed counts. All 216 valid legacy pizza combinations
match the approved `resolveOrder` output. Generated SQL was inspected for all
34 catalog/seed/order queries; no joins/limit/offset/group-by appear.

**Gaps.** No Phase 2A routes/UI, bundle execution, promotions, server cart, or
catalog PG read loader yet. N01–N08 remain Nectarine capability gaps with
application-level guards; no core library changes.

**Next action.** Human review of the Phase 1 checkpoint in
`apps/corner-slice/docs/phase-2/phase-1-checkpoint.md`; await authorization for
Phase 2A.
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

## 2026-12-20 � Nectarine Gate 0 human review and approval

**Objective.** Walk the six Gate 0 documents with the repository owner, reproduce their load-bearing
claims independently, record errata, and decide the six `proposed` items case by case.

**Approved.** D-N23 (baseline is content), D-N24 (seed atomicity), D-N25 (one acquisition timeout),
D-N26 (Mongo named queries independent of transactions), D-N28 (compiler first, widened by D-N31 to
schema YAML), D-N30 (provenance standard, amended by D-N32). D-N29 stays `exception`; D-N06, D-N19 and
D-N20 stay `proposed`; Q9-Q14 stay open.

**Independently reproduced.** Published tarball vs release branch: 90/90 files equal after CRLF
normalization (87 under `dist`, plus `package.json`, `README.md`, `LICENSE`); eight registry versions
with `0.7.0` absent and every publish time matching to the second; `gitHead` `d710fe0` unresolvable;
`master` 0.6.0/84 `dist` vs branch 0.8.0/87; one nectarine tag; both release commits touching only
`CHANGELOG.md` and `package.json`; the 65-file +2050/-115 delta; C5's MySQL change in both sources.
Compiler probes reproduced N01/N02/N04/N05/N06/N07 exactly, including the `ON DELETE CASCADE` error text.

**Findings added.** N11 � canonical-shape `count: true` is silently discarded (`normalize.ts:202-215`
gates the rejection on Blackwater). N12 � unknown schema keys are silently ignored, which is why D-N31
widens D-N28. P08 � `models/blog/post/schema.yml` does not compile and teaches the wrong enum form.

**Errata recorded, documents unedited.** E-1 "74 working-tree entries" is 75, of which three carry
content changes. E-4 "57 dist files" is 56. E-5 "87/87" is 90/90. E-6 �5.4 contradicts D-N18 on
`onRollback`. E-7 `TransactionPhase` cannot express �5.1's table. E-8 `createPgAdapter` gains an options
parameter rather than being preserved. E-9 the new factories have no stated module path and cannot be
root exports.

**Files.** `docs/nectarine/reconciliation/06-gate-0-human-review.md` (new),
`docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` (statuses, heading, D-N31, D-N32),
this file.

**Validation.** Registry fetches, `git` inspection, `git archive` and tarball extraction, SHA-256 content
comparison with a mutation control, and compiler probes through the installed 0.6.0 `dist`. One false
pass was produced and discarded: the first tarball comparison used a helper named `H`, which PowerShell
resolved to `Get-History`, so every comparison threw and the counter never moved. The rerun used a
distinct name, `Stop` error preference, and a control that proved detection works. No build, test, or
database run.

**Not authorized.** Track A, B2 and later, any merge of `chore/release-cut-2026-12-03`, version bump, tag,
publish or deploy. R6 (`src -> dist` rebuild equality) is still unperformed. The live MySQL and MongoDB
gates remain open.

**Next action.** B1, contracts only, against the eight constraints in the review record �5. The eight
constraints are the definition of done.

## 2026-12-21 � Nectarine B1: contract vocabulary

**Objective.** Execute B1 of the unified roadmap: error taxonomy, diagnostic types and exported
aliases only, with no behaviour change.

**Completed.** Driver-free `src/contracts/` module exported from the package root and from a new
`"./contracts"` subpath. `NectarineErrorCode`, `NectarineError`, `TransactionError` with a derived
`committed` flag; `TransactionOutcome`, `TransactionPhase` completed with `validate`, `acquire` and
`afterRollback` (E-7); `TransactionFailure`, `TransactionContext`, `IsolationLevel`;
`DiagnosticSeverity`, `DiagnosticOperation`, `NectarineDiagnosticCode`, `DiagnosticEvent`,
`DiagnosticHandler`. `NECTARINE_TX_UNSUPPORTED_VENDOR` added to the code union (E-13). No adapter is
imported, so the root-export isolation test still holds and the future `create*Connection` factories
stay on adapter subpaths (E-9).

**Files.** `libraries/nectarine/src/contracts/{errors,diagnostics,index}.ts`,
`src/contracts/contracts.test.ts`, `src/index.ts`, `src/package-exports.test.ts`, `package.json`,
the rebuilt `dist/` (`index.*` plus `dist/contracts/`), `docs/nectarine/b1-contracts.md`, and the
errata row E-13 in the Gate 0 review record.

**Validation.** `typecheck` clean; `build` clean; `vitest run src/contracts/contracts.test.ts
src/package-exports.test.ts` 10/10 pass, including the manifest check that every export target exists.
Full suite 192 pass / 24 fail: every failure is a Blackwater app-fixture test resolving
`apps/blackwatersound/...`, which has zero tracked files at `HEAD`, so those failures are environmental
and pre-date this change. `dist` content diff is `index.js`, `index.d.ts`, `index.js.map`, and the new
`dist/contracts/`; the rest of the `dist` noise is line-ending only.

**Not done.** No adapter change, no diagnostics delivery, no `inspect()`, no transaction
implementation, no `verify:release-provenance` script, no live database. Existing error classes still
extend `Error` directly (B2 preserves `instanceof` when rebasing them).

**Next action.** Decide whether `verify:release-provenance` joins B2 or becomes its own step, then B2
(diagnostics + `inspect()`, adapter errors gain `code`).

## 2026-12-21 � Nectarine B2: diagnostics, inspect, coded errors, provenance gate

**Objective.** Execute B2 (diagnostics delivery, `inspect()`, adapter errors gain `code`) and the
`verify:release-provenance` gate that the Gate 0 review moved from B1 to B2.

**Completed.** `src/diagnostics/emitter.ts` with per-code detail allowlists, handler isolation and a
default sink; `NectarineDiagnosticCode` narrowed to the five codes that have producers; `AdapterOptions`
and `DatabaseDiagnostics` contracts; all three adapters throw `NectarineError` with stable codes while
keeping the exact message text (query failures keep the driver message and carry `cause`); `inspect()` on
all three; Postgres emits connect, disconnect, query-failed and idle-client events.
`scripts/verify-release-provenance.mjs` implements PR-2, PR-3, PR-4, PR-5 and PR-8 with an export-surface
snapshot; flags `--offline`, `--skip-build`, `--update-exports`.

**Files.** `libraries/nectarine/src/diagnostics/*`, `src/contracts/{diagnostics,connection}.ts`,
`src/adapters/{pg,ms,mg}/*`, `src/package-exports.test.ts`, `src/provenance.test.ts`,
`scripts/verify-release-provenance.mjs`, `export-surface.json`, `package.json`, rebuilt `dist/`,
`docs/nectarine/b2-diagnostics-and-provenance.md`, this file.

**Validation.** `typecheck` clean; `build` clean; targeted suites 99/99; full suite 201 pass / 24 fail,
the failures being the same Blackwater app-fixture tests as before B2 (`apps/blackwatersound` has no
tracked files at `HEAD`). The gate was run with and without `--skip-build`.

**Gate result at HEAD.** PR-5 PASS: 68 built `.js`/`.d.ts` files are content-identical to committed
`dist` � the R6 technique applied to `master`, not to 0.8.0. PR-8 PASS. PR-2 FAIL (manifest 0.6.0,
status 0.5.0, published 0.8.0), PR-3 FAIL (0.4.0, 0.5.0, 0.8.0 absent from the changelog), PR-4 FAIL
(28 uncommitted entries). Those three are real repository defects the gate exists to catch.

**Known limits.** Diagnostics events are wired for Postgres only; MySQL and MongoDB have coded errors
and `inspect()` but emit no events until B3. The gate is not part of `verify`, because PR-4 correctly
fails on a dirty tree. R6 for 0.8.0 remains open.

**Next action.** B3: `open()` and unified `create*Connection` factories on adapter subpaths,
`withPinnedClient`, remaining adapter diagnostics.

## 2026-12-21 � Nectarine B3: unified connections, open, pinned clients

**Objective.** Execute B3: `open()`, unified `create*Connection` factories on adapter subpaths,
`withPinnedClient`, and the MySQL/Mongo diagnostics deferred from B2.

**Completed.** `open()` on all three adapters. `createPgConnection`, `createMysqlConnection` and
`createMongoConnection` on their subpaths, never the root (E-9, now asserted by
`package-exports.test.ts`). `PgSql.withPinnedClient({ handler })` � one client, `query` plus `driver()`,
release in `finally`, no `BEGIN`/`COMMIT`, `withTransaction` untouched. `ConnectionPoolOptions`,
`NectarineConnectionOptions`, `QueryFn`, `PinnedClient`, `WithPinnedClientOptions`; `AdapterOptions`
gains `pool`, applied as `connectionLimit`/`idleTimeout`/`connectTimeout` on MySQL and
`maxPoolSize`/`maxIdleTimeMS`/`connectTimeoutMS` on MongoDB. MySQL and MongoDB now emit connect,
connect-failed and disconnect events, and MySQL emits query-failed with a coded error keeping the
driver message as `cause`.

**Defaults preserved.** With no pool option the drivers receive exactly their previous arguments,
including the one-argument `new MongoClient(uri)`; a test caught the empty-options regression and the
code now omits the second argument entirely.

**Files.** `libraries/nectarine/src/contracts/connection.ts`, `src/adapters/{pg,ms,mg}/*`,
`src/package-exports.test.ts`, `export-surface.json`, rebuilt `dist/`,
`docs/nectarine/b3-connections-and-pinning.md`, this file.

**Validation.** `typecheck` clean; `build` clean; affected suites 108/108; full suite 211 pass / 24 fail,
the same pre-existing Blackwater fixture failures. Gate: PR-5 PASS (68 built files equal committed
`dist`), PR-8 PASS after recording the five new contract names and three factories; PR-2, PR-3 and PR-4
remain real failures.

**Not done.** No statement policies (`statementTimeoutMs` stays gated per D-N19), no
`onConnect`/`onDisconnect`, no `AsyncLocalStorage` scope so nested transactions inside a pinned scope are
not yet rejected (Q5 needs B4), pinning is Postgres-only, and MongoDB emits no query-failed event until
B6.

**Next action.** B4: `AsyncLocalStorage` scopes and a managed `transaction()` on Postgres with
begin/commit/rollback/unknown outcomes.

## 2026-12-21 � Nectarine B4: managed transactions on Postgres

**Objective.** Execute B4 after an explicit design review: per-adapter `AsyncLocalStorage` scopes and
`PgSql.transaction()` with proven outcomes.

**Design approved before code (D1�D5).** Handler errors reject the original error; `onCommit` failure
rejects `AFTER_COMMIT_FAILED` with `committed: true`; no savepoints until B5; no `timeoutMs` (D-N19);
`NECTARINE_TX_ACQUIRE_FAILED` added rather than mislabelling acquire failures as begin failures.

**Completed.** `src/transactions/scopes.ts` (per-adapter ALS in a `WeakMap`, `assertNoNestedScope`, scope
factories) and `src/transactions/managed.ts` (`runManagedTransaction`, `beginStatement`), plus
`PgSql.transaction()`. Outcomes are `committed`, `rolledBack` or `unknown`; a failed COMMIT is never
reported as a rollback; a failed ROLLBACK reports through `onUnknown` (E-6) and destroys the client; a
transaction that never began fires no callback and reports `began: false`. The scope settles before
release and before callbacks, release is once-only, suspect sessions are destroyed, a throwing lifecycle
callback is appended to `suppressed`, and an expired client throws `TX_CLIENT_EXPIRED` without reaching
the driver. `withPinnedClient` now establishes a pinned scope, so Q5's rejection is real.

**Files.** `libraries/nectarine/src/contracts/{transaction,errors}.ts`,
`src/transactions/{scopes,managed}.ts` and their tests, `src/adapters/pg/pgz.ts`,
`src/adapters/pg/pgz.test.ts`, `export-surface.json`, rebuilt `dist/`,
`docs/nectarine/b4-managed-transactions.md`, this file.

**Validation.** `typecheck` clean; `build` clean; transaction suites 17/17; Postgres adapter suite 34/34;
full suite 232 pass / 24 fail (the same pre-existing Blackwater fixture failures); gate PR-5 PASS
(74 built files equal committed `dist`) and PR-8 PASS after snapshot update. A disposable Postgres 17
container on 127.0.0.1:55433 confirmed commit, rollback-on-throw with no residual row, READ ONLY
rejection, SERIALIZABLE acceptance, nested rejection and `inspect()` pool counts; the container was
removed afterwards.

**Not done.** Savepoints (B5), `nestedPinnedScope: "allow"` policy, transaction diagnostic events,
MySQL/Mongo transactions (absent by decision), statement timeouts (gated). The live check is manual and
not part of `yarn test`.

**Next action.** B5: savepoints, the pinned-scope allow policy, expiry coverage, acceptance items 34�36.

## 2026-12-21 � Nectarine B5: savepoints and the pinned-scope policy

**Objective.** Execute B5: `tx.savepoint`, `nestedPinnedScope: "allow"`, expiry coverage, and
acceptance items 34�36.

**Completed.** `SavepointClient`, `SavepointOptions`, `TransactionClient.savepoint`. Generated names are
`sp_N`; explicit names must match `[A-Za-z_][A-Za-z0-9_]{0,62}` and are rejected with
`NECTARINE_CONFIG_INVALID` before any SQL. Success emits `SAVEPOINT`/`RELEASE`; a throwing handler emits
`ROLLBACK TO`/`RELEASE`, reports `rolledBack` and rethrows the handler error; a failed `ROLLBACK TO`
reports `unknown` and raises `TX_ROLLBACK_FAILED`. Savepoint clients expire with the transaction. The
`nestedPinnedScope` policy allows a transaction inside a pinned scope while still rejecting
transaction-in-transaction; the allowed transaction uses its own pooled client, so the sessions stay
independent.

**Files.** `libraries/nectarine/src/contracts/{transaction,connection}.ts`,
`src/transactions/{scopes,managed}.ts` and their tests, `src/adapters/pg/pgz.ts` and its test,
`export-surface.json`, rebuilt `dist/`, `docs/nectarine/b5-savepoints-and-policy.md`, this file.

**Validation.** `typecheck` clean; `build` clean; transaction suites 25/25; Postgres adapter suite 35/35;
full suite 241 pass / 24 fail (the same pre-existing Blackwater fixture failures); gate PR-5 PASS
(74 built files equal committed `dist`) and PR-8 PASS after snapshot update. A disposable Postgres 17
container confirmed that a savepoint discard leaves `a` and `c` while dropping `b`, that `onRollback`
fires, that a hostile savepoint name is refused, and that the table survives; the container was removed.

**Not done.** No savepoint or transaction diagnostic events; the allow policy is per adapter; savepoint
depth is unmeasured; the live checks remain manual; MySQL and MongoDB still have no transaction surface.

**Next action.** B6: `createNectarineRuntime` and `execute`, with Mongo named queries routed through the
runtime.

## 2026-12-21 � Nectarine B6: driver-free resource runtime

**Objective.** Execute B6: `createNectarineRuntime` and `execute`.

**The constraint, recorded plainly.** B6 depends on B1 plus C-recovery, and C-recovery is A7 (Track A),
which is not authorized. The recovered Mongo executor exists only on the unmerged release branch. B6
therefore implements the SQL runtime and refuses MongoDB-shaped resources with
`NECTARINE_RUNTIME_UNSUPPORTED` instead of compiling collection YAML as SQL. That guard is temporary and
is deleted when A7 lands.

**Completed.** `ResourceExecuteArgs`, `ResourceHandler`, `NotImplementedResult`, `NectarineRuntime` and
`CreateNectarineRuntimeOptions`; `src/runtime/index.ts` with precedence filter ? named handler ? catch-all
? compile ? execute; `read` as an alias of `get`; an unbound policy that throws or returns a typed
sentinel; `inspect()` delegating to a supplied source and refusing without one; `createNectarineRuntime`
exported from the root because it is driver-free.

**Files.** `libraries/nectarine/src/contracts/{runtime,errors,index}.ts`, `src/runtime/{index.ts,
runtime.test.ts}`, `src/index.ts`, `src/package-exports.test.ts`, `export-surface.json`, rebuilt
`dist/`, `docs/nectarine/b6-resource-runtime.md`, this file.

**Validation.** `typecheck` clean; `build` clean; runtime suite 11/11; package export suite passes with
the root factory asserted and adapter factories still absent; full suite 254 pass / 24 fail (the same
pre-existing Blackwater fixture failures). A disposable Postgres 17 container executed a compiled
parameterized query and an unparameterized `read` query through the runtime, reported
`inspect().vendor === "postgres"`, and confirmed the Mongo guard; the container was removed.

**Not done.** No MongoDB execution (A7), no runtime diagnostic events, `inspect()` requires a source,
`filter` is whole-runtime, and handler keys are unchecked strings.

**Next action.** B7: `runMigrations` alias with top-level callbacks and `applySeeds` with atomicity.

## 2026-12-21 � Nectarine B7b: seeds; B7 split approved

**Design review first.** B7 was split after review: B7a (migrations) shipped separately, and seeds were
designed explicitly because **no seed implementation exists in master or on the release branch** � the
only seed references are `fallback.seed` config and a diagnostic operation name. The approved model is
library-compiled SQL (`compileSeedInsert`), not references to existing named queries, and `verify` was
deliberately deferred.

**Completed (B7b).** `SeedDocument`, `SeedCounts`, `SeedRunEntry`, `SeedRecordHandler`, `SeedTransaction`
and `ApplySeedsOptions`; `compileSeedInsert` with validated identifiers, multi-row placeholders and
Postgres `ON CONFLICT DO NOTHING` (`skip` refused on MySQL); `applySeeds` with `atomic: all | document |
none`, refusal rather than downgrade when no managed transaction is supplied, counts from
`rowCount`/`affectedRows`, strict record validation, per-document handlers, `SeedRunError` carrying
surviving entries, and callbacks that fire only after the run succeeds. MongoDB seeds are refused until
A7, matching B6.

**Files.** `libraries/nectarine/src/contracts/{seeds,index}.ts`, `src/compiler/{seeds,seeds.test}.ts`,
`src/migrate/{seeds,seeds.test}.ts`, `src/compiler/compiler.ts`, `src/migrate/index.ts`, `src/index.ts`,
`export-surface.json`, rebuilt `dist/`, `docs/nectarine/b7-migrations-and-seeds.md`, this file.

**Validation.** `typecheck` clean; `build` clean; migrate suite 15/15; seed suites 19/19; full suite
**278 pass / 24 fail** (the same pre-existing Blackwater fixture failures). A disposable Postgres 17
container confirmed three inserts, `inserted: 0, skipped: 3` on a conflicting rerun, and � the important
one � an `atomic: all` run whose second document failed left the row count unchanged, proving the first
document rolled back. The container was removed.

**Not done.** No `verify`, no MySQL `conflict: "skip"`, no MongoDB seeds (A7), no seed diagnostic events,
handler counts are self-reported, and `compileSeedInsert` is new compiler surface rather than recovered
source.

**Next action.** Release work, or A7 (C-recovery re-landing) to unlock MongoDB execution and seeds.

## 2026-12-21 � Nectarine A1: strict declarative validation

**Objective.** Execute A1: reject unknown or unsupported declarative keys with resource, method, query
name and offending key, after normalising supported aliases; widened to schema YAML by D-N31.

**Completed.** `src/compiler/validate.ts` with per-method allowed sets for canonical and Blackwater
queries, nested `insert`/`exists` checks, and model/field/index key sets for DDL. Wired into
`compileQuery` (context-free) and `CCompiler.buildQuery` (full `resource.method.query` message), plus
`collectModels`, `parseObjectField` and `parseIndexEntry`. `onConflict` is recognised but its contents
stay with the existing, clearer `Unknown onConflict key` check. `collection` stays a recognised model key
so MongoDB schemas remain parseable until A7.

**Effect.** `limit`, `offset`, `join`, `joins`, `groupBy`, `group_by`, `having` and canonical `count` now
throw instead of compiling to a broader statement. Schema `constraints`, field `values`/`required` and
unknown index keys now throw instead of being ignored. `insert.set` is rejected; `compileInsert` never
honoured it.

**Files.** `libraries/nectarine/src/compiler/{validate,validate.test}.ts`, `sql.ts`, `compiler.ts`,
`ddl.ts`, rebuilt `dist/`, `docs/nectarine/a1-strict-validation.md`, this file.

**Validation.** `typecheck` clean; `build` clean; `validate.test.ts` 8/8; `compiler.ops` 33/33 with its
existing `only valid on INSERT` expectation preserved; full suite **286 pass / 24 fail**, the same
pre-existing Blackwater app-fixture failures. No database run was needed.

**Known consequences.** `models/blog/post/sql.yml` (`insert.set`) and `models/blog/post/schema.yml`
(`required`, `values`, `default: {fn: uuid_v4}`) now fail loudly; both were already wrong, and failing is
the intended outcome. `where`/`orderBy` inner keys remain outside A1's scope.

**Next action.** Release reconciliation (PR-2/PR-3), then A2.

## 2026-12-21 � Nectarine release candidate 0.9.0 prepared

**Objective.** Set up the 0.9.0 release candidate after A1: version, changelog, status records and gate
semantics. Nothing published, tagged or pushed.

**Decisions.** Candidate version **0.9.0** (Q10's recommendation; the B-series added public surface and A1
tightened validation). The 0.4.0 and 0.5.0 changelog entries are **reconstructed** from
`nectarine-status.md` and the release checklist, labelled as reconstructed, because neither publish
committed an entry. D-N33 records the gate split.

**Gate change (D-N33).** `verify-release-provenance --pre-publish` compares manifest, changelog and the
status release candidate, and requires the candidate to be greater than the published version; npm
equality is a post-publish check. PR-3 exempts the candidate from the cut-disclosure rule.

**Files.** `libraries/nectarine/package.json` (0.9.0), `libraries/nectarine/CHANGELOG.md` (0.9.0, 0.8.0,
reconstructed 0.5.0/0.4.0), `docs/nectarine/nectarine-status.md`, `libraries/nectarine/README.md`,
`docs/webengine/library-release-gates.md`, `libraries/nectarine/scripts/verify-release-provenance.mjs`,
`docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md` (D-N33),
`docs/nectarine/release-0.9.0.md`, this file.

**Validation.** `typecheck` and `build` clean; 86 built files equal committed `dist`; gate with
`--pre-publish` passes PR-2, PR-3, PR-5 and PR-8, with PR-4 passing on a committed tree. Full suite remains
**286 pass / 24 fail**.

**Blocker for publishing, recorded not hidden.** `yarn verify` runs the test suite, and 24 Blackwater
fixture tests resolve `apps/blackwatersound/...`, which has no tracked files at `HEAD`. They cannot pass in
this checkout. Publishing needs a checkout that contains that app, or the fixture tests relocated to the
application repository, or an explicit decision to publish on current evidence.

**Not done.** No tag (Q14), no publish, no push, no post-publish PR-1/PR-6/PR-7 checks.

**Next action.** Decide the test-fixture blocker, then run the manual publish sequence in
`docs/nectarine/release-0.9.0.md`.

## 2026-12-21 � Nectarine: application-coupled tests replaced; verify green

**Trigger.** The 0.9.0 candidate could not pass `yarn verify` because 24 tests resolved
`apps/blackwatersound/...`, an application directory with no tracked files that is being replaced at 1.0.

**Decision.** A library suite that requires an application checkout is a coupling defect, not coverage.
The app-shaped suites were removed and their compiler coverage replaced rather than dropped.

**Removed.** `compiler.blackwater.test.ts`, `compiler.blackwater.ddl.test.ts`,
`no-hardcoded-sql.test.ts`, and four application-path tests in `config/api.test.ts`.

**Added.** `compiler/blackwater.selfcontained.test.ts` with ten declarations covering fragment constants,
bound placeholders, `read`?`get`, UPDATE placeholder remapping, DELETE, INSERT with RETURNING,
COUNT/EXISTS, ON CONFLICT, JSONB containment with `::jsonb`, and DDL ordering with JSONB, enum CHECK and
indexes.

**A1 follow-up found while probing.** `compileQuery(query, "read")` rejected every Blackwater key because
`read` is not a `CrudMethod` key. Validation now falls back to the dialect union for an unknown method, and
`compileQuery` normalises the documented alias through `resolveCrudMethod` before the type check. Both are
covered by the alias test.

**Files.** `libraries/nectarine/src/compiler/{sql,validate}.ts`,
`src/compiler/blackwater.selfcontained.test.ts`, `src/config/api.test.ts`, rebuilt `dist/`,
`docs/nectarine/release-0.9.0.md` �5, `libraries/nectarine/CHANGELOG.md`, this file.

**Validation.** `yarn workspace @citrusworx/nectarine verify` � **exit 0**: typecheck, build,
**293/293 tests across 24 files**, and `pack:check` reporting `citrusworx-nectarine-0.9.0.tgz`,
132 files, 109.8 kB.

**Not done.** No tag, publish or push. Q14 (retroactive tags) remains open; post-publish PR-1/PR-6/PR-7
cannot run yet.
