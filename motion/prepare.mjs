#!/usr/bin/env node
/** Copies the brand exports the film shows (share card, avatar) into motion/public/brand/. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const out = path.join(here, "public", "brand");
fs.mkdirSync(out, { recursive: true });
for (const [from, to] of [
  ["brand/export/light/04-og-1200x630.png", "og.png"],
  ["brand/export/light/01-avatar-1000x1000.png", "avatar.png"],
]) {
  fs.copyFileSync(path.join(root, from), path.join(out, to));
}
console.log("✓ motion/public/brand (og.png, avatar.png)");
