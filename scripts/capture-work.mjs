#!/usr/bin/env node
/**
 * Real screens of real work, for the work section and the case pages.
 *
 *   npm run capture:work                 # everything
 *   npm run capture:work -- --only sukhna
 *
 * Two sources:
 *  - live:   Playwright opens the live product and screenshots it (desktop and phone).
 *  - import: screens already captured elsewhere (Murmur's run captures, the Sukhna
 *            repo's renders), re-encoded here at a web size.
 *
 * Privacy gate (after Murmur's capture-runs.mjs): live pages get CSS that hides
 * avatars, account menus and cookie banners, and their visible text is scanned
 * for emails, keys and tokens before the shot is kept. A hit skips the shot.
 * Imported screens must be looked at by a person before they're committed.
 *
 * Output: public/work/<slug>/<name>.jpg and public/work/manifest.json (sizes,
 * so every image reserves its space and nothing shifts).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public", "work");
const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;

const APPS = "D:/apps";
const LIVE = [
  { slug: "murmur", name: "site", url: "https://www.trymurmur.studio/", w: 1440, h: 900, settle: 7000 },
  { slug: "murmur", name: "site-phone", url: "https://www.trymurmur.studio/", w: 390, h: 844, mobile: true },
  { slug: "sukhna-lake-3d", name: "live", url: "https://sukhna-lake.trymurmur.studio/", w: 1440, h: 900, settle: 9000 },
  { slug: "propel", name: "site", url: "https://trypropel.ai/", w: 1440, h: 900 },
  { slug: "propel", name: "site-phone", url: "https://trypropel.ai/", w: 390, h: 844, mobile: true },
];
const IMPORT = [
  // Murmur's own app, from its run captures (already privacy-gated by capture-runs.mjs).
  { slug: "murmur", name: "app-brand-kit", from: `${APPS}/murmur/public/runs/shipreel/brand.jpg` },
  { slug: "murmur", name: "app-engineering", from: `${APPS}/murmur/public/runs/fin-matter/engineering.jpg` },
  // Foundations the MVPs were built from: Murmur runs of the same ideas.
  { slug: "creature-clash", name: "foundation-jira", from: `${APPS}/murmur/public/runs/creature-clash/jira.jpg` },
  { slug: "creature-clash", name: "foundation-brand-kit", from: `${APPS}/murmur/public/runs/creature-clash/brand.jpg` },
  { slug: "creature-clash", name: "foundation-engineering", from: `${APPS}/murmur/public/runs/creature-clash/engineering.jpg` },
  { slug: "aawas-3d", name: "foundation-brand-kit", from: `${APPS}/murmur/public/runs/aavaas/brand.jpg` },
  { slug: "aawas-3d", name: "foundation-engineering", from: `${APPS}/murmur/public/runs/aavaas/engineering.jpg` },
  { slug: "aawas-3d", name: "foundation-jira", from: `${APPS}/murmur/public/runs/aavaas/jira.jpg` },
  // Sukhna Lake 3D: in-game renders from the repo's comparison shots.
  { slug: "sukhna-lake-3d", name: "promenade", from: `${APPS}/sukhna-lake-3d-jogging/docs/shots/cmp-r2-bright.jpg` },
  { slug: "sukhna-lake-3d", name: "overview-sunrise", from: `${APPS}/sukhna-lake-3d-jogging/docs/shots/cmp-overview-sunrise.jpg` },
  // The same bench view at three times of day (same camera): the case page's time slider.
  { slug: "sukhna-lake-3d", name: "bench-predawn", from: `${APPS}/sukhna-lake-3d-jogging/docs/shots/cmp-bench-predawn.jpg` },
  { slug: "sukhna-lake-3d", name: "bench-sunrise", from: `${APPS}/sukhna-lake-3d-jogging/docs/shots/cmp-bench-sunrise.jpg` },
  { slug: "sukhna-lake-3d", name: "bench-bright", from: `${APPS}/sukhna-lake-3d-jogging/docs/shots/cmp-bench-bright.jpg` },
];

const PRIVACY_CSS = `
  [class*="avatar" i], [class*="Avatar"], img[alt*="avatar" i], [aria-label*="account" i], [aria-label*="profile" i],
  [id*="cookie" i], [class*="cookie" i], [class*="consent" i], #intercom-container, .intercom-lightweight-app,
  [class*="crisp" i], [id*="hubspot" i] { visibility: hidden !important; }
`;
const BLOCKLIST = [/[\w.+-]+@[\w-]+\.[\w.]+/, /api[_ -]?key/i, /\bsecret\b/i, /\btoken\b/i, /sk_(live|test)_/, /service_role/i, /\bpassword\b/i];
const ALLOW = [/hey@trymurmur\.studio/, /support@trymurmur\.studio/, /hello@/i, /contact@/i];

function gate(text) {
  for (const re of BLOCKLIST) {
    const m = text.match(re);
    if (!m) continue;
    const around = text.slice(Math.max(0, m.index - 60), m.index + m[0].length + 60);
    if (ALLOW.some((a) => a.test(around))) continue;
    return `${re} near "${around.replace(/\s+/g, " ").trim().slice(0, 80)}"`;
  }
  return null;
}

/** Re-encode a JPEG/PNG at max 1600px wide, quality 0.82, via the browser's canvas. */
async function reencode(page, buf, maxW = 1600) {
  const b64 = buf.toString("base64");
  const res = await page.evaluate(
    async ({ b64, maxW }) => {
      const img = new Image();
      img.src = `data:image/jpeg;base64,${b64}`;
      await img.decode();
      const scale = Math.min(1, maxW / img.naturalWidth);
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      return { data: c.toDataURL("image/jpeg", 0.82).split(",")[1], w: c.width, h: c.height };
    },
    { b64, maxW },
  );
  return { buf: Buffer.from(res.data, "base64"), w: res.w, h: res.h };
}

