import { Archivo, Martian_Mono } from "next/font/google";

/**
 * Two variable families (brand/tokens.json → font). Archivo carries the width
 * axis, so one file does expanded headlines, condensed numerals and body text.
 * Martian Mono is for stamps and timestamps only.
 */
export const fontDisplay = Archivo({
  variable: "--ff-display",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

/**
 * Stamps are small and decorative, so the mono face is "optional": used if it
 * arrives within ~100ms (preloaded, so usually), otherwise the fallback stays
 * for that view and nothing swaps. Cached for every view after.
 */
export const fontMono = Martian_Mono({
  variable: "--ff-mono",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "optional",
});
