# Design competency findings

Operational record for the Phase 4 visual remediation, per the authorization's §18.
This separates **visual design competency** from **declarative implementation competency**.
A creative deficiency is not a Juice defect.

---

## 1. Where the deficiencies came from

| Origin | Applies | Evidence / reasoning |
| --- | --- | --- |
| Interpretation of the creative brief | **Primary** | "Engineered rather than decorated" and "restraint" were read as *textual* restraint. The result was documentation-like: tables, small type, defensive prose. The brief asked for editorial compositions and memorable moments; those were implemented thinly. |
| Missing creative guidance in the first brief | Partial | Phase 4 had colours, type direction and section intent, but no graphic language. The remediation brief supplied one (exploded layers, isometric geometry, annotation discipline), and the work became possible. |
| Juice Developer skill limitation | **No** | The skill governs declarative correctness, primitive selection and verification honesty. It did not inhibit visual ambition. Every visual decision here was expressible with Juice + app CSS + SVG. |
| Model limitation | **Yes** | Default bias toward safe, symmetric, text-first layouts and card grids. The first pass optimised for correctness and claim-safety; it did not reach for distinct composition. |
| Unsupported Juice capabilities | **No** for the visuals | Layout, index rules, lifecycle, product grids and the demo are all Juice. Illustrations are SVG, which the brief explicitly permits. |
| Application implementation decisions | **Partial** | Three specific mistakes produced most of the "administrative" feel: the catalog as a `<table>`, the lifecycle as three cards, and the philosophy as a two-column split with a large void. |
| Excessive emphasis on engineering verification | **Yes** | Verification requirements leaked into public copy — repository paths, stub language, a rationale for not fabricating posts. This was a communication error, not a design error. |
| Missing brand assets | **Yes** | No approved mark, no product identities, no photography. Symbols were invented as a legitimate substitute; the mark is a proposal. |
| Missing content resources | **Yes** | No articles, no case studies, no imagery. The journal and product pages are necessarily thin until content exists. |

---

## 2. What Juice supported well

- The editorial index pattern (`border-top` + spacing) reads as a catalog without cards.
- `[grid]`'s responsive cascade handled the 3 × 2 principles, the 3 × 2 products and the 4-stage
  lifecycle without a single media query in the page.
- `[section-header] align="left"` gave the publication rhythm immediately.
- `[panel="compact"]`, `[badge]`, `[progress]` and `[code-block]` carried the components; only paint
  and radius came from the theme.
- The demo toggle needed one attribute and no styling to be convincing.

## 3. What needed application CSS or SVG

| Need | Why Juice does not supply it |
| --- | --- |
| Asymmetric hero | `[hero]` is centred by design; the split is a page composition |
| Editorial hairlines on index items | the theme paints `article` as a surface; index rows want rules, not fills |
| Isometric scene and 16 symbols | illustrative assets, application-owned |
| Icon theme control | no icon-state primitive for a two-glyph toggle |
| Lifecycle ticks | composition detail, not a primitive |

Each is bounded and documented in `home.css` (composition) or `theme-ext.css` (identity/repair).

---

## 4. Cascade and default traps found this pass

1. `[row][centered]` (0,2,0) beats `[space="between"]` (0,1,0), so `row space="between" centered`
   silently centres its children. It cost the first pass its left/right alignment in the ecosystem
   rows and the lifecycle. Removed the combination; recorded as F-22.
2. The generator paints every `article` and `header` with `--jx-surface`. Editorial index rows and
   heading groups therefore need `background: transparent` when they sit on a band. F-19 (header) and
   F-23 (article) now record this.
3. `surfaceTone` on a wrapper plus a `[card]` inside produces two nested light panels. Reduced to one
   surface in the demo.

None of these is a library defect; all three are consequences of presentation defaults that a theme
author must decide about deliberately.

---

## 5. Where design knowledge or workflow would help

- **Art direction at the composition level.** Deciding when a section should be a spread, an index, a
  diagram or a band is a design judgement the current workflow does not scaffold. A one-page
  "composition grammar" for the brand would have prevented the table-and-cards first pass.
- **Illustration system planning.** The glyphs work because they were drawn to one grammar after the
  fact. A pre-agreed symbol grid and perspective would have made the second pass faster and more
  consistent.
- **Type specimen discipline.** Korolev at display sizes needed manual tuning (line-height, measure,
  two-line balance) that a specimen sheet would have supplied up front.
- **Copy review as a separate step.** The verification-to-communication rewrite was substantial and
  belongs to an editorial pass, not to implementation.

## 6. What remains unproven

- No comparative study exists: this is one remediation by one model, judged by one reviewer. It is
  not evidence that the revised skill improves visual competence.
- No field performance data, no screen-reader session, no cross-browser matrix.
- The graphic system has not been tested in print, at 200 % zoom, or in grayscale beyond the design
  intent recorded in `graphics.md`.
