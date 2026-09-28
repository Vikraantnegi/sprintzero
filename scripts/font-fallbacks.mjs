#!/usr/bin/env node
/**
 * Writes src/app/font-fallbacks.css: fallback faces that match Anybody and DM Mono width for width,
 * so the fonts can load with font-display: swap and the swap moves nothing.
 *
 *   npm run build && npx next start -p 3302
 *   npm run fonts -- --base http://localhost:3302
 *
 * Why: with font-display: optional, a first visit that misses the ~100ms window keeps the whole
 * view in Arial. With swap and a plain fallback, the wide headlines re-wrap when Anybody lands.
 * One fallback can't match a width axis, but one fallback *family* can: it gets an @font-face per
 * width and weight the site actually renders, each size-adjusted to Anybody at that width, and the
 * browser's own font matching picks the right face from the element's font-stretch and weight.
 *
 * How: every page is loaded with the real fonts; each text element's family, weight and width is
 * recorded; then the site's own text is set in the real face and in the fallback face with the same
 * descriptors, and the fallback is sized so the widths match. Arial (Arial Bold from weight 600)
 * covers Windows, macOS and iOS; Roboto covers Android, matched on average width. DM Mono falls back
 * to Courier New, monospaced too, so every line breaks where it does in DM Mono. Vertical metrics
 * come from the real faces, so baselines stay put. verify -- --slow checks the result.
 */
import { writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const base = args.includes("--base") ? args[args.indexOf("--base") + 1] : "http://localhost:3100";
const PAGES = ["/", "/book", "/work/murmur", "/work/creature-clash", "/work/sukhna-lake-3d", "/work/aawas-3d", "/about", "/contact", "/privacy", "/does-not-exist"];
const CHROME = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(
  (p) => p && existsSync(p),
);

// The fallback families, in the order they sit after the real face in fonts.ts. Each lists the
// system fonts it may use; per width and weight the closest in width wins (size-adjust nearest
// 100%), so letters aren't blown up more than they must be. Arial serves the condensed and normal
// widths: its letter proportions are closest to Anybody's there, so running text breaks in the
// same places. The wide headlines (over 100%) may also use Verdana, wider and on Windows, macOS
// and iOS, which Arial would otherwise have to enlarge by up to 70%.
const ARIAL = (w) => (w >= 600 ? ['local("Arial Bold")', 'local("Arial-BoldMT")'] : ['local("Arial")', 'local("ArialMT")']);
const VERDANA = (w) => (w >= 600 ? ['local("Verdana Bold")', 'local("Verdana-Bold")'] : ['local("Verdana")']);
const FALLBACKS = {
  Anybody: [
    {
      family: "Anybody Width Fallback",
      candidates: (w, stretch) => (parseFloat(stretch) > 100 ? [ARIAL(w), VERDANA(w)] : [ARIAL(w)]),
    },
    { family: "Anybody Width Fallback Android", candidates: () => [['local("Roboto")', 'local("Roboto-Regular")']] },
  ],
  "DM Mono": [{ family: "DM Mono Width Fallback", candidates: () => [['local("Courier New")', 'local("CourierNewPSMT")']] }],
};

const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Asia/Kolkata" });
// Nothing from this run reaches the site's analytics.
await ctx.route(/posthog\.com/, (r) => r.abort());
const page = await ctx.newPage();

// 1. What the site renders: family, weight and width of every text element, and its text.
const combos = new Map();
const corpus = { Anybody: "", "DM Mono": "" };
// The text each combination actually sets: matching on it fits that style's own words best.
const byCombo = {};
for (const p of PAGES) {
  await page.goto(base + p, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const found = await page.evaluate((families) => {
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").trim();
      if (!text) continue;
      const cs = getComputedStyle(el);
      const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
      if (!families.includes(family)) continue;
      const stretch = cs.fontStretch === "normal" ? "100%" : cs.fontStretch;
      out.push({ family, weight: Number(cs.fontWeight), stretch, text });
    }
    return out;
  }, Object.keys(FALLBACKS));
  for (const f of found) {
    const key = `${f.family}|${f.weight}|${f.stretch}`;
    combos.set(key, { family: f.family, weight: f.weight, stretch: f.stretch });
    corpus[f.family] += ` ${f.text}`;
    (byCombo[key] ??= []).push(f.text);
  }
}
const clean = (s) => s.replace(/\s+/g, " ").trim();
for (const k of Object.keys(corpus)) corpus[k] = clean(corpus[k]);
for (const [key, c] of combos) {
  const own = clean(byCombo[key].join(" "));
  // A combination with little text of its own (a stamp, one word) is padded with its family's text.
  c.text = own.length >= 400 ? own : `${own} ${corpus[c.family]}`;
  // Its strings long enough to wrap, longest first: used to judge which fallback breaks lines alike.
  c.strings = [...new Set(byCombo[key].map(clean))].filter((s) => s.length >= 12).sort((a, b) => b.length - a.length).slice(0, 120);
}

// 2. Measure each combination against its fallbacks, with identical descriptors.
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const jobs = [...combos.values()].flatMap((c) =>
  FALLBACKS[c.family].flatMap((fb, i) => fb.candidates(c.weight, c.stretch).map((local) => ({ ...c, fb: i, src: local.join(", ") }))),
);
const measured = await page.evaluate(
  async ({ jobs }) => {
    const span = document.createElement("span");
    span.style.cssText = "position:absolute;left:0;top:0;white-space:nowrap;font-size:100px;letter-spacing:0;visibility:hidden";
    document.body.append(span);
    const width = (family, c, text = c.text) => {
      span.textContent = text;
      span.style.fontFamily = `"${family}"`;
      span.style.fontWeight = String(c.weight);
      span.style.fontStretch = c.stretch;
      return span.getBoundingClientRect().width;
    };
    // The real faces' vertical metrics, in em.
    const metric = {};
    const cv = document.createElement("canvas").getContext("2d");
    for (const fam of new Set(jobs.map((j) => j.family))) {
      cv.font = `400 100px "${fam}"`;
      const m = cv.measureText("Hxgy");
      metric[fam] = { ascent: m.fontBoundingBoxAscent / 100, descent: m.fontBoundingBoxDescent / 100 };
    }
    const out = [];
    for (const [i, j] of jobs.entries()) {
      const probe = new FontFace(`Probe ${i}`, j.src, { weight: String(j.weight), stretch: j.stretch });
      await probe.load().catch(() => {});
      if (probe.status !== "loaded") {
        out.push({ ...j, error: `${j.src} not installed here` });
        continue;
      }
      document.fonts.add(probe);
      const size = width(j.family, j) / width(`Probe ${i}`, j);
      // How evenly this fallback tracks the real face string by string, once sized: the
      // length-weighted spread of per-string ratios. Lower means lines break in the same places.
      let sum = 0;
      let weight = 0;
      for (const s of j.strings) {
        const r = width(j.family, j, s) / width(`Probe ${i}`, j, s) / size;
        sum += s.length * (r - 1) ** 2;
        weight += s.length;
      }
      out.push({ ...j, strings: undefined, text: undefined, size, spread: weight ? Math.sqrt(sum / weight) : 0, ...metric[j.family] });
    }
    span.remove();
    return out;
  },
  { jobs },
);
await browser.close();

const missing = measured.filter((m) => m.error);
if (missing.length) {
  console.error(`can't measure: ${[...new Set(missing.map((m) => m.error))].join("; ")}`);
  process.exit(1);
}

// 3. One face per combination and fallback. Layout comes first: the candidate whose widths track
// the real face most evenly string by string wins. Only when two are about as even (within 0.2%)
// does the one closer to 100% win, so letters are scaled as little as possible.
const pct = (n) => `${(n * 100).toFixed(2)}%`;
const best = new Map();
for (const m of measured) {
  const key = `${m.family}|${m.weight}|${m.stretch}|${m.fb}`;
  const cur = best.get(key);
  const better = !cur || m.spread < cur.spread - 0.002 || (Math.abs(m.spread - cur.spread) <= 0.002 && Math.abs(Math.log(m.size)) < Math.abs(Math.log(cur.size)));
  if (better) best.set(key, m);
}
const chosen = [...best.values()];
const faces = chosen
  .sort((a, b) => a.family.localeCompare(b.family) || a.fb - b.fb || parseFloat(a.stretch) - parseFloat(b.stretch) || a.weight - b.weight)
  .map(
    (m) => `@font-face {
  font-family: "${FALLBACKS[m.family][m.fb].family}";
  src: ${m.src};
  font-weight: ${m.weight};
  font-stretch: ${m.stretch};
  size-adjust: ${pct(m.size)};
  ascent-override: ${pct(m.ascent / m.size)};
  descent-override: ${pct(m.descent / m.size)};
  line-gap-override: 0%;
}`,
  );
const css = `/* Generated by scripts/font-fallbacks.mjs (npm run fonts). Do not edit. */
/* Fallback faces sized to Anybody and DM Mono, one per width and weight the site renders. */

${faces.join("\n\n")}
`;
writeFileSync(path.join(root, "src/app/font-fallbacks.css"), css);
for (const m of measured) console.log(`${best.get(`${m.family}|${m.weight}|${m.stretch}|${m.fb}`) === m ? "*" : " "} ${m.family.padEnd(8)} ${String(m.weight).padStart(3)} ${m.stretch.padStart(5)}  ${FALLBACKS[m.family][m.fb].family.padEnd(31)} ${pct(m.size).padStart(8)}  spread ${pct(m.spread).padStart(6)}  ${m.src.split(",")[0]}`);
console.log(`wrote src/app/font-fallbacks.css: ${faces.length} faces for ${combos.size} width and weight combinations`);
