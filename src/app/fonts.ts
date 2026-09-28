import { Anybody, DM_Mono } from "next/font/google";

/**
 * Riso Press type (brand/tokens.json → font). Anybody carries a width axis
 * from 50 to 150: wide and heavy for headlines, condensed for numerals, normal
 * for reading. DM Mono does issue numbers, stamps and labels.
 *
 * Both faces swap in, so every visitor gets them, first visit included. The
 * fallbacks are matched width for width: src/app/font-fallbacks.css (generated
 * by `npm run fonts`) holds one fallback face per width and weight the site
 * renders, each sized to Anybody or DM Mono at that width, and the browser picks
 * the right one from the element's own font-stretch and weight. So the swap
 * re-wraps nothing; `npm run verify -- --slow` checks it. next/font's own
 * fallback is off because it is tuned for one width only.
 * Upright only: no italic is set anywhere, so it isn't shipped.
 */
export const fontDisplay = Anybody({
  variable: "--ff-display",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Anybody Width Fallback", "Anybody Width Fallback Android", "Arial", "sans-serif"],
});

export const fontMono = DM_Mono({
  variable: "--ff-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  adjustFontFallback: false,
  fallback: ["DM Mono Width Fallback", "Consolas", "ui-monospace", "monospace"],
});
