#!/usr/bin/env node
/** Contact sheet of every capture (first, middle and last frame of each clip, plus stills), to review by eye. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "public", "captures");
const cells = [];
for (const fmt of ["desktop", "mobile"]) {
  const dir = path.join(root, fmt);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
    const name = f.replace(/\.json$/, "");
    const meta = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    const pick = meta.frames ? [meta.frames[0], meta.frames[Math.floor(meta.frames.length / 2)], meta.frames.at(-1)].map((x) => path.join(dir, name, x.file)) : [path.join(dir, `${name}.jpg`)];
    for (const [i, file] of pick.entries()) {
      cells.push(`<figure class="${fmt}"><img src="data:image/jpeg;base64,${fs.readFileSync(file).toString("base64")}"><figcaption>${fmt}/${name}${meta.frames ? ` · ${["first", "mid", "last"][i]} · ${meta.frames.length}f` : " · still"}</figcaption></figure>`);
    }
  }
}
const html = `<style>body{margin:0;padding:10px;background:#222;color:#eee;font:12px monospace;display:grid;grid-template-columns:repeat(6,1fr);gap:10px}figure{margin:0}img{width:100%;max-height:420px;object-fit:contain;object-position:top;background:#000;display:block}</style>${cells.join("")}`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1800, height: 900 } });
await p.setContent(html);
await p.waitForTimeout(500);
const out = path.join(here, "public", "captures", "contact-sheet.png");
await p.screenshot({ path: out, fullPage: true });
await b.close();
console.log(`✓ ${path.relative(process.cwd(), out)}`);
