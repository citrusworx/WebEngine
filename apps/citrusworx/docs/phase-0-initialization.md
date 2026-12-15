# Phase 0 — Initialization Report

CitrusWorx official website (`citrusworx.com`) and CitrusWorx Juice theme.

Status: **discovery complete, no application code written.**
Date: 2026-12-14
Repository: `G:\CitrusWorx` (branch `master`, HEAD `ff632c3e`)

---

## 1. Verdict on project type

**New application.** `apps/citrusworx/` exists but is a name reservation, not a site:

```text
apps/citrusworx/
  package.json          { name: "@citrusworx/citrusworxapp", private, version 0.1.0 }
  tsconfig.json
  back/                 empty
  front/                empty (front/dist/, front/src/components/header/ exist, no files)
```

No `index.html`, no source, no theme, no tests, no content, no build.
This is Phase 3 scaffolding into an existing directory, not a modernization of a live site.

`playwright.config.ts` already declares a `citrusworx-front` project:

```ts
{ name: "citrusworx-front", testDir: "apps/citrusworx/front", use: { baseURL: "http://localhost:5173" } }
```

That is a repository-level expectation that this app will exist at that path on port 5173. Phase 3 should honour it.

---

## 2. Resources discovered

### 2.1 Native skill discovery (via the skill tool, not by reading files)

| Scope | Path | Skills |
| --- | --- | --- |
| Project | `G:\CitrusWorx\.opencode\skills\` | `grapevine-developer`, `juice-developer`, `nectarine-developer`, `seltzer-developer`, `sigjs-developer`, `stenzil-developer`, `sugar-developer`, `webengine-architect`, `webengine-compliance` |
| Global | `C:\Users\Stink\.config\opencode\skills\` | same inventory, independently installed |

Agents (not skills): `.opencode/agents/webengine-architect.md`, `webengine-developer.md`, `webengine-reviewer.md`.
Commands: `.opencode/commands/webengine-{plan,build,audit,release,handoff,industry}.md`.

### 2.2 Skills loaded this phase

| Skill | Why | Resolved location |
| --- | --- | --- |
| `webengine-architect` | governs requirements, boundaries, phase gates | `G:\CitrusWorx\.opencode\skills\webengine-architect` |
| `juice-developer` | the skill under operational evaluation; theme + declarative presentation | `G:\CitrusWorx\.opencode\skills\juice-developer` |
| `sigjs-developer` | only if reactive islands are approved | `G:\CitrusWorx\.opencode\skills\sigjs-developer` |

Deliberately **not** loaded: seltzer, nectarine, grapevine, stenzil, sugar, compliance.
No current requirement justifies them. Loading them now would spend context on capabilities the
site does not need (Section 10 of the brief: do not introduce services to demonstrate existence).

### 2.3 Reference documents consulted (selective)

| Document | Reason |
| --- | --- |
| `docs/ai/architecture/README.md`, `04-application-manifest.md`, `examples/webengine.yaml` | manifest shape is a documented *proposal*, not a schema |
| `docs/engineering/{HANDOFF,CURRENT-STATE,RELEASE-GATES,KNOWN-ISSUES}.md` | all four are unfilled stubs |
| `docs/status.json` | version/maturity source of truth — **stale**, see §6 |
| `docs/juice/juice-theme-authoring.md`, `juice-theme-quality.md`, `juice-theme-contract.md` (via contract TS) | the authoritative theme model |
| `juice-developer/references/08-attribute-reference-2.0.0.md` | attribute/value universe, spacing grammar, silent no-ops |
| `docs/webengine/README.md` | WebEngine reality check (scaffold, stubs) |
| `docs/{juice,sigjs,seltzer,nectarine,grapevine,stenzil,types,dns,kiwipress}/README.md` | honest one-paragraph product descriptions |

Not read: the 15-part architecture series in full, the industry prompt packs, the Juice course,
`docs/ai/architecture/06-waes.md` and `07-enforcement.md` (proposals with no implemented enforcement;
they must not be presented as working system).

---

## 3. Installed versions (verified from `package.json`, not from docs)

| Workspace | Package | Version | Maturity (status.json) |
| --- | --- | --- | --- |
| `libraries/juice` | `@citrusworx/juiceui` | **2.0.0** | Stable core; forms/nav Emerging |
| `libraries/sig` | `@citrusworx/sigjs` | **2.0.0** | Stable |
| `libraries/seltzer` | `@citrusworx/seltzer` | 0.11.0 | Stable core; client Emerging |
| `libraries/nectarine` | `@citrusworx/nectarine` | 0.6.0 | Hostable alpha |
| `libraries/grapevine` | `@citrusworx/grapevine` | 0.4.0 | Active development |
| `libraries/types` | `@citrusworx/types` | 0.2.0 | Stable core types |
| `libraries/dns` | `@citrusworx/dns` | 0.1.0 | Early implementation |
| `libraries/stenzil` | `@citrusworx/stenzil` | 0.1.0 | Early implementation (parser only, no codegen) |
| `packages/kiwipress` | `@citrusworx/kiwipress` | 0.5.0 | Active development |
| `packages/webstore` | `@citrusworx/webstore` | 0.1.0 | (unlisted in status.json) |
| `engines/webengine` | `@citrusworx/webengine` | 0.3.0 | Early scaffold |
| `tooling/sugar` | `@citrusworx/sugar` | 0.3.2 | (unlisted in status.json) |

Toolchain: Node **24.11.1**, Yarn **4.13.0** (workspaces + turbo), TypeScript 5.9.3, Vite 8 (apps), Playwright 1.58.

`libraries/juice/dist` is built and current (`dist/index.css` present).

---

## 4. Verified Juice capabilities relevant to this project

Verified against the installed 2.0.0 stylesheet and source, not from memory.

### 4.1 Theme model — two supported sources

1. **Library-owned** themes in `libraries/juice/src/themes/<id>/` (14 shipped).
2. **App-owned** themes, generated from a YAML config into app-local CSS:

```bash
yarn workspace @citrusworx/juiceui generate:themes \
  --config apps/citrusworx/design/citrusworx.theme.yaml \
  --css-out apps/citrusworx/front/src/generated/citrusworx-theme.css \
  --yaml-out apps/citrusworx/front/src/generated/citrusworx-theme.yaml
