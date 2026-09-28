#!/usr/bin/env node
/**
 * Real captures of the site for the launch film. Nothing in the film redraws the site:
 * every screen is a capture from here.
 *
 *   npm run motion:capture                         # both formats, against http://localhost:3200
 *   npm run motion:capture -- --only mobile        # one format
 *   npm run motion:capture -- --base http://localhost:3000
 *
 * Point it at a local production build (the local PostHog key is empty, so no
 * analytics start); requests to PostHog are blocked as well, belt and braces.
 *
 * Output (gitignored): motion/public/captures/<desktop|mobile>/
 *   <clip>/f00001.jpg …  + <clip>.json   frames with timestamps, the mouse or tap path,
 *                                        and the boxes of things the film points at
 *   <still>.jpg          + <still>.json  a section still and its boxes
 *
 * Clips are recorded with the DevTools screencast (a frame per repaint, at device
 * resolution), so text stays sharp; the film holds each frame until the next.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
const BASE = opt("base", "http://localhost:3200");
const ONLY = opt("only", null);
const OUT = path.join(here, "public", "captures");

const FORMATS = {
  // 16:9 film: a 1440×900 browser at 1.5× (frames 2160×1350).
  desktop: { viewport: { width: 1440, height: 900 }, dpr: 1.5, isMobile: false },
  // 9:16 film: a phone at 3× with a shorter viewport, so the screen fits the middle band.
  mobile: { viewport: { width: 390, height: 640 }, dpr: 3, isMobile: true },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => performance.now() / 1000;

async function openPage(browser, fmt, theme = "light") {
  const f = FORMATS[fmt];
  const ctx = await browser.newContext({
    viewport: f.viewport,
    deviceScaleFactor: f.dpr,
    isMobile: f.isMobile,
    hasTouch: f.isMobile,
    timezoneId: "Asia/Kolkata",
    reducedMotion: "no-preference",
  });
  await ctx.addInitScript((t) => {
    try {
      localStorage.setItem("sz-theme", t);
    } catch {}
  }, theme);
  // No analytics from captures, ever.
  await ctx.route(/posthog\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  return { ctx, page };
}

async function settle(page, url) {
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await sleep(900);
}

/** Scroll the whole page once so every reveal-on-scroll element is in its final state. */
async function walk(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 400) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await sleep(90);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(600);
}

/**
 * Box of an element matching selector (and containing text), in page or viewport
 * coordinates. With text, the smallest visible match wins: every ancestor also
 * "contains" the text, and the one we want is the tightest.
 */
async function box(page, selector, { text, page: inPage = false } = {}) {
  return page.evaluate(
    ({ selector, text, inPage }) => {
      const area = (e) => {
        const r = e.getBoundingClientRect();
        return r.width * r.height;
      };
      const els = [...document.querySelectorAll(selector)].filter((e) => area(e) > 0);
      const matches = text ? els.filter((e) => e.textContent.replace(/\s+/g, " ").includes(text)) : els;
      if (!matches.length) return null;
      const el = text ? matches.reduce((a, b) => (area(b) < area(a) ? b : a)) : matches[0];
      const r = el.getBoundingClientRect();
      const dy = inPage ? window.scrollY : 0;
      return { x: Math.round(r.x), y: Math.round(r.y + dy), w: Math.round(r.width), h: Math.round(r.height) };
    },
    { selector, text, inPage },
  );
}

/* ---------- clips ---------- */

async function record(page, fmt, name, act, targets = async () => ({})) {
  const dir = path.join(OUT, fmt, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const f = FORMATS[fmt];
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  const pointer = [];
  let t0 = 0;
  let n = 0;
  cdp.on("Page.screencastFrame", async ({ data, sessionId }) => {
    const t = now() - t0;
    const file = `f${String(++n).padStart(5, "0")}.jpg`;
    fs.writeFileSync(path.join(dir, file), Buffer.from(data, "base64"));
    frames.push({ file, t: +t.toFixed(3) });
    await cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  const log = (x, y, kind = "move") => pointer.push({ t: +(now() - t0).toFixed(3), x: Math.round(x), y: Math.round(y), kind });
  t0 = now();
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 90,
    maxWidth: f.viewport.width * f.dpr,
    maxHeight: f.viewport.height * f.dpr,
    everyNthFrame: 1,
  });
  await act({ log, t: () => now() - t0 });
  const boxes = await targets();
  await sleep(250);
  await cdp.send("Page.stopScreencast");
  await sleep(150);
  const duration = +(now() - t0).toFixed(3);
  fs.writeFileSync(
    path.join(OUT, fmt, `${name}.json`),
    JSON.stringify({ viewport: f.viewport, dpr: f.dpr, duration, frames, pointer, boxes }, null, 1),
  );
  console.log(`✓ ${fmt}/${name}: ${frames.length} frames over ${duration}s`);
}

/** Move the mouse from a to b in real time, logging the path. */
async function glide(page, log, a, b, ms) {
  const steps = Math.max(2, Math.round(ms / 16));
  for (let i = 1; i <= steps; i++) {
    const k = i / steps;
    const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; // ease in-out
    const x = a.x + (b.x - a.x) * e;
    const y = a.y + (b.y - a.y) * e;
    await page.mouse.move(x, y);
    log(x, y);
    await sleep(16);
  }
}

const centre = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

async function clickAt(page, log, fmt, b) {
  const c = centre(b);
  if (FORMATS[fmt].isMobile) {
    log(c.x, c.y, "tap");
    await page.touchscreen.tap(c.x, c.y);
  } else {
    log(c.x, c.y, "down");
    await page.mouse.click(c.x, c.y);
  }
}

/** Scroll so an element's top sits at `offset` px from the viewport top. */
async function scrollTo(page, selector, offset, text) {
  const b = await box(page, selector, { text, page: true });
  await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, b.y - offset));
  await sleep(700);
}

