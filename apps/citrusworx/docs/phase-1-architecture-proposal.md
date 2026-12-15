# Phase 1 — Requirements and Architecture Proposal

CitrusWorx official website. **Proposal only — no implementation until approved.**

---

## 1. Requirements (derived from the brief, ranked)

**R1 — Identity.** A recognisable, non-generic public identity: Swiss/industrial/editorial, engineered
rather than decorated, citrus accent used sparingly, distinctive in both light and dark.

**R2 — Comprehension.** A visitor understands (a) what CitrusWorx is, (b) what the ecosystem contains,
(c) what is shipped vs in development vs research.

**R3 — Honesty.** No claim beyond the verified register in Phase 0 §6.1. Status is visible, not implied.

**R4 — Reference implementation.** The site itself must demonstrate the stack: Juice attributes for
structure and identity, Sig only where reactive behaviour is justified, no Tailwind/React/Bootstrap.

**R5 — Reusable theme.** One CitrusWorx theme, consumable by future CitrusWorx sites, apps and docs,
plus a living showcase for human review and visual regression.

**R6 — Production quality.** WCAG 2.2 AA target, LCP ≤ 2.5 s / INP ≤ 200 ms / CLS ≤ 0.1 as *targets*,
per-page metadata, sitemap, structured data only where true.

**R7 — Evaluation.** Operational evidence on the revised `juice-developer` skill without distorting the site.

**Non-goals:** CMS, accounts, database, search service, payment, AI features, dashboards, testimonials,
fabricated metrics, a public online Juice editor.

---

## 2. Audiences

| Audience | Wants | Primary routes |
| --- | --- | --- |
| Developer evaluating the stack | what it is, how it differs, how to install, where the code is | Home → WebEngine → Developers → docs links |
| Prospective collaborator / client | who CitrusWorx is, what it can build, credibility | Home → About → Ecosystem → Contact |
| Returning community member | what changed, what shipped | Journal → Products/Ecosystem |
| Researcher / curious engineer | what is being investigated, what is proven | Research → Journal |
| Machine discovery (search, LLM) | accurate product names, relationships, stable URLs | all routes, static HTML |

---

## 3. Information architecture

Nine public routes plus one internal route. Clean directory URLs, no hash routing.

| Route | Purpose | Composition shape |
| --- | --- | --- |
| `/` | identity + philosophy + ecosystem + WebEngine + Juice proof + research + journal + close | editorial, asymmetric hero, alternating surfaces |
| `/ecosystem/` | how the technologies relate; layered architecture diagram; the honest index | diagram-led, layered, not card grid |
| `/products/` | directory of shipped/in-development items with status | structured table-like index, compact |
| `/webengine/` | what WebEngine is *today* (scaffold) and the intended lifecycle | doc-style, lifecycle workflow diagram |
| `/research/` | active investigations, classified; darker technical treatment | publication-style, dark surface |
| `/journal/` | featured article + listings | publication index |
| `/journal/<slug>/` | article pages (3–5 at launch) | long-form reading measure |
| `/about/` | identity, values, direction; no invented history | editorial, restrained |
| `/developers/` | get started, install, examples, repos, releases | developer-docs style, code-heavy |
| `/contact/` | real contact paths only | short, plain |
| `/design/` | **internal** theme showcase (brand, colour, type, spacing, elements, forms, composition, mode/state matrix) | reference matrix |

`/design/` is served in dev and preview; production inclusion is a decision (§9, D6).
`404` is a real page.

**Navigation** (compact, 6 items max + utility): Ecosystem · WebEngine · Research · Journal · About ·
Developers, plus theme control and a single primary action. Products is reachable from Ecosystem and
the footer rather than crowding the bar.

---

## 4. Architecture decision

### 4.1 The constraint that decides it

Sig.js has no server rendering (Phase 0 §4.6). Juice is CSS-first and renders without JavaScript.
The brief requires per-page titles/descriptions/canonical/OG, and content that is "available without
requiring unnecessary client-side JavaScript". An SPA with one `index.html` cannot satisfy that
without inventing a prerenderer.

### 4.2 Options

