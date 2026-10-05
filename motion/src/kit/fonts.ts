import barlowCondensed500 from "../../../brand/fonts/barlow-condensed-500.woff2";
import barlowCondensed600 from "../../../brand/fonts/barlow-condensed-600.woff2";
import barlowCondensed700 from "../../../brand/fonts/barlow-condensed-700.woff2";
import barlowCondensed800 from "../../../brand/fonts/barlow-condensed-800.woff2";
import barlow400 from "../../../brand/fonts/barlow-400.woff2";
import barlow500 from "../../../brand/fonts/barlow-500.woff2";
import plexMono400 from "../../../brand/fonts/ibm-plex-mono-400.woff2";
import plexMono500 from "../../../brand/fonts/ibm-plex-mono-500.woff2";
import { continueRender, delayRender } from "remotion";

/**
 * The site's type, bundled from brand/fonts so renders never wait on a network:
 * Barlow Condensed (headlines, numerals, map labels), Barlow (reading) and
 * IBM Plex Mono (sheet labels, stamps).
 */
export const DISPLAY = "SZ Barlow Condensed";
export const TEXT = "SZ Barlow";
export const MONO = "SZ IBM Plex Mono";

let started = false;

export function loadFonts() {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Loading fonts");
  const face = (family: string, url: string, weight: string) => new FontFace(family, `url(${url}) format("woff2")`, { weight });
  const faces = [
    face(DISPLAY, barlowCondensed500, "500"),
    face(DISPLAY, barlowCondensed600, "600"),
    face(DISPLAY, barlowCondensed700, "700"),
    face(DISPLAY, barlowCondensed800, "800"),
    face(TEXT, barlow400, "400"),
    face(TEXT, barlow500, "500"),
    face(MONO, plexMono400, "400"),
    face(MONO, plexMono500, "500"),
  ];
  Promise.all(faces.map((f) => f.load().then((loaded) => document.fonts.add(loaded))))
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
}
