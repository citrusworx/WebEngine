# Brand mark — status and proposals

No approved CitrusWorx mark exists in this repository. The Phase 2 mark
(`../citrusworx-mark.svg`, framed square with a wedge) reads as an empty checkbox at 18–26 px, which
the Phase 4 review confirmed.

These three files are **proposals for human review**, not a new official logo. The site currently
uses Proposal A, and the choice is recorded in the remediation report as pending approval.

| File | Idea | Reads at 16 px |
| --- | --- | --- |
| `proposals/mark-a-plate.svg` | Solid plate with a citrus wedge | yes — mass carries the shape |
| `proposals/mark-b-grid.svg` | 3 × 3 module map, one citrus cell | yes — 6 px accent cell |
| `proposals/mark-c-slice.svg` | Disc bisected by a structural rule, citrus section | yes — accent fills a quadrant |

Shared rules:

- `currentColor` for structure, `var(--cw-citrus)` for the accent. No hard-coded text colour.
- The accent is a fill, never text.
- One shape, no gradient, no glow. Legible in one colour.
- For the nav, the plate proposal inverts to Chalk on the light theme and Citrus on the dark theme via
  `--cw-mark-plate`.

Decide: approve one, request changes, or supply an existing brand asset. Whichever is chosen, the
wordmark remains live text in Korolev Rounded Bold so it stays typesettable.
