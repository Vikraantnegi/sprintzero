#!/usr/bin/env node
/**
 * Renders the launch film.
 *
 *   npm run motion:render                       # both formats, with the music bed → motion/out/
 *   npm run motion:render -- --only 9x16        # one format
 *   npm run motion:render -- --no-music         # silent
 *   npm run motion:render -- --stills           # a PNG from the middle of every scene, to review
 *
 * Uses the Chromium that playwright-core already installed (no extra download).
 * Needs captures (npm run motion:capture) and the bed (npm run motion:bed).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { chromium } from "playwright-core";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : null;
};
const only = opt("only");
const stills = args.includes("--stills");
const music = !args.includes("--no-music") && fs.existsSync(path.join(here, "public", "audio", "bed.mp3"));
const out = path.join(here, "out");
fs.mkdirSync(out, { recursive: true });

const browserExecutable = chromium.executablePath();
const timing = JSON.parse(fs.readFileSync(path.join(here, "timing.json"), "utf8"));
const beat = Math.round((60 / timing.bpm) * timing.fps);

console.log("Bundling…");
const serveUrl = await bundle({ entryPoint: path.join(here, "src", "index.ts"), publicDir: path.join(here, "public") });

for (const id of ["Launch-16x9", "Launch-9x16"]) {
  const tag = id.replace("Launch-", "");
  if (only && only !== tag) continue;
  const inputProps = { music };
  const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable, chromeMode: "chrome-for-testing" });
  if (stills) {
    let at = 0;
    for (const s of timing.scenes) {
      const frame = at + Math.round((s.beats * beat) * 0.6);
      at += s.beats * beat;
      const file = path.join(out, "stills", `${tag}-${s.id}.png`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      await renderStill({ composition, serveUrl, frame, output: file, inputProps, browserExecutable, chromeMode: "chrome-for-testing" });
      console.log(`✓ ${path.relative(process.cwd(), file)} (frame ${frame})`);
    }
    continue;
  }
  const file = path.join(out, `sprintzero-launch-${tag}.mp4`);
  let last = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    crf: 18,
    outputLocation: file,
    inputProps,
    browserExecutable,
    chromeMode: "chrome-for-testing",
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 10) * 10;
      if (pct !== last) {
        last = pct;
        process.stdout.write(`  ${tag} ${pct}%\n`);
      }
    },
  });
  console.log(`✓ ${path.relative(process.cwd(), file)}${music ? "" : " (silent)"}`);
}
