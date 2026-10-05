#!/usr/bin/env node
/**
 * Render every SprintZero brand asset to PNG, in both editions.
 *
 *   npm run brand:render                    # everything, light + dark
 *   npm run brand:render -- --theme light   # one edition
 *   npm run brand:render -- --only og       # names containing "og"
 *   npm run brand:render -- --site          # also install the site's share images, icons and case OGs
 *   npm run brand:render -- --only none --cases  # just the case pages' share images
 *
 * Templates: brand/social/*.html. Output: brand/export/<theme>/ (light = Survey, dark = Night).
 * Fonts are local (brand/fonts), the map is brand/shared/summit.js: nothing loads from the network.
 * Needs Chromium for playwright-core once: `npx playwright-core install chromium`
 * (or set CHROME_PATH, or have Google Chrome installed).
 * Run `npm run tokens` first if tokens.json changed, and `node brand/build-summit.mjs` if src/lib/topo.ts changed.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : true) : undefined;
};

/** Keep export names stable: posts, profiles and the site reference them. */
const assets = [
  { file: "avatar.html", name: "01-avatar-1000x1000", w: 1000, h: 1000 },
  { file: "x-header.html", name: "02-x-header-1500x500", w: 1500, h: 500 },
  { file: "linkedin-banner.html", name: "03-linkedin-banner-1584x396", w: 1584, h: 396 },
  { file: "og.html", name: "04-og-1200x630", w: 1200, h: 630 },
  { file: "end-card.html", name: "05-end-card-1920x1080", w: 1920, h: 1080 },
  { file: "end-card.html", name: "05-end-card-1080x1920", w: 1080, h: 1920 },
  { file: "icon.html", name: "06-icon-512", w: 512, h: 512 },
  { file: "icon.html", name: "06-icon-180", w: 180, h: 180 },
  { file: "icon.html", name: "07-mark-512", w: 512, h: 512 },
  { file: "foundations.html", name: "sprintzero-brand-foundations-v3.0", w: 1440, h: 1000, fullPage: true },
];

const themes = typeof flag("theme") === "string" ? [flag("theme")] : ["light", "dark"];
const only = typeof flag("only") === "string" ? flag("only") : null;
const selected = assets.filter((a) => !only || a.name.includes(only));

/** Playwright's own Chromium if it is installed, else the system Chrome. */
async function launch() {
  const chrome = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome"].filter(Boolean);
  try {
    return await chromium.launch();
  } catch (err) {
    const exe = chrome.find((p) => fs.existsSync(p));
    if (!exe) throw err;
    return chromium.launch({ executablePath: exe });
  }
}

const browser = await launch();
let count = 0;
for (const theme of themes) {
  const outDir = path.join(here, "export", theme);
  fs.mkdirSync(outDir, { recursive: true });
  for (const a of selected) {
    const page = await browser.newPage({ viewport: { width: a.w, height: a.h }, deviceScaleFactor: 1 });
    const q = new URLSearchParams({ theme, w: String(a.w), h: String(a.h), ...(a.q ?? {}) });
    await page.goto(`${pathToFileURL(path.join(here, "social", a.file)).href}?${q}`, { waitUntil: "networkidle" });
    await page.waitForFunction(() => window.__brandReady === true, null, { timeout: 30000 });
    await page.screenshot({ path: path.join(outDir, `${a.name}.png`), fullPage: Boolean(a.fullPage) });
    await page.close();
    count++;
    console.log(`✓ ${theme}/${a.name}.png`);
  }
}
await browser.close();

// One share image per case page (light edition), from src/data/work.json + public/work/manifest.json.
// Each is a plate of the case's real hero capture in public/work/ on the Summit sheet.
if (flag("site") || flag("cases")) {
  const work = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "work.json"), "utf8"));
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "public", "work", "manifest.json"), "utf8"));
  const ogDir = path.join(root, "public", "og");
  fs.mkdirSync(ogDir, { recursive: true });
  const b2 = await launch();
  for (const b of work.builds.filter((x) => x.case)) {
    const hero = manifest[b.id]?.[b.case.hero];
    const img = hero ? pathToFileURL(path.join(root, "public", hero.src)).href : "";
    const issue = String(work.builds.indexOf(b) + 1).padStart(2, "0");
    const q = new URLSearchParams({ theme: "light", w: "1200", h: "630", name: b.name, time: b.time, kind: b.kind, issue, img });
    const page = await b2.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await page.goto(`${pathToFileURL(path.join(here, "social", "og-case.html")).href}?${q}`, { waitUntil: "networkidle" });
    await page.waitForFunction(() => window.__brandReady === true, null, { timeout: 30000 });
    await page.screenshot({ path: path.join(ogDir, `work-${b.id}.png`) });
    await page.close();
    console.log(`✓ public/og/work-${b.id}.png`);
  }
  await b2.close();
}

if (flag("site")) {
  const light = path.join(here, "export", "light");
  const copies = [
    ["04-og-1200x630.png", "src/app/opengraph-image.png"],
    ["04-og-1200x630.png", "src/app/twitter-image.png"],
    ["06-icon-180.png", "src/app/apple-icon.png"],
    ["07-mark-512.png", "public/brand/sprintzero-mark-512.png"],
  ];
  for (const [from, to] of copies) {
    fs.mkdirSync(path.dirname(path.join(root, to)), { recursive: true });
    fs.copyFileSync(path.join(light, from), path.join(root, to));
    console.log(`✓ ${to}`);
  }
}
console.log(`${count} assets rendered.`);