**A. Static multi-page HTML + Juice + opt-in islands — RECOMMENDED.**
Each route is a real `index.html` with full content in the HTML. Juice CSS does all layout and identity.
Juice's own component runtimes handle accordion/tabs/drawer/modal. Sig is used only for the theme
switch, the mobile nav affordance, and the Juice attribute demo.

- Pros: no JS needed for content; per-page `<head>`; best LCP/CLS/INP; simplest deployment (any static host);
  exactly the pattern of `apps/juice`, the most polished site in this repo; failures degrade to plain HTML.
- Cons: header/footer duplicated per page (mitigated, §6); no client-side route transitions (not required);
  content editing is editing HTML.
- Evidence: `apps/juice/index.html` + `vite-plugin-juice-site.ts`; `scripts/site-seo/plugin.mjs` supports
  per-page tags and `spa: false`.

**B. Sig SPA with `sig-router`.** Repo precedent (`apps/kiwipress/front`).
- Pros: single head, component reuse, familiar.
- Cons: one canonical/title for all routes (KiwiPress has none per page), empty HTML for crawlers and
  no-JS visitors, worse LCP, and it demonstrates Sig rather than the thing being sold. Fails R2/R6.

**C. SPA + build-time prerender via jsdom.** Render each route to HTML in a Node post-build step.
- Pros: per-page HTML with one component tree.
- Cons: no supported API for it (no `renderToString`); would be invented tooling with duplicate-mount
  and hydration semantics that Sig does not define. Highest risk, unproven, hardest to maintain.
- Not recommended. If component reuse across pages becomes painful under A, revisit C — not before.

**Decision: A.** Justification is the brief's own decision hierarchy (native platform → semantic HTML →
verified Juice → Sig → imperative logic) and the "simplest supported architecture" instruction.

### 4.3 Template composition without a framework

To avoid nine copies of the header/nav/footer, use one small app-local Vite plugin
(`apps/citrusworx/front/vite-plugin-citrusworx-site.mjs`):

- resolves `<!-- include: partials/nav.html -->` markers in each page,
- runs in `transformIndexHtml` (build) and in dev middleware (re-render on change),
- injects shared head fragments per page from a single `site.config.mjs` (title, description, path),
- emits `sitemap.xml` / `robots.txt` by delegating to the existing `seoPlugin`.

This is ~100 lines, uses only Vite's documented plugin API, and replaces nine-way duplication.
It is deliberately *not* a page framework: no components, no props, no client hydration.

Alternative if even that is unwanted: accept duplicated partials and delete the plugin. This is D1.

---

## 5. Technology selection

| Technology | Included | Reason |
| --- | --- | --- |
| **Juice 2.0.0** | **yes** | presentation and identity; the thing being demonstrated |
| **Sig.js 2.0.0** | **yes, narrowly** | theme switch, mobile nav, Juice demo interaction. No router. |
| Seltzer | **no** | no server-side requirement at launch; contact is mailto (D4) |
| Nectarine | **no** | no persistent structured data; journal/product data is static source files |
| GrapeVine | **no** | no infrastructure to provision; deployment is a static target |
| Stenzil | **no** | parser only, no codegen; cannot produce this site |
| Sugar | **no** | node-based blueprint editor; unrelated to a public site |
| KiwiPress | **no** | a handful of static articles does not justify a CMS or a WordPress dependency; revisit if publishing volume grows |
| WebEngine kernel | **no** | scaffold with stub lifecycle methods; not a build path |
| Pulse / Pulp / Registry | **no** | no implementation to depend on |
| Tailwind / Bootstrap / React / Vite plugins duplicating Juice | **no** | prohibited by the brief and by governance |

App-level CSS is limited to: the pre-paint mode script, the theme's own extension rules for primitives
the generator does not paint (`[tier]`, `[arch-layer]`, editorial measure), and the design showcase's
specimen layout. Everything else is Juice attributes.

---

## 6. Repository structure (follows existing repo conventions)

