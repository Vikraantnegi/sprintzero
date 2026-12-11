#!/usr/bin/env node
/**
 * SEO and answer-engine check against a running build (no browser needed).
 *
 *   npm run build && npx next start -p 3100 &
 *   npm run seo:check                                     # against http://localhost:3100
 *   npm run seo:check -- --base https://sprint0.trymurmur.studio
 *
 * Reads robots.txt and the sitemap, then for every listed page checks: a 200, one <h1>, a canonical and
 * og:url equal to the sitemap URL, a share image that loads, a title and a description, JSON-LD that
 * parses, and a dateModified that matches the sitemap's lastmod. Then it checks that the static llms
 * files still say what the site says: every FAQ question and answer word for word in llms-full.txt,
 * the price range from the Service JSON-LD in both files, and every case page in both files.
 * Exits 1 on any error; warnings (title or description length) don't fail it.
 */

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
const base = opt("base", "http://localhost:3100").replace(/\/$/, "");

const errors = [];
const warnings = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const attr = (html, re) => {
  const m = html.match(re);
  return m ? decode(m[1]) : null;
};
const meta = (html, key, name = "property") =>
  attr(html, new RegExp(`<meta ${name}="${key.replace(/[:]/g, "\\:")}" content="([^"]*)"`));

async function get(url) {
  const res = await fetch(url, { redirect: "manual" });
  return { status: res.status, type: res.headers.get("content-type") || "", text: await res.text() };
}

// Production URLs in the sitemap and tags point at the live origin; map them onto --base.
let origin = null;
const local = (url) => (origin && url.startsWith(origin) ? base + url.slice(origin.length) : url);

// robots.txt
const robots = await get(`${base}/robots.txt`);
if (robots.status !== 200) fail("/robots.txt", `status ${robots.status}`);
const sitemapLine = robots.text.match(/^Sitemap:\s*(\S+)/im);
if (!sitemapLine) fail("/robots.txt", "no Sitemap line");
else origin = new URL(sitemapLine[1]).origin;
if (!origin) {
  // Without the production origin, URLs can't be mapped onto --base and the check would test the live site instead.
  for (const e of errors) console.log(`FAIL  ${e}`);
  process.exit(1);
}
if (/^Disallow:\s*\/\s*$/im.test(robots.text)) fail("/robots.txt", "a group disallows the whole site");

// sitemap.xml
const sitemap = await get(`${base}/sitemap.xml`);
if (sitemap.status !== 200) fail("/sitemap.xml", `status ${sitemap.status}`);
const entries = [...sitemap.text.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, u]) => ({
  loc: u.match(/<loc>([^<]+)<\/loc>/)[1],
  lastmod: u.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
  images: [...u.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((m) => m[1]),
}));
if (!entries.length) fail("/sitemap.xml", "no <url> entries");
// Dates in updated.ts are the operator's (IST), so "today" is today in India, not in UTC.
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

