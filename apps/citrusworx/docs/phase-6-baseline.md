# Phase 6 — Baseline

Recorded before validation. Reproducible: every value below can be re-derived from the repository.

Date: 2026-12-15.

## Repository

| Item | Value |
| --- | --- |
| Branch | `master` |
| HEAD | `ff632c3ea69e3925075f372340a5e2ab17464212` |
| Working tree | uncommitted, 71 status entries (app + docs + pre-existing library changes) |
| App | `apps/citrusworx` (tracked via `.gitignore` exception `!apps/citrusworx`) |
| Unrelated changes | `AGENTS.md`, `libraries/nectarine/dist/**`, `libraries/sig/dist/juice.*`, `yarn.lock`, `.env*` files — untouched |

## Source hashes (SHA-256, first 16)

```text
BE3E5943354D2E3D  front/index.html
7874D7ED708917E0  front/src/site.css
6C304760C0B77BD7  front/src/theme-ext.css
C3F1DE0276FD0B21  front/src/home.css
B17ED9187032C523  front/src/pages.css
16A5A855953D09B4  front/src/site.config.mjs
824BE2EEDB107CE2  front/src/content/products.mjs
83A5F36267DD0EBD  front/scripts/check-content.mjs
CA0C2646A496BEB5  front/vite.config.ts
341ED198A90DB966  front/vite-plugin-citrusworx-site.mjs
80633F2D4DB97283  front/src/generated/citrusworx-theme.css
66888394C4AF7ED4  front/src/generated/citrusworx-dark-theme.css
DB1D796A3D940EF7  design/citrusworx.theme.yaml
84384061869A96B7  design/citrusworx-dark.theme.yaml
EE222B3468A9E361  front/package.json
```

`yarn.lock` SHA-256 prefix: `42793D7C763A21F8`.

## Toolchain and dependencies

| Item | Value |
| --- | --- |
| Node | 24.11.1 |
| Yarn | 4.13.0 (node-modules linker) |
| TypeScript | 5.9.3 |
| Vite | 8.0.8 |
| Playwright | 1.59.1; Chromium 147, Firefox 148, WebKit 26.4 installed during this phase |
| Juice | 2.0.0 · Sig.js 2.0.0 · Seltzer 0.11.0 · Nectarine 0.6.0 · GrapeVine 0.4.0 · KiwiPress 0.5.0 · Types 0.2.0 · DNS 0.1.0 · Stenzil 0.1.0 · Sugar 0.3.2 · WebEngine 0.3.0 |

Published npm versions (read 2026-12-15) differ for five packages: WebEngine 0.3.2, Seltzer 0.12.1,
Nectarine 0.8.0, KiwiPress 1.0.2, Sugar 0.3.1. See `phase-6-content-seo-security.md`.

## Commands

```bash
# development
yarn workspace @citrusworx/citrusworx-front dev          # http://localhost:5173
# validation
yarn workspace @citrusworx/citrusworx-front typecheck
yarn workspace @citrusworx/citrusworx-front build        # tsc + vite build + check-content
yarn workspace @citrusworx/citrusworx-front theme:check
yarn workspace @citrusworx/citrusworx-front theme:verify
# evidence
node design/audit.mjs http://127.0.0.1:5173/
node design/validate-phase6.mjs http://127.0.0.1:4174
node design/measure-phase6.mjs http://127.0.0.1:4174
node design/cross-browser.mjs http://127.0.0.1:4174
node design/shoot-pages.mjs http://127.0.0.1:4174
node design/og.mjs http://127.0.0.1:5173
```

Note: the app's own scripts are invoked through `npx tsc`/`npx vite` in this session because a
workspace-wide `yarn install` was deliberately avoided (it would rewrite `yarn.lock`, which has
pre-existing unrelated changes). Package scripts exist and are equivalent.

## Route inventory

`/`, `/ecosystem/`, `/products/`, `/webengine/`, `/research/`, `/journal/`, `/about/`, `/developers/`,
`/contact/`, `/design/`, `/404.html`. Sitemap contains the ten indexable routes; the 404 is `noindex`.

## Pre-existing measurements (historical, not re-used as results)

Phase 5.1: CSS 263.9 kB gzip, first load 398.8 kB, lab LCP 564 ms, CLS 0.0115.

## Known defects and deferred decisions at baseline

- Provisional brand mark (D-brand deferred).
- No contact channel (D4 deferred).
- Korolev entitlement unrecorded (D7 deferred).
- No hosting (D8 deferred).
- Journal empty by design.
- 404 page emitted but preview serves its own; host configuration required.
- Juice stylesheet monolithic (~264 kB gzip).

## Proposed Git checkpoint (not executed)

The working tree is uncommitted. A checkpoint is proposed in `phase-6-closure.md` with the file list
and message; committing requires explicit approval.