```text
apps/citrusworx/
  package.json                     @citrusworx/citrusworxapp  (exists)
  docs/                            this report set
  design/                          design source of truth (miamakes convention)
    citrusworx.theme.yaml          light identity
    citrusworx-dark.theme.yaml     dark identity
    check-theme.mjs                regenerate-to-temp drift check
    brand/                         original SVG mark, wordmark, favicon, OG source
    README.md                      theme contract, integration, limits
  front/
    index.html                     /
    ecosystem/index.html
    products/index.html
    webengine/index.html
    research/index.html
    journal/index.html
    journal/<slug>/index.html
    about/index.html
    developers/index.html
    contact/index.html
    design/index.html              internal showcase
    404.html
    partials/{head.html,nav.html,footer.html,theme-switch.html}
    src/
      site.config.mjs              route table: path, title, description, nav, journal entries
      generated/{citrusworx-theme.css,citrusworx-dark-theme.css,*.yaml}
      theme-ext.css                app-level rules the generator cannot emit
      islands/{theme-switch.ts,mobile-nav.ts,juice-demo.ts}
      illustrations/*.svg          original technical diagrams
    public/{favicon.svg,og.png,robots.txt}
    vite.config.ts
    vite-plugin-citrusworx-site.mjs
    tsconfig.json
```

Tests live beside the app: `apps/citrusworx/front/tests/*.test.ts` (Node test runner or Vitest,
matching whichever the app declares) and Playwright specs discovered by the existing
`citrusworx-front` project.

---

## 7. Application manifest (proposal — the schema is itself a proposal)

```yaml
# apps/citrusworx/design/webengine.yaml
application:
  name: citrusworx
  version: 0.1.0
  description: Official CitrusWorx website and reference Juice theme.
architecture:
  frontend:
    engine: static-mpa        # not a WebEngine engine id; documented as app-level
    design: juice             # @citrusworx/juiceui 2.0.0
    reactivity: sigjs         # @citrusworx/sigjs 2.0.0, islands only
  backend: none
  persistence: none
  infrastructure: none
modules: [identity, ecosystem, products, webengine, research, journal, about, developers, contact, design-showcase]
resources:
  theme: ./citrusworx.theme.yaml
  themeDark: ./citrusworx-dark.theme.yaml
  routes: ../front/src/site.config.mjs
  illustrations: ../front/src/illustrations/
  brand: ./brand/
environments: [development, production]
governance:
  validate: true
  require-tests: true
  require-visual-review: true
  require-deployment-approval: true
```

Note: `static-mpa` is **not** a verified WebEngine engine identifier. It records an application
decision; it must not be read as a capability of `engines/webengine`.

---

## 8. Content strategy

- **Source of truth** for product facts: Phase 0 §6.1, cross-checked against each package's
  `package.json` and its `docs/<lib>/README.md`. Never `docs/status.json` (stale).
- **Status vocabulary**, fixed and used consistently in UI and copy:
  `Stable` · `Emerging` · `Alpha` · `In development` · `Research`. Colour is never the only signal;
  every status carries a word.
- **Product copy**: one sentence of what it is, one of what it does not do, audience, status, docs link,
  repo link. Where a library's own README says "this part is not written", the site says so.
- **Unverified names** (Kiwi Engine, KiwiSys, MEDIAM Engine, KiwiAI, KiwiHome, Registry, Pulp, Citrode
  software, Pulse, kiwichat, kiwimail) appear **only** in a clearly-labelled `Research directions` list,
  or not at all. D3.
- **Voice**: declarative, concrete, no superlatives. Each claim is one of: verified capability,
  engineering principle, research objective, future direction — and copy says which.
- **Journal**: 3–5 launch articles (engineering essays that can be honestly written from the repo:
  the attribute/theme split; why no SSR in Sig; why dark mode is two themes; what the CSS budget costs).
  No "Road to Kiwi Engine" (does not exist yet).

---

## 9. Decisions requiring human approval

