# Phase 6.1 — Human visual review package

Prepared for human review. **No visual approval is recorded for Phase 5, 5.1 or 6.** The last recorded
human visual acceptance is Phase 4.

## 1. What to look at

All images are in `apps/citrusworx/design/review/` (git-ignored, regenerable; see §5). Each view is a
full-page capture of the production build.

| Route | Light 1440 | Dark 1440 | Light 390 |
| --- | --- | --- | --- |
| `/` | `page-home-light-1440.png` | `page-home-dark-1440.png` | `page-home-light-390.png` |
| `/ecosystem/` | `page-ecosystem-light-1440.png` | `page-ecosystem-dark-1440.png` | `page-ecosystem-light-390.png` |
| `/products/` | `page-products-light-1440.png` | `page-products-dark-1440.png` | `page-products-light-390.png` |
| `/webengine/` | `page-webengine-light-1440.png` | `page-webengine-dark-1440.png` | `page-webengine-light-390.png` |
| `/research/` | `page-research-light-1440.png` | `page-research-dark-1440.png` | `page-research-light-390.png` |
| `/journal/` | `page-journal-light-1440.png` | `page-journal-dark-1440.png` | `page-journal-light-390.png` |
| `/about/` | `page-about-light-1440.png` | `page-about-dark-1440.png` | `page-about-light-390.png` |
| `/developers/` | `page-developers-light-1440.png` | `page-developers-dark-1440.png` | `page-developers-light-390.png` |
| `/contact/` | `page-contact-light-1440.png` | `page-contact-dark-1440.png` | `page-contact-light-390.png` |
| `/design/` | `page-design-light-1440.png` | `page-design-dark-1440.png` | `page-design-light-390.png` |

**Homepage responsive set** (both themes, 360/390/768/1024/1440/1920 plus 22 section closeups):
`home-<mode>-<width>.png`, `home-section-<section>-<mode>.png` — 34 files.

**Approved baseline** (Phase 4, before remediation): `baseline-phase-4/` — 34 files, kept untouched.

## 2. Changes since the approved Phase 4 baseline

| Area | Change | Phase |
| --- | --- | --- |
| Homepage | Surface-aware brand mark/wordmark; icon theme control; refined hero scene (slabs, labels, spine); ecosystem recast (flagship + six entries); ruled lifecycle; workspace demo; research features; slim journal; brand footer | 4 remediation + 5.1 |
| `/ecosystem/` | New: reading-order strip + five-layer atlas (replaced a reused hero SVG) | 5 → 5.1 |
| `/products/` | New: catalogue + eleven detail blocks; npm versions beside workspace versions | 5 → 6.1 |
| `/webengine/` | New: dark opening + portrait sequence diagram + artifacts section | 5 → 5.1 |
| `/research/` | New: laboratory index with R-numbers, two features, six field notes | 5 → 5.1 |
| `/journal/` | New: honest empty state, category badges, record-of-what-exists | 5 → 5.1 |
| `/about/` | New: manifesto, six principle cards at 2 rem padding | 5 → 6.1 |
| `/developers/` | New: quick starts, docs, repositories, releases, in-page index | 5 → 5.1 |
| `/contact/` | New: GitHub channel, no fabricated address | 5 |
| `/design/` | New: public design system reference | 5 |
| All routes | Dark error ink now legible; mobile theme control added; focusable code block | 6 |

## 3. What to judge

1. **Identity** — does the site read as an independent engineering laboratory and creative studio, not a
   SaaS template?
2. **Hierarchy** — is each page's reading order deliberate at 1440 and 390?
3. **Composition variety** — do the ten routes feel composed for their purpose, or like one layout ten
   times?
4. **Graphic language** — are the symbols, the scene, the sequence and the markers coherent? Is the citrus
   accent disciplined?
5. **Editorial quality** — typography, line lengths, spacing rhythm, the journal and research bands.
6. **Trust** — does anything read as a claim the repository does not support?
7. **Theme parity** — is dark an equal design, not an inversion?

## 4. Known weaknesses (recorded, not hidden)

- Hero scene annotations are small at 1024 px (9–13 px in a ~600 px figure).
- Product entries share one treatment; only symbols differ (no approved product identities).
- Illustration range is one scene, one sequence diagram and 23 symbols; philosophy and journal have none.
- The journal is empty.
- The WebEngine diagram is captioned as intended, but a skimming reader may still read it as shipped.
- The design page's specimen hooks (`data-specimen`, `data-swatch`) are the largest non-Juice surface in the
  markup.

## 5. Regenerating the evidence

```bash
yarn workspace @citrusworx/citrusworx-front build
npx vite preview --port 4174
node design/shoot-pages.mjs http://127.0.0.1:4174
node design/shoot-home.mjs http://127.0.0.1:5173/ home      # requires the dev server
node design/og.mjs http://127.0.0.1:5173
```

Screenshots are excluded from git by `apps/citrusworx/design/review/`. The **baseline is preserved
locally** (`baseline-phase-4/`) and the approved Phase 4 evidence is described and hashed in
`docs/baseline/phase-4/`. Because the images are regenerable but the *review decisions* are not, this
document and `phase-4-closure.md` are the durable record; the images are working evidence.

## 6. Approval

| Phase | Visual approval |
| --- | --- |
| 4 (homepage) | recorded |
| 5 / 5.1 (supporting pages, remediation) | **not recorded** |
| 6 / 6.1 (fixes, final state) | **not recorded** |

Human approval remains outstanding until explicitly provided. No agent statement here constitutes approval.
