#!/usr/bin/env node
/**
 * Tell IndexNow search engines (Bing, which feeds ChatGPT search and Copilot, plus Yandex, Seznam,
 * Naver) which pages changed, so they recrawl now instead of whenever they next visit.
 *
 *   npm run indexnow                          # dry run: lists what it would send
 *   npm run indexnow -- --send                # every URL in the live sitemap
 *   npm run indexnow -- --send --since 2026-12-11   # only pages whose lastmod is on or after that date
 *
 * Run it after a production deploy that changed page content. The key is public by design: it is the
 * file public/<key>.txt, which proves the site owns the submission. Google doesn't use IndexNow; it
 * reads the sitemap, which robots.txt points to.
 */
import fs from "node:fs";
import path from "node:path";

const SITE_URL = "https://sprint0.trymurmur.studio";
const ENDPOINT = "https://api.indexnow.org/indexnow";

const args = process.argv.slice(2);
const send = args.includes("--send");
const sinceAt = args.indexOf("--since");
const since = sinceAt >= 0 ? args[sinceAt + 1] : null;
if (sinceAt >= 0 && !/^\d{4}-\d{2}-\d{2}$/.test(since ?? "")) {
  console.error("--since needs a date, YYYY-MM-DD");
  process.exit(1);
}

const keyFile = fs.readdirSync(path.join(import.meta.dirname, "..", "public")).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error("No IndexNow key file (public/<32 hex>.txt)");
const key = keyFile.slice(0, -4);

const res = await fetch(`${SITE_URL}/sitemap.xml`);
if (!res.ok) throw new Error(`sitemap.xml returned ${res.status}`);
const xml = await res.text();
const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)]
  .map(([, u]) => ({ loc: u.match(/<loc>([^<]+)<\/loc>/)[1], lastmod: u.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? "" }))
  .filter((u) => !since || u.lastmod >= since)
  .map((u) => u.loc);

if (!urls.length) {
  console.log("Nothing to submit.");
  process.exit(0);
}

const body = { host: new URL(SITE_URL).host, key, keyLocation: `${SITE_URL}/${keyFile}`, urlList: urls };
if (!send) {
  console.log(`Dry run. Would send ${urls.length} URLs to ${ENDPOINT}:\n${urls.join("\n")}\n\nAdd --send to submit.`);
  process.exit(0);
}

const r = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});
// 200 and 202 both mean accepted (202: the key is still being checked).
console.log(`IndexNow: ${r.status} ${r.statusText} for ${urls.length} URLs`);
const reason = (await r.text()).trim();
if (reason) console.log(reason);
process.exit(r.status === 200 || r.status === 202 ? 0 : 1);