| # | Decision | Recommendation | Alternative |
| --- | --- | --- | --- |
| **D1** | Rendering architecture | Static MPA + partials plugin + islands (§4.2 A) | Sig SPA (B) / prerender (C) |
| **D2** | What is live at `citrusworx.com` now | Confirm before anything is replaced | — |
| **D3** | Unverified product names | Research-directions list only, explicit labels | omit entirely |
| **D4** | Contact | `mailto:` to a real address only | Seltzer endpoint + provider (needs infra, credentials, spam controls) |
| **D5** | Theme packaging | App-owned generated theme in `apps/citrusworx/design/`, documented as portable | add `libraries/juice/src/themes/citrusworx` (shared-library change, separate authorization) |
| **D6** | `/design/` in production | Internal: dev + preview only, excluded from sitemap and `robots` | public brand resource |
| **D7** | Korolev delivery | Adobe Fonts kit (already in repo) with `font-display: swap` and system fallback | self-host licensed files (requires licence files) |
| **D8** | Deployment target | static host + `SITE_URL` env; no DNS changes without approval | existing host, if one exists |

---

## 10. Validation strategy (Phase 6 gates, planned now)

| Gate | Method | Evidence |
| --- | --- | --- |
| Build/typecheck | `yarn workspace @citrusworx/citrusworxapp build` (to be defined in Phase 3) | CI log |
| Theme drift | `design/check-theme.mjs` regenerate + compare | pass/fail |
| Attribute validity | every attribute/value checked against the installed stylesheet inventory; scripted where possible | finding list, per page |
| Structural contracts | `row`/`stack`/`grid` chosen by intent; no specificity escalation; review against the skill checklist | review notes |
| Accessibility | axe (automated) + manual keyboard/screen-reader pass + focus-visible + contrast pairs + skip link + landmarks + heading order | automated report *and* manual notes |
| Visual | Playwright screenshots at 360/390/768/1024/1440/1920, light + dark, then human review | image set |
| Performance | lab measurement (throttled) of LCP/INP/CLS, transfer sizes incl. Juice CSS budget | numbers, not adjectives |
| SEO | per-page title/description/canonical/OG, sitemap, robots, no-JS content check (`curl` without JS) | fetched HTML |
| Security | static-surface review: CSP, headers, no secrets, no dev-only routes in production, dependency audit | checklist |
| Content | every product claim traced to a file in the repo | claim table |

Automated results will be reported as automated results. WCAG conformance will not be claimed from a
clean scanner.

---

## 11. Phase plan after approval

| Phase | Content | Gate |
| --- | --- | --- |
| 2 | colour/type/spacing refinement, both themes, showcase, screenshots | brand + theme quality |
| 3 | Vite app, partials plugin, nav/footer, theme wiring, mode switch, metadata, test foundation | architecture compliance |
| 4 | homepage, hero diagram, ecosystem section, Juice proof, journal teaser | visual quality + content |
| 5 | remaining routes + articles | completeness + consistency |
| 6 | validation matrix | production readiness |
| 7 | build, env, deploy instructions, rollback | authorization to deploy |
| 8 | retrospective + operational evaluation report | — |

Phases 2 and 3 overlap deliberately: the theme cannot be judged without a page and a page cannot be
built without a theme. Sequence within them: tokens → tokens applied to one hero specimen → review →
remaining primitives.

---

## 12. Risks carried into Phase 2

1. **CSS budget**: 227 KB gzip of Juice CSS is render-blocking. Measure; mitigate with preload/compression
   and cache headers; record as a finding. Do not modify Juice.
2. **Dark mode**: two themes, no generator variant support. Watch for token drift between them; the
   drift check must run on both.
3. **Theme-level fonts are not auto-loaded** (Phase 0 §4.5). Every theme font must have an explicit
   `<link>` and a verified fallback.
4. **Emerging architecture primitives** (`[tier]`, `[arch-layer]`, `[philosophy-*]`, `[workflow]`) are
   evidenced by exactly one page. Verify before depending on them; fall back to `stack`/`row`/`grid`
   plus original SVG if they misbehave.
5. **Korolev**: third-party, licence assumed, render-affecting. Fallback stack must be present and
   deliberate.
6. **Scope**: nine routes plus a showcase is a lot of surface. Homepage and theme come first; other
   routes follow the approved composition map so they do not become nine copies of one layout.

---

## 13. What Phase 1 does not decide

Colour ratios beyond the supplied palette (Phase 2), specific type sizes and spacing rhythm (Phase 2),
copy wording (Phase 4/5 with human review), hosting vendor (Phase 7), analytics (not requested).
