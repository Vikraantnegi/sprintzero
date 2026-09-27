import { Anybody, DM_Mono } from "next/font/google";

/**
 * Riso Press type (brand/tokens.json → font). Anybody carries a width axis
 * from 50 to 150: wide and heavy for headlines, condensed for numerals, normal
 * for reading. DM Mono does issue numbers, stamps and labels.
 */
export const fontDisplay = Anybody({
  variable: "--ff-display",
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
  display: "swap",
});

/**
 * Labels are small and decorative, so the mono face is "optional": used if it
 * arrives within ~100ms (preloaded, so usually), otherwise the fallback stays
 * for that view and nothing swaps.
 */
export const fontMono = DM_Mono({
  variable: "--ff-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "optional",
});