```

Documented precedent: `apps/miamakes/design/miamakes.theme.yaml` → `front/src/generated/`,
with `design/check-theme.mjs` regenerating into a temp dir and failing on drift.

Generator emits: `--jx-*` token block scoped to `[theme="id"]`, page/text/accent/surface
variables, body+heading font vars, optional `typography.variants`, semantic element defaults
(`section`, `article`, `aside`, `header`, `footer`, `form`, `nav`), base treatments for
`[hero]`, `[card]`, `[panel]`, `[cta]`, `[badge]`, `[stat]`, every required chrome role family
(accordion, tabs, modal, drawer, toast, banner, popover, tooltip, combobox, menu, switch,
slider, checkbox, radio, breadcrumb, progress, pagination, disclosure, spinner, wizard,
select, input, textarea, field), surface-tone roles, and `named_surfaces`.

A generated theme root also paints `background-color`, `color`, and `font-family`.
**Every `section`/`article`/`aside`/`header`/`form` receives `var(--jx-surface)` by default** —
section tone is a theme decision, not an attribute decision.

### 4.2 Dark mode — no built-in mechanism

`prefers-color-scheme` and `color-scheme` appear **nowhere** in Juice 2.0.0 source or dist.
There is no `mode`, no dark variant, no two-selector emission in the generator.

The supported mechanism is `theme="<id>"`. Therefore light and dark are **two themes**
(`citrusworx`, `citrusworx-dark`), each independently designed, plus a pre-paint inline
attribute switch. This matches the brief's "modes must be independently designed" requirement.
Cost: duplicated YAML input (no variant/include support in the generator) — recorded as a gap.

### 4.3 Layout and composition primitives (verified present)

`stack`, `row`, `grid="2x1|2x2|3x1|3x2|3x3|…"`, `span`, `space="start|between|end|around|evenly"`,
`gap`, `padding`, `paddingX/paddingY`, `container`, `app-shell`, `bleed`, `wrap`, `full`,
`center`/`centered`, `content="page"`, `type="…"` on sections, `[section-header]`, `[eyebrow]`,
`[lede]`.

Spacing presets: `snug` 0.5rem, `cozy` 1rem, `comfortable` 2rem, `roomy` 4rem, `expansive` 6rem,
all multiplied by `--juice-spacing-scale` (1 ≥1024px, 0.8 at 768–1023, 0.75 at 640–767, 0.5 ≤639).

Verified absences that will bite if forgotten: no `gap="0"`, no zero, no multi-value shorthand,
longhand `padding-top` accepts only the five presets, `fontSize` accepts only `sm|md|lg|xl|xxl`,
`align` is scoped to `p` and `[section-header]`.

### 4.4 Architecture / product-site primitives (present, thinly evidenced)

`how-it-works.scss` supplies `[architecture-hero]`, `[arch-hero-header]`, `[tier-diagram]`,
`[tier-cell]`, `[tier-label]`, `[tier="content|application|runtime"]`, `[tier-arrow]`,
`[philosophy]`, `[philosophy-grid]`, `[philosophy-card]`, `[philosophy-badge]`, `[four-steps]`,
`[step-row]`, `[step-marker]`, `[step-body]`, `[arch-stack]`, `[arch-layer-wrap]`,
`[arch-layer-label]`, `[arch-layer="…"]`, `[arch-features]`, `[arch-feature]`, `[arch-divider]`,
`[arch-summary]`, `[arch-summary-item]`, `[two-ways]`, `[engineers]`, `[final-cta]`.

`workflow.scss` supplies `[workflow]`, `[workflow-step]`, `[workflow-step-marker]`,
`[workflow-connector]` with a vertical collapse at ≤768px.

**Verified gap:** no HTML template or doc example uses these. The only verified markup is
`apps/kiwipress/front/src/pages/howItWorks/HowItWorks.tsx` (Sig JSX) and the KiwiPress theme's
paint rules. Their structure is only as proven as that one page. Treat as Emerging, not Stable.

`[tier=…]` and `[arch-layer=…]` are painted **only by the KiwiPress theme**, whose values are
`content|application|runtime`. An app-owned CitrusWorx theme must paint them itself if reused.

### 4.5 Typography and fonts

`[font="<catalog-value>"]` selects from a 44-value catalog (`scripts/font-catalog.json`),
with build-time `<link>` injection via `scripts/vite-plugin-font-links.mjs` (scans source for
`font="…"`, injects Google/Adobe links before first paint) and a runtime autolinker as fallback.

**Korolev is available**: `korolev-rounded` (500), `korolev-rounded-bold` (700),
`korolev-rounded-light` (300), served from the project Adobe Fonts kit
`https://use.typekit.net/iuv1iky.css`. `Inter` is available from Google Fonts.
No self-hosted Korolev files exist; no JetBrains Mono entry exists in the catalog.

