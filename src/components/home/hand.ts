import { Caveat } from "next/font/google";

/**
 * A handwritten hand for margin notes (the "just for us" under the Gap headline). Used in one
 * place, so Next only preloads it on pages that render it. "optional" like the other faces:
 * if it misses the first ~100ms the note shows in the browser's cursive for that view.
 */
export const fontHand = Caveat({
  subsets: ["latin"],
  weight: ["600"],
  display: "optional",
});