const ld = {};
for (const e of entries) {
  const path = new URL(e.loc).pathname;
  if (!e.lastmod) fail(path, "no lastmod in the sitemap");
  else if (e.lastmod > today) fail(path, `lastmod ${e.lastmod} is in the future`);
  for (const img of e.images) {
    const r = await fetch(local(img), { method: "HEAD" });
    if (r.status !== 200) fail(path, `sitemap image ${img} returns ${r.status}`);
  }

  const page = await get(local(e.loc));
  if (page.status !== 200) {
    fail(path, `status ${page.status}`);
    continue;
  }
  const html = page.text;

  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) fail(path, `${h1s} <h1> elements`);

  const canonical = attr(html, /<link rel="canonical" href="([^"]+)"/);
  if (canonical !== e.loc) fail(path, `canonical ${canonical} is not the sitemap URL ${e.loc}`);
  const ogUrl = meta(html, "og:url");
  if (ogUrl !== e.loc) fail(path, `og:url ${ogUrl} is not ${e.loc}`);

  const title = attr(html, /<title>([^<]*)<\/title>/);
  if (!title) fail(path, "no <title>");
  else if (title.length > 65) warn(path, `title is ${title.length} characters (search results cut near 60)`);
  const description = meta(html, "description", "name");
  if (!description) fail(path, "no meta description");
  else if (description.length < 70 || description.length > 170) warn(path, `description is ${description.length} characters`);

  const ogImage = meta(html, "og:image");
  if (!ogImage) fail(path, "no og:image");
  else {
    const r = await fetch(local(ogImage), { method: "HEAD" });
    if (r.status !== 200 || !(r.headers.get("content-type") || "").startsWith("image/"))
      fail(path, `og:image ${ogImage} returns ${r.status} ${r.headers.get("content-type")}`);
  }

  ld[path] = [];
  for (const [, block] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(block);
      ld[path].push(...(data["@graph"] ?? [data]));
    } catch (err) {
      fail(path, `JSON-LD does not parse: ${err.message}`);
    }
  }
  if (!ld[path].length) fail(path, "no JSON-LD");
  if (ld[path].length && !ld[path].some((n) => n.dateModified)) fail(path, "no JSON-LD node carries dateModified");
  for (const node of ld[path]) {
    if (node.dateModified && node.dateModified !== e.lastmod)
      fail(path, `${node["@type"]} dateModified ${node.dateModified} is not the sitemap lastmod ${e.lastmod}`);
  }
}

// An unknown path is a real 404 and isn't indexed.
const missing = await get(`${base}/seo-check-does-not-exist`);
if (missing.status !== 404) fail("404", `unknown path returns ${missing.status}`);
if (!/<meta name="robots" content="[^"]*noindex/.test(missing.text)) fail("404", "no noindex");

// llms.txt and llms-full.txt say what the site says.
const llms = {};
for (const f of ["/llms.txt", "/llms-full.txt"]) {
  const r = await get(`${base}${f}`);
  if (r.status !== 200) fail(f, `status ${r.status}`);
  if (!r.type.startsWith("text/plain") || !/charset=utf-8/i.test(r.type)) fail(f, `content-type ${r.type}`);
  llms[f] = r.text.replace(/\s+/g, " ");
}

const home = ld["/"] ?? [];
const faq = home.find((n) => n["@type"] === "FAQPage");
if (!faq) fail("/", "no FAQPage JSON-LD");
else {
  for (const q of faq.mainEntity) {
    const question = q.name.replace(/\s+/g, " ");
    // llms-full.txt is read away from the page, so "on this page" there reads "on the home page".
    const answer = q.acceptedAnswer.text.replace(/\s+/g, " ").replaceAll("on this page", "on the home page");
    if (!llms["/llms-full.txt"].includes(`### ${question}`)) fail("/llms-full.txt", `FAQ question missing: "${question}"`);
    if (!llms["/llms-full.txt"].includes(answer)) fail("/llms-full.txt", `FAQ answer differs from the site: "${question}"`);
  }
}

const service = home.find((n) => n["@type"] === "Service");
if (!service) fail("/", "no Service JSON-LD");
else {
  for (const offer of service.offers) {
    const { priceCurrency: currency, minPrice, maxPrice } = offer.priceSpecification;
    const locale = currency === "INR" ? "en-IN" : "en-US";
    const fmt = (n) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
    const range = `${fmt(minPrice)} to ${fmt(maxPrice)}`;
    for (const f of Object.keys(llms)) if (!llms[f].includes(range)) fail(f, `price range ${range} (from the Service JSON-LD) missing`);
  }
}

for (const e of entries.filter((x) => x.loc.includes("/work/"))) {
  for (const f of Object.keys(llms)) if (!llms[f].includes(e.loc)) fail(f, `case page ${e.loc} missing`);
}

for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`FAIL  ${e}`);
console.log(`\nseo-check: ${entries.length} pages, ${errors.length} errors, ${warnings.length} warnings (${base})`);
process.exit(errors.length ? 1 : 0);
