# MiaMakes design source

The visual identity is a contract. This folder is the source; the apps consume generated output.

## Source of truth

- `miamakes.theme.yaml` — palette, typography, named surfaces, and the banner gradients.
  The Juice theme generator reads this file.

## Generated output

- `apps/miamakes/front/src/generated/miamakes-theme.css`
- `apps/miamakes/front/src/generated/miamakes-theme.yaml`
- `apps/miamakes/mobile/src/theme/generated.ts`

Web (Juice generator):

```bash
yarn workspace @citrusworx/miamakes theme
yarn workspace @citrusworx/miamakes theme:check
```

Native (this folder's generator):

```bash
yarn workspace @citrusworx/miamakes-mobile theme:native
yarn workspace @citrusworx/miamakes-mobile theme:native:check
```

The checks regenerate into a temp path or compare the committed output. A theme
change that is not regenerated fails.

The native module carries the palette, named surfaces, typography, and
structured `bannerArt` (the CSS gradient strings parsed into a linear base plus
its radial blobs). Spacing and radii are layout tokens shared with the web
stylesheet and live in `apps/miamakes/mobile/src/theme/index.ts`.

## Fonts

- `fonts/Playfair_Display` — headings. SIL Open Font License, license included.
- `fonts/Poppins` — body. SIL Open Font License, license included.

The web app loads both families from Juice's base stylesheet. The mobile app
bundles these files directly so the type is identical offline.

## Visual rules

- Coral `#e15e5e` (primary) and `#d34444` (strong).
- Purple `#5b3d83` (secondary) and `#4a3270` (strong).
- Green `#8de291` (warm accent).
- White cards with a hairline `#e6e6e6` border, ~10px radius, and no shadows.
- Playfair Display for headings; Poppins for body copy.
- Banner art is the `mm-photo-*` gradients. Mobile uses shared SVG assets built
  from the same stops so the art matches the web.
- Layout stays on Juice primitives on the web. App CSS is only for chrome Juice
  cannot express: fixed or sticky bars, the responsive auto-fit grid, and print.

## Reference

The phone-first UI that this rebuild replaces, and the original prototype, are
in git history at `8db7cbf5`. Drew has the mockups if a layout detail is
ambiguous.