/* ---------- stills ---------- */

async function still(page, fmt, name, selector, { pad = 60, text, targets = [] } = {}) {
  const f = FORMATS[fmt];
  const b = await box(page, selector, { text, page: true });
  const clip = { x: 0, y: Math.max(0, b.y - pad), width: f.viewport.width, height: b.h + pad * 2 };
  await page.addStyleTag({ content: "header, [data-sticky-cta], div.fixed, [aria-label='Cookie choice']{visibility:hidden!important}" }).then(async (h) => {
    await page.screenshot({ path: path.join(OUT, fmt, `${name}.jpg`), type: "jpeg", quality: 90, fullPage: true, clip });
    await h.evaluate((el) => el.remove());
  });
  const boxes = {};
  for (const t of targets) {
    const tb = await box(page, t.selector, { text: t.text, page: true });
    if (tb) boxes[t.id] = { x: tb.x, y: tb.y - clip.y, w: tb.w, h: tb.h };
  }
  fs.writeFileSync(path.join(OUT, fmt, `${name}.json`), JSON.stringify({ width: clip.width, height: clip.height, dpr: f.dpr, boxes }, null, 1));
  console.log(`✓ ${fmt}/${name}.jpg (${clip.width}×${clip.height})`);
}

async function viewportStill(page, fmt, name) {
  await page.screenshot({ path: path.join(OUT, fmt, `${name}.jpg`), type: "jpeg", quality: 90 });
  const f = FORMATS[fmt];
  fs.writeFileSync(path.join(OUT, fmt, `${name}.json`), JSON.stringify({ width: f.viewport.width, height: f.viewport.height, dpr: f.dpr, boxes: {} }, null, 1));
  console.log(`✓ ${fmt}/${name}.jpg`);
}

/* ---------- the shot list ---------- */

