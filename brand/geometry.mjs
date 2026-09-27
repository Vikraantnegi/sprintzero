/**
 * SprintZero mark geometry (Riso Press). One source for the site (React) and
 * the brand templates (build-tokens.mjs writes static SVGs and shared/marks.js).
 *
 * The mark is a zero printed as 72 halftone dots on an upright ellipse, one per
 * hour, spaced by equal arc length from the top, clockwise. It prints in two
 * inks: green in register, pink slightly out (MISREG), so the overlap
 * overprints. The dots are a halftone ramp: tiny at T+00, full at T+72, so the
 * zero fills in as the sprint runs. Dot 0, the start, is the largest.
 */

const round = (n) => Math.round(n * 100) / 100;

export const VIEW = { width: 100, height: 128 };
/** How far the pink plate sits out of register, in viewBox units. */
export const MISREG = { x: 1.3, y: 1 };

/** @returns {{ i: number, cx: number, cy: number, r: number, kind: "start" | "day" | "dot" }[]} */
export function dotRing({ dots = 72, rx = 36, ry = 48, rMin = 1.05, rMax = 2.4, startR = 3.3 } = {}) {
  const cx0 = VIEW.width / 2;
  const cy0 = VIEW.height / 2;
  const samples = 4096;
  const pts = [];
  let total = 0;
  let prev = null;
  for (let s = 0; s <= samples; s++) {
    const t = -Math.PI / 2 + (s / samples) * Math.PI * 2;
    const p = { t, x: cx0 + rx * Math.cos(t), y: cy0 + ry * Math.sin(t) };
    if (prev) total += Math.hypot(p.x - prev.x, p.y - prev.y);
    p.d = total;
    pts.push(p);
    prev = p;
  }
  const out = [];
  let k = 0;
  const dayEvery = dots / 3;
  for (let i = 0; i < dots; i++) {
    const target = (i / dots) * total;
    while (k < pts.length - 1 && pts[k + 1].d < target) k++;
    const kind = i === 0 ? "start" : i % dayEvery === 0 ? "day" : "dot";
    // Halftone ramp: the dot grows with the hour.
    const r = kind === "start" ? startR : rMin + (rMax - rMin) * (i / (dots - 1));
    out.push({ i, cx: round(pts[k].x), cy: round(pts[k].y), r: round(r), kind });
  }
  return out;
}

/** The small cut: the same zero as a ring, twice. */
export const RING = { rx: 33, ry: 44, stroke: 12 };
/** The ring cut's pink plate sits a little further out, so it reads at 16px. */
const RING_MISREG = { x: 3.6, y: 2.8 };

/**
 * Static SVG for the mark. Colours are CSS values; `blend` is how the pink
 * plate combines with the green one ("multiply" on paper, "screen" at night).
 * cut: "dots" (96px and up) or "ring". tile: a colour for a square plate behind.
 */
export function markSvg({
  cut = "dots",
  green = "var(--green)",
  pink = "var(--pink)",
  blend = "var(--blend, multiply)",
  title,
  tile,
} = {}) {
  const W = VIEW.width;
  const H = VIEW.height;
  const pad = tile ? 18 : 0;
  const side = H + pad * 2;
  const box = tile ? `${-(H - W) / 2 - pad} ${-pad} ${side} ${side}` : `0 0 ${W} ${H}`;
  const plate = tile ? `<rect x="${-(H - W) / 2 - pad}" y="${-pad}" width="${side}" height="${side}" fill="${tile}"/>` : "";
  const label = title ? `<title>${title}</title>` : "";
  let body;
  if (cut === "ring") {
    const e = (color, dx, dy) =>
      `<ellipse cx="${W / 2 + dx}" cy="${H / 2 + dy}" rx="${RING.rx}" ry="${RING.ry}" fill="none" stroke="${color}" stroke-width="${RING.stroke}"/>`;
    body = `<g>${e(green, 0, 0)}</g><g style="mix-blend-mode:${blend}">${e(pink, RING_MISREG.x, RING_MISREG.y)}</g>`;
  } else {
    const dots = dotRing();
    const layer = (color, dx, dy) => dots.map((d) => `<circle cx="${round(d.cx + dx)}" cy="${round(d.cy + dy)}" r="${d.r}" fill="${color}"/>`).join("");
    body = `<g>${layer(green, 0, 0)}</g><g style="mix-blend-mode:${blend}">${layer(pink, MISREG.x, MISREG.y)}</g>`;
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" fill="none" role="img"${title ? "" : ' aria-hidden="true"'}>` +
    label +
    plate +
    body +
    `</svg>`
  );
}