const manifestPath = path.join(out, "manifest.json");
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {};
const keep = (slug, name, file, w, h, source) => {
  manifest[slug] ??= {};
  manifest[slug][name] = { src: `/work/${slug}/${file}`, width: w, height: h, source };
};

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const util = await browser.newPage();
await util.setContent("<html><body></body></html>");

for (const item of LIVE.filter((i) => !only || i.slug.includes(only))) {
  const ctx = await browser.newContext({
    viewport: { width: item.w, height: item.h },
    deviceScaleFactor: item.mobile ? 2 : 1.25,
    isMobile: Boolean(item.mobile),
    hasTouch: Boolean(item.mobile),
    reducedMotion: "no-preference",
  });
  const page = await ctx.newPage();
  await page.addInitScript((css) => {
    document.addEventListener("DOMContentLoaded", () => {
      const s = document.createElement("style");
      s.textContent = css;
      document.head.appendChild(s);
    });
  }, PRIVACY_CSS);
  try {
    await page.goto(item.url, { waitUntil: "networkidle", timeout: 60000 });
  } catch {
    await page.goto(item.url, { waitUntil: "load", timeout: 60000 });
  }
  await page.waitForTimeout(item.settle ?? 2500);
  const hit = gate(await page.evaluate(() => document.body.innerText || ""));
  if (hit) {
    console.log(`✗ skipped ${item.slug}/${item.name}: privacy gate (${hit})`);
    await ctx.close();
    continue;
  }
  const shot = await page.screenshot({ type: "jpeg", quality: 90 });
  const { buf, w, h } = await reencode(util, shot, item.mobile ? 780 : 1600);
  fs.mkdirSync(path.join(out, item.slug), { recursive: true });
  fs.writeFileSync(path.join(out, item.slug, `${item.name}.jpg`), buf);
  keep(item.slug, item.name, `${item.name}.jpg`, w, h, item.url);
  console.log(`✓ ${item.slug}/${item.name}.jpg  ${w}×${h}  ${(buf.length / 1024) | 0}KB`);
  await ctx.close();
}

for (const item of IMPORT.filter((i) => !only || i.slug.includes(only))) {
  if (!fs.existsSync(item.from)) {
    console.log(`✗ missing ${item.from}`);
    continue;
  }
  const { buf, w, h } = await reencode(util, fs.readFileSync(item.from));
  fs.mkdirSync(path.join(out, item.slug), { recursive: true });
  fs.writeFileSync(path.join(out, item.slug, `${item.name}.jpg`), buf);
  keep(item.slug, item.name, `${item.name}.jpg`, w, h, path.relative(APPS, item.from).replace(/\\/g, "/"));
  console.log(`✓ ${item.slug}/${item.name}.jpg  ${w}×${h}  ${(buf.length / 1024) | 0}KB  (from ${path.basename(path.dirname(item.from))})`);
}

await browser.close();
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
console.log(`manifest: ${Object.values(manifest).reduce((n, s) => n + Object.keys(s).length, 0)} images`);
