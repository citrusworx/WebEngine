# CitrusWorx graphic language

Application-owned. These are illustrations and symbols, not Juice primitives and not shared library
assets. Nothing here changes a library.

## Purpose

The site should read as the work of an engineering and design studio: modular systems, exploded
assemblies, measured linework, and a small number of deliberate citrus accents. The graphics carry
meaning (what a technology does, how layers relate), never decoration.

## Grid and geometry

- Symbols: 24 × 24 grid, 2 px inset, drawn on 4 px increments.
- Feature illustrations: 48 × 48 and 64 × 64, same geometry, scaled with `viewBox`.
- Architecture scenes: isometric 2:1 diamonds. A plane of width `W` has height `W / 2`; modules are
  cuboids with a diamond top face and two parallelogram sides.
- Corners: square or `rx="2"`. No large radii, no blobs, no rounded pill shapes in illustration.

## Line

- Structural strokes: 1.25 at 24 px, 1 at 48 px, scaled by `viewBox` for scenes.
- Secondary/annotation rules: 1 at 55 % opacity, or `stroke-dasharray="3 4"` for implied edges.
- One emphasized path per composition: 1.5–2 stroke in Citrus.
- No glows, no drop shadows on linework, no neon.

## Fills and depth

Isometric modules use three tones of the same ink so depth reads without colour:

| Face | Treatment |
| --- | --- |
| top | `currentColor` at 12 % |
| left | `currentColor` at 6 % |
| right | `currentColor` at 18 % |

On a dark surface, `currentColor` is Chalk, so the same code reads as a lit model. On a light surface
it reads as an ink model. This is the mechanism that makes one SVG work in both themes.

## Colour

- Ink: `currentColor` only. Never a hard-coded text colour.
- Citrus `#C8F54A`: connection points, one emphasized path, the active module edge. Never body text.
- Orange `#F6A623`: at most one marker per composition, for a second category of node.
- No gradients. No translucent glass panels. No coloured shadows.

## Annotation typography

- `--cw-mono`, 9–10 px at scene scale, `letter-spacing: 1.1`, uppercase for layer labels,
  sentence case for product names.
- Labels sit on the baseline of their module, never floating inside an empty box.
- Units, counts and stage numbers are annotations, not body copy.

## Composition

- Exploded assemblies read bottom-up: infrastructure at the base, interface at the top.
- Connectors are vertical and orthogonal. No curved spaghetti, no network hairball.
- Every relationship drawn is either a verified package dependency or explicitly labelled conceptual.

## Theme adaptation

SVGs use `currentColor` and `var(--cw-citrus, #C8F54A)`. A scene must be legible on Graphite, Carbon,
Chalk and Paper without a second file. The verification is a screenshot in both themes, not a token
check.

## Accessibility

- Every meaningful illustration is `role="img"` with `<title>` and `<desc>`, plus a visible caption or
  adjacent text that says the same thing.
- Decorative symbols inside a labelled row are `aria-hidden="true"`.
- No meaning is carried by colour alone: a status is a word, a layer is a label.
- Line art must survive 200 % zoom and a grayscale print.

## Files

```text
design/brand/citrusworx-mark.svg          current (Phase 2) mark
design/brand/proposals/                   mark refinements for human review
design/brand/graphics/                    reusable scene exports for decks and docs
```