**Gap:** theme `typography.body.family` / `heading.family` are plain CSS family strings and are
**not** picked up by the font-links plugin (it only scans `font="…"` attributes). The generator
writes `--jx-body-font: "Poppins", sans-serif` but nothing guarantees the family is loaded.
`apps/miamakes/front/index.html` carries no font `<link>` for its theme fonts. Any theme-level
font must be paired with an explicit `<link>` (or a source-level `font="…"` usage) and verified.

### 4.6 Runtime JavaScript

Juice 2.0.0 depends on `@citrusworx/sigjs` and ships auto-enhance runtimes for the Emerging
component families (accordion, tabs, drawer, modal, popover, tooltip, combobox, menu, switch,
slider, checkbox, radio, breadcrumb, progress, pagination, disclosure, spinner, wizard, select,
input, textarea, banner, toast). Runtime is opt-in per component by using its attributes.
Sig 2.0.0 supplies signals, JSX→DOM, and `sig-router` (client router). **No SSR/prerender exists**
in either library (`renderToString`, `hydrate`, `prerender` do not appear in `libraries/sig/src`).

### 4.7 Existing site infrastructure that can be reused

| Asset | Path | What it gives us |
| --- | --- | --- |
| SEO plugin | `scripts/site-seo/plugin.mjs` | per-page canonical/OG/Twitter tags, `sitemap.xml`, `robots.txt`, optional SPA 404 copy |
| SEO client helper | `scripts/site-seo/client.ts` | canonical + `og:url` sync for client-routed sites |
| Font link plugin | `scripts/vite-plugin-font-links.mjs` | pre-paint font `<link>` injection |
| Markdown catalog | `scripts/docs-site/catalog.mjs` | `marked`-based markdown→HTML at build time (used by the Juice docs site) |
| Theme drift check | `apps/miamakes/design/check-theme.mjs` | regenerate-to-temp-and-compare pattern |
| MPA page pattern | `apps/juice/index.html` | `[app-shell]`, `[container]`, `nav sticky`, `[nav-brand]`, `[nav-links]`, `[nav-actions]`, `[hero]`, `[hero-eyebrow|title|subtitle|actions]`, `[stats]`, `[section-header]`, `[code-block]`, `footer [grid="4x1"]` |
| Visual test slot | `playwright.config.ts` | `citrusworx-front` project already registered |

---

## 5. Track B / Juice Developer skill evidence

