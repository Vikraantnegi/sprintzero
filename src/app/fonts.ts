import { Anybody, DM_Mono } from "next/font/google";

/**
 * Riso Press type (brand/tokens.json → font). Anybody carries a width axis
 * from 50 to 150: wide and heavy for headlines, condensed for numerals, normal
 * for reading. DM Mono does issue numbers, stamps and labels.
 *
 * Both faces are "optional": used if they arrive within ~100ms (they're
 * preloaded, so usually), otherwise the fallback stays for that view and
 * nothing swaps. A swap re-wraps the wide headlines, which moves everything
 * under them, and no fallback can match a width axis on every platform.
 * Upright only: no italic is set anywhere, so it isn't shipped.
 */
export const fontDisplay = Anybody({
  variable: "--ff-display",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "optional",
});

export const fontMono = DM_Mono({
  variable: "--ff-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "optional",
});
