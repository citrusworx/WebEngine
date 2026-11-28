import { bannerArt, namedSurfaces, palette, typography, type BannerSpec } from "./generated";

/**
 * RN-facing tokens. Colors and surfaces come from the generated theme; the AA
 * coral variants match the web stylesheet so both clients pass contrast.
 */
export const colors = {
  page: palette.page.background,
  surface: palette.surfaces.default,
  surfaceMuted: palette.surfaces.muted,
  border: palette.surfaces.border,
  borderStrong: palette.surfaces.borderStrong,
  text: palette.text.default,
  textMuted: palette.text.muted,
  textSoft: palette.text.soft,
  heading: palette.text.heading,
  white: palette.text.inverse,
  coral: palette.accents.primary,
  coralStrong: palette.accents.primaryStrong,
  coralSolid: "#cf4141",
  coralText: "#b93a3a",
  purple: palette.accents.secondary,
  purpleStrong: palette.accents.secondaryStrong,
  purpleSoft: palette.accents.soft,
  green: palette.accents.warm,
  greenSoft: palette.accents.warmSoft,
  greenTint: palette.accents.warmTint,
} as const;

export const fonts = {
  heading: "PlayfairDisplay-Medium",
  headingRegular: "PlayfairDisplay-Regular",
  headingSemiBold: "PlayfairDisplay-SemiBold",
  body: "Poppins-Regular",
  bodyMedium: "Poppins-Medium",
  bodySemiBold: "Poppins-SemiBold",
} as const;

/** Layout tokens shared with the web stylesheet. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 10,
  lg: 12,
  xl: 16,
  pill: 999,
} as const;

export const surfaces = namedSurfaces;
export const banners: Record<string, BannerSpec> = bannerArt;
export type { BannerSpec } from "./generated";
export { palette, typography };