| Claim | Status | Evidence |
| --- | --- | --- |
| Project-scope install exists | **Verified** | `G:\CitrusWorx\.opencode\skills\juice-developer` |
| Global-scope install exists | **Verified** | `C:\Users\Stink\.config\opencode\skills\juice-developer` |
| 64 files, 251,868 bytes | **Verified for both scopes** | recursive file count + byte sum reproduced exactly |
| Tree digest prefix `9ABD65E4` | **Not reproduced** | the digest algorithm/salt is not recorded in any repository file; a hash I invent would be non-comparable |
| Per-file SHA-256 equivalence between scopes | **Not re-verified** | not repeated this phase; file-count and byte-total equality is weaker evidence than per-file equality |
| Native discovery + loading | **Verified** | both `skill` calls returned content with the project-scope base directory |
| Final Track B closure records / archival amendment | **Not found** | no file in `docs/` mentions "Track B" |
| J15 / J16 investigation records | **Not found in repository** | no file mentions `J15` or `J16`; the brief is their only source here |

Consequence: the skill revision is present, loadable, and byte-identical in size across scopes.
Its provenance beyond that rests on records that are **not in this repository**. This is an
evidence-availability gap, not a contradiction.

Governing principles used from the loaded skill: structural contracts are chosen, not overridden;
presentation defaults are overridable; responsive contracts are preserved; verify every attribute
against the installed stylesheet; no invented attributes; functional correctness ≠ experiential
correctness.

---

## 6. Repository state and preservation assessment

`git status` at session start — **must be preserved, not cleaned up**:

Modified (uncommitted): `AGENTS.md`, 58 files under `libraries/nectarine/dist/`,
`libraries/sig/dist/juice.{d.ts,js}`, `yarn.lock`.

Untracked: `.opencode/`, `docs/ai/`, `docs/engineering/`, `libraries/apps/`, `opencode.json`,
`libraries/dns/.env`, `libraries/grapevine/**/.env.local`, `packages/kiwipress/.env`.

Notes and risks:

- The untracked `.env*` files are credentials. They were not opened and must not be committed.
- `libraries/apps/juice/themes/{awesome.css,awesome.md,awesome.yaml}` is untracked design source;
  leave it alone.
- `docs/engineering/*.md` are **stubs**: `HANDOFF.md` and `CURRENT-STATE.md` say "Not yet
  populated". Nothing there constrains this project, and nothing there records prior work.
- `docs/status.json` is **stale and internally inconsistent** with `package.json`:
  Juice `1.0.2` vs `2.0.0`, Sig `1.1.2` vs `2.0.0`, Seltzer `0.12.1` vs `0.11.0`,
  Nectarine `0.8.0` vs `0.6.0`, KiwiPress `1.0.2` vs `0.5.0`, WebEngine `0.3.2` vs `0.3.0`.
  It is documented as the single source of truth for published versions and sites, and the SEO
  plugin reads `site` from it. **Do not use it to publish version numbers on the website.**

### 6.1 Product register — verified vs unverified

Everything below is derived from files in this repository.

| Product | Code present | Docs | Publishable description |
| --- | --- | --- | --- |
| Juice | yes, 2.0.0 | `docs/juice` | attribute-driven styling; structure in markup, identity in a theme |
| Sig.js | yes, 2.0.0 | `docs/sigjs` | signals, JSX→DOM, client router; explicitly not a component framework, no SSR |
| Seltzer | yes, 0.11.0 | `docs/seltzer` | structured Node HTTP runtime, object routes, `ResponseData`, client |
| Nectarine | yes, 0.6.0 | `docs/nectarine` | YAML models/schemas/queries → compiler + adapters; hostable alpha |
| GrapeVine | yes, 0.4.0 | `docs/grapevine` | DigitalOcean provisioning from YAML/TS + `grape` CLI |
| Stenzil | yes, 0.1.0 | `docs/stenzil` | template-language **front end**; parser only, codegen not written |
| Types | yes, 0.2.0 | `docs/types` | shared contract types, no runtime |
| DNS | yes, 0.1.0 | `docs/dns` | registrar abstraction over adapters |
| KiwiPress | yes, 0.5.0 | `docs/kiwipress` | WordPress REST client + Nectarine-shaped CMS, transfer path |
| Sugar | yes, 0.3.2 | README | visual node-based blueprint editor |
| WebEngine | yes, 0.3.0 | `docs/webengine` | orchestration **scaffold**; stores blueprint/environment/manifest, lifecycle methods are stubs |
| Webstore | package 0.1.0, no dist | README | unpublished early package |
| Pulse | README only | — | **not implementable as a claim** |
| kiwichat, kiwimail | empty directories | — | **do not publish** |
| Citrode | `apps/citrode` empty; design mockup only | — | **brand/design only, no software** |
| Kiwi Engine, KiwiSys, MEDIAM Engine, KiwiAI, KiwiHome, Registry, Pulp | **no code, no docs in repo** | — | **must not be presented as products** |

