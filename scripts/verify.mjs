#!/usr/bin/env node
/**
 * Full-page verification: every page × 1440/390 × day/night.
 *
 *   npm run verify                                  # against http://localhost:3100
 *   npm run verify -- --base http://localhost:3000 --out .verify --pages /,/book
 *   npm run verify -- --slow                        # throttle network (slow 4G) to catch font-swap shifts
 *   npm run verify -- --tz Europe/Berlin            # as a European visitor (the cookie banner shows)
 *
 * Every page loads in a fresh browser context (cold cache), as if it were the landing page.
 * For each capture it records: cumulative layout shift (with sources), LCP,
 * console errors, and horizontal overflow. Screenshots go to <out>/<page>-<width>-<theme>.png
 * and a summary to <out>/report.json. Exits 1 if any page shifts, overflows or logs an error.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
const base = opt("base", "http://localhost:3100");
const out = opt("out", ".verify");
const pages = opt(
  "pages",
  "/,/book,/book?scope=saas~auth.payments~idea,/work/murmur,/work/creature-clash,/work/sukhna-lake-3d,/work/aawas-3d,/about,/contact,/privacy,/does-not-exist",
).split(",");
const widths = opt("widths", "1440,390").split(",").map(Number);
const themes = opt("themes", "light,dark").split(",");
const slow = args.includes("--slow");
const tz = opt("tz", undefined);
const shots = !args.includes("--no-shots");

fs.mkdirSync(out, { recursive: true });

const PROBE = () => {
  window.__cls = 0;
  window.__shifts = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (e.hadRecentInput) continue;
      window.__cls += e.value;
      window.__shifts.push({
        t: Math.round(e.startTime),
        v: +e.value.toFixed(4),
        src: (e.sources || []).map((s) => {
          const n = s.node && (s.node.nodeType === 1 ? s.node : s.node.parentElement);
          return n ? `${n.tagName.toLowerCase()}.${String(n.className).slice(0, 50)} "${(n.textContent || "").trim().slice(0, 30)}"` : "?";
        }),
      });
    }
  }).observe({ type: "layout-shift", buffered: true });
  window.__lcp = null;
  new PerformanceObserver((list) => {
    const e = list.getEntries().at(-1);
    window.__lcp = { t: Math.round(e.startTime), el: e.element ? e.element.tagName.toLowerCase() : null, text: (e.element?.textContent || "").trim().slice(0, 40) };
  }).observe({ type: "largest-contentful-paint", buffered: true });
};

const browser = await chromium.launch();
const report = [];
let failed = 0;

for (const width of widths) {
  const mobile = width < 768;
  for (const theme of themes) {
    for (const p of pages) {
      // A fresh context per page: a cold cache, like a visitor landing on this page first,
      // so font swaps and late images show up on every page, not just the first one loaded.
      const ctx = await browser.newContext({
        viewport: { width, height: mobile ? 844 : 900 },
        deviceScaleFactor: 1,
        isMobile: mobile,
        hasTouch: mobile,
        ...(tz ? { timezoneId: tz } : {}),
      });
      await ctx.addInitScript((t) => {
        try {
          localStorage.setItem("sz-theme", t);
        } catch {}
      }, theme);
      await ctx.addInitScript(PROBE);
      const page = await ctx.newPage();
      const errors = [];
      const expect404 = p.includes("does-not-exist");
      page.on("console", (m) => {
        if (m.type() !== "error") return;
        if (expect404 && m.text().includes("404")) return; // the not-found page's own status
        errors.push(m.text().slice(0, 200));
      });
      page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
      if (slow) {
        const cdp = await ctx.newCDPSession(page);
        await cdp.send("Network.emulateNetworkConditions", {
          offline: false,
          latency: 150,
          downloadThroughput: (1.6 * 1024 * 1024) / 8,
          uploadThroughput: (750 * 1024) / 8,
        });
      }
      await page.goto(base + p, { waitUntil: "networkidle", timeout: 90000 });
      await page.waitForTimeout(1600);
      const firstScreen = await page.evaluate(() => ({ cls: window.__cls, shifts: window.__shifts, lcp: window.__lcp }));

      // Walk the page so reveal-on-scroll content is in its final state for the screenshot.
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 400) {
        await page.evaluate((yy) => window.scrollTo(0, yy), y);
        await page.waitForTimeout(120);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(700);

      const after = await page.evaluate(() => ({
        cls: window.__cls,
        shifts: window.__shifts,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      }));
      const name = `${p === "/" ? "home" : p.replace(/^\//, "").replace(/[/?=~.]/g, "-")}-${width}-${theme}`;
      if (shots) {
        // Full-page captures stitch the page, which misplaces fixed bars; hide the sticky CTA there
        // and show it in a separate mid-page viewport shot on mobile instead.
        await page.addStyleTag({ content: "[data-sticky-cta]{display:none!important}" }).then((h) => page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true }).then(() => h.evaluate((el) => el.remove())));
        if (mobile && p === "/") {
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.45));
          await page.waitForTimeout(700);
          await page.screenshot({ path: path.join(out, `${name}-sticky.png`) });
          await page.evaluate(() => window.scrollTo(0, 0));
        }
      }

      const row = {
        name,
        clsLoad: +firstScreen.cls.toFixed(4),
        clsScroll: +after.cls.toFixed(4),
        lcp: firstScreen.lcp,
        overflow: after.overflow,
        errors,
        shifts: after.shifts,
      };
      const bad = row.clsScroll > 0.001 || row.overflow > 0 || errors.length > 0;
      if (bad) failed++;
      report.push(row);
      console.log(
        `${bad ? "✗" : "✓"} ${name.padEnd(28)} cls ${row.clsLoad}/${row.clsScroll}  lcp ${row.lcp ? `${row.lcp.t}ms <${row.lcp.el}>` : "-"}  overflow ${row.overflow}  errors ${errors.length}`,
      );
      if (bad) {
        for (const s of row.shifts) console.log(`    shift ${s.v} @${s.t}ms ${s.src.join(" | ")}`);
        for (const e of errors) console.log(`    error ${e}`);
      }
      await page.close();
      await ctx.close();
    }
  }
}
await browser.close();
fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2));
console.log(`${report.length - failed}/${report.length} clean. Screenshots in ${out}/`);
process.exit(failed ? 1 : 0);
