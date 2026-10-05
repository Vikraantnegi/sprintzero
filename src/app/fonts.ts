import { Barlow, Barlow_Condensed, IBM_Plex_Mono } from "next/font/google";

/**
 * Summit Window type (brand/tokens.json → font). Barlow Condensed in caps for
 * headlines, numerals and map labels; Barlow for reading; IBM Plex Mono for
 * sheet labels, coordinates and hours.
 *
 * All three are "optional": used if they arrive within ~100ms (they're
 * preloaded, so usually), otherwise the fallback stays for that view and
 * nothing swaps. A swap re-wraps headlines and body copy, which moves
 * everything under them.
 */
export const fontDisplay = Barlow_Condensed({
  variable: "--ff-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "optional",
});

export const fontText = Barlow({
  variable: "--ff-text",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "optional",
});

export const fontMono = IBM_Plex_Mono({
  variable: "--ff-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "optional",
});