async function shoot(browser, fmt) {
  fs.mkdirSync(path.join(OUT, fmt), { recursive: true });
  const mobile = FORMATS[fmt].isMobile;
  const { ctx, page } = await openPage(browser, fmt);

  // Hero: on desktop the pointer drifts onto the pile and it fans out; on a phone, the page loads and settles.
  await settle(page, "/");
  await record(
    page,
    fmt,
    "hero",
    async ({ log }) => {
      if (mobile) return sleep(3200);
      const pile = await box(page, "div[class*='group/pile']");
      const start = { x: 640, y: 780 };
      await page.mouse.move(start.x, start.y);
      log(start.x, start.y);
      await sleep(700);
      await glide(page, log, start, { x: pile.x + pile.w * 0.55, y: pile.y + pile.h * 0.55 }, 1100);
      await sleep(1600);
      await glide(page, log, { x: pile.x + pile.w * 0.55, y: pile.y + pile.h * 0.55 }, { x: pile.x + pile.w * 0.5, y: pile.y + pile.h * 0.42 }, 500);
      await sleep(900);
    },
    async () => ({
      pile: await box(page, "div[class*='group/pile']"),
      h1: await box(page, "h1"),
      cta: await box(page, "[data-cta='hero']").then((b) => b ?? box(page, "main a", { text: "Book a 30-minute call" })),
    }),
  );
  await viewportStill(page, fmt, "hero-light");

  await walk(page);

  // On a phone the pile sits below the fold: a still of the whole hero to pan down.
  if (mobile) {
    await still(page, fmt, "top", "#top", {
      pad: 0,
      targets: [
        { id: "pile", selector: "div[class*='group/pile']" },
        { id: "h1", selector: "h1" },
      ],
    });
  }

  // Stills to pan across: the comparison and the sprint timeline.
  await still(page, fmt, "gap", "#gap", {
    targets: [
      { id: "us", selector: mobile ? "#gap dl > div" : "#gap th", text: mobile ? undefined : "SprintZero" },
      { id: "title", selector: "#gap h2" },
    ],
  });
  await still(page, fmt, "sprint", "#sprint", {
    targets: [
      { id: "title", selector: "#sprint h2" },
      { id: "call", selector: "#sprint li", text: "The call" },
      { id: "start", selector: "#sprint li", text: "Clock starts" },
      { id: "handover", selector: "#sprint li", text: "Handover" },
    ],
  });

  // Work: a zine card turns full colour under the pointer (desktop) or the wall scrolls past (phone).
  await scrollTo(page, "#work h2", mobile ? 90 : 110);
  await record(
    page,
    fmt,
    "work",
    async ({ log }) => {
      if (mobile) {
        for (let i = 0; i < 26; i++) {
          await page.mouse.wheel(0, 34);
          await sleep(60);
        }
        return sleep(900);
      }
      const card = await box(page, "#work a", { text: "Sukhna Lake 3D" });
      const a = { x: card.x + card.w * 0.5, y: card.y + card.h + 120 };
      await page.mouse.move(a.x, a.y);
      log(a.x, a.y);
      await sleep(500);
      await glide(page, log, a, centre(card), 900);
      await sleep(2200);
    },
    async () => ({ card: await box(page, "#work a", { text: "Sukhna Lake 3D" }), title: await box(page, "#work h2") }),
  );

  // Scope builder: pick types and features; the order slip reprints.
  await scrollTo(page, "#pricing fieldset", mobile ? 150 : 96);
  await record(
    page,
    fmt,
    "scope",
    async ({ log }) => {
      const chip = (t) => box(page, "[role=checkbox],[role=radio]", { text: t });
      let at = { x: mobile ? 200 : 400, y: mobile ? 520 : 820 };
      if (!mobile) {
        await page.mouse.move(at.x, at.y);
        log(at.x, at.y);
      }
      await sleep(600);
      for (const label of ["Mobile app", "Payments", "AI features"]) {
        if (mobile) {
          // A thumb: the chip scrolls into reach, then a tap (logged for the tap ring).
          const loc = page.locator("[role=checkbox],[role=radio]").filter({ hasText: label }).first();
          await loc.scrollIntoViewIfNeeded();
          await sleep(250);
          const bb = await loc.boundingBox();
          log(bb.x + bb.width / 2, bb.y + bb.height / 2, "tap");
          await loc.tap();
        } else {
          const b = await chip(label);
          await glide(page, log, at, centre(b), 520);
          at = centre(b);
          await sleep(120);
          await clickAt(page, log, fmt, b);
        }
        await sleep(1150);
      }
      await sleep(900);
    },
    async () => ({
      price: await box(page, "#pricing div", { text: "Estimate" }),
      clock: await box(page, "#pricing div", { text: "On the clock" }),
      readout: await box(page, "#pricing div.sticky"),
    }),
  );
  await ctx.close();

  // Booking: the scope arrives with you, and Cal's month view loads.
  {
    const { ctx: c2, page: p2 } = await openPage(browser, fmt);
    await settle(p2, "/book?scope=saas.mobile~auth.payments~idea");
    if (mobile) await p2.evaluate(() => window.scrollTo(0, 250));
    await p2.waitForFunction(() => !document.body.textContent.includes("Loading the calendar"), null, { timeout: 30000 }).catch(() => {});
    await sleep(1500);
    await record(
      p2,
      fmt,
      "book",
      async ({ log }) => {
        if (mobile) return sleep(3200);
        const strip = await box(p2, "p", { text: "Your scope" });
        const a = { x: 900, y: 780 };
        await p2.mouse.move(a.x, a.y);
        log(a.x, a.y);
        await sleep(400);
        await glide(p2, log, a, { x: strip.x + strip.w * 0.3, y: strip.y + strip.h / 2 }, 900);
        await sleep(1800);
      },
      async () => ({ strip: await box(p2, "p", { text: "Your scope" }), cal: await box(p2, "iframe") }),
    );
    await c2.close();
  }

  // Night print: the same hero, dark.
  {
    const { ctx: c3, page: p3 } = await openPage(browser, fmt, "dark");
    await settle(p3, "/");
    await viewportStill(p3, fmt, "hero-dark");
    await c3.close();
  }
}

const browser = await chromium.launch();
for (const fmt of Object.keys(FORMATS)) {
  if (ONLY && ONLY !== fmt) continue;
  await shoot(browser, fmt);
}
await browser.close();

// One index for the film: every clip's and still's metadata, per format.
const index = {};
for (const fmt of Object.keys(FORMATS)) {
  const dir = path.join(OUT, fmt);
  if (!fs.existsSync(dir)) continue;
  index[fmt] = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    index[fmt][f.replace(/\.json$/, "")] = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  }
}
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index));
console.log(`✓ captures/index.json (${Object.entries(index).map(([k, v]) => `${k}: ${Object.keys(v).length}`).join(", ")})`);