The brief names several of these as ecosystem members. With no implementation and no documentation
in this repository, publishing them as products would violate its own "never present future plans
as existing functionality". They can appear only as explicitly labelled research directions, and
only with human approval.

"Road to Kiwi Engine" articles: **not available** in this repository. Cannot be listed.

---

## 7. Measured constraints (not estimates)

Juice 2.0.0 stylesheet, measured on the built `dist`:

| Asset | Raw | gzip -9 | brotli |
| --- | --- | --- | --- |
| `dist/index.css` | 2,326,928 B | 227,494 B | 91,629 B |
| `dist/themes/kiwipress.css` | 67,582 B | 8,539 B | — |
| `dist/themes/tide.css` | 50,223 B | 6,477 B | — |
| `dist/themes/citrusmint.css` | 42,892 B | 5,327 B | — |
| app theme (`miamakes-theme.css`) | 65,314 B | 8,407 B | — |

`dist/components/` contains **no per-component CSS**; there is no documented subsetting or
tree-shaking path. Every Juice site pays the full 227 KB gzip (91 KB brotli) for CSS.

Implication for the brief's LCP ≤ 2.5 s target: the stylesheet is the dominant fixed cost and
is render-blocking. It is cacheable and compresses well, but it is not small. This must be
measured on a throttled profile before any performance claim, and recorded as a capability
finding against Juice (no library change without authorization).

---

## 8. Missing dependencies / unavailable inputs

| Needed | Status |
| --- | --- |
| CitrusWorx logo, wordmark, favicon, OG image | **none exist** anywhere in the repo; must be designed (original SVG) |
| Korolev licence confirmation | font is reachable through the project Adobe kit; entitlement is assumed, not proven |
| Monospace face (JetBrains Mono) | not in the font catalog; must be added to the catalog (library change) or self-hosted app-locally |
| Contact destination (email/address) | not in the repo |
| Repository URLs for the public site | `github.com/citrusworx/WebEngine` is referenced by existing sites; confirm it is public |
| Deployment target for `citrusworx.com` | unknown; no hosting config for this domain in the repo |
| Existing content at `citrusworx.com` | unknown; `docs/status.json` shows `kiwipress.citrusworx.com` as a product site |
| Track B closure records, J15/J16 evidence | absent from repo |
| Working `docs/engineering` baselines | the files are stubs |

---

## 9. Blockers and risks

**Blocking (needs a human answer before Phase 3 coding):**

1. **Rendering architecture** — static multi-page HTML vs Sig SPA vs SPA+prerender. §Phase 1.
2. **What is live at `citrusworx.com` today** — replacing an unknown live site is not something to guess at.
3. **Product claims** — which of the unverified names may appear, and in what category.
4. **Contact mechanism** — mailto only, or a service endpoint (needs infra + credentials).
5. **Theme packaging** — app-owned generated theme (recommended) vs a new library theme (library change, needs authorization).

**Non-blocking risks:**

- Juice's 227 KB gzip stylesheet vs the LCP target. Mitigation must be measured, not asserted.
- Dark mode requires two themes and duplicated YAML; generator has no variant support.
- `[tier]`/`[arch-layer]` primitives are one-page-evidenced; the hero diagram may reveal defects.
- Korolev via Adobe Fonts is third-party, render-affecting, and a privacy consideration.
- `docs/status.json` is wrong; any site that renders versions from it will publish false numbers.
- The `juice-developer` skill's own reference set is pinned to `dist/index.css` SHA `56420A7E…4B1CD9`
  and "32,743 rules, 117 valued attributes". The workspace build is 2.0.0 as well, but the
  SHA was not re-derived this phase. Attribute verification in Phase 2 must be done against the
  installed stylesheet, not only against the pinned reference.

---

## 10. Phase 0 conclusion

The environment is ready. Juice 2.0.0 supplies a real theme pipeline, a deep primitive set, and a
documented app-owned theme precedent. Sig 2.0.0 supplies reactivity but no server rendering.
The repository contains good site plumbing (SEO, fonts, theme drift checks) and no brand assets.

The two facts that shape the whole project are that **Juice has no dark mode** (so dark is a second
theme) and that **Sig has no SSR** (so per-page SEO means per-page HTML, not a client router).

Proceeding to the Phase 1 proposal.
