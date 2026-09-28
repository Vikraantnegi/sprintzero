import anybody from "@fontsource-variable/anybody/files/anybody-latin-standard-normal.woff2";
import mono400 from "@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2";
import mono500 from "@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2";
import { continueRender, delayRender } from "remotion";

/** The site's type: Anybody (width and weight axes) and DM Mono, bundled, so renders never wait on a network. */
export const DISPLAY = "SZ Anybody";
export const MONO = "SZ DM Mono";

let started = false;

export function loadFonts() {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Loading fonts");
  const faces = [
    new FontFace(DISPLAY, `url(${anybody}) format("woff2")`, { weight: "100 900", stretch: "50% 150%" }),
    new FontFace(MONO, `url(${mono400}) format("woff2")`, { weight: "400" }),
    new FontFace(MONO, `url(${mono500}) format("woff2")`, { weight: "500" }),
  ];
  Promise.all(faces.map((f) => f.load().then((loaded) => document.fonts.add(loaded))))
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
}
