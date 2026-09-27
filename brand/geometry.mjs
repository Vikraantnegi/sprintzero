/**
 * SprintZero mark geometry. One source for the site (React) and the brand
 * templates (build-tokens.mjs writes static SVGs and shared/marks.js from it).
 *
 * The mark is a zero drawn as N ticks on an upright ellipse, spaced by equal
 * arc length, starting at the top and running clockwise. Tick 0 is the start
 * of the clock (the only signal). Every `dayEvery` tick is a longer day mark.
 */

/** @typedef {{ i: number, x1: number, y1: number, x2: number, y2: number, kind: "start" | "day" | "tick" }} Tick */

const round = (n) => Math.round(n * 100) / 100;

/**
 * @param {{ ticks?: number, width?: number, height?: number, rx?: number, ry?: number, len?: number, dayLen?: number, dayEvery?: number }} [o]
 * @returns {{ width: number, height: number, stroke: number, ticks: Tick[] }}
 */
export function markGeometry(o = {}) {
  const ticks = o.ticks ?? 72;
  const width = o.width ?? 100;
  const height = o.height ?? 128;
  const rx = o.rx ?? 34;
  const ry = o.ry ?? 46;
  const len = o.len ?? (ticks > 30 ? 10 : ticks > 16 ? 13 : 17);
  const dayLen = o.dayLen ?? len * 1.4;
  const dayEvery = o.dayEvery ?? ticks / 3;
  const cx = width / 2;
  const cy = height / 2;

  // Sample the ellipse finely and walk it by arc length so ticks sit evenly.
  const samples = 4096;
  const pts = [];
  let total = 0;
  let prev = null;
  for (let s = 0; s <= samples; s++) {
    const t = -Math.PI / 2 + (s / samples) * Math.PI * 2;
    const p = { t, x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) };
    if (prev) total += Math.hypot(p.x - prev.x, p.y - prev.y);
    p.d = total;
    pts.push(p);
    prev = p;
  }

  const out = [];
  let k = 0;
  for (let i = 0; i < ticks; i++) {
    const target = (i / ticks) * total;
    while (k < pts.length - 1 && pts[k + 1].d < target) k++;
    const { t } = pts[k];
    const x = cx + rx * Math.cos(t);
    const y = cy + ry * Math.sin(t);
    // Outward normal of the ellipse at t.
    let nx = ry * Math.cos(t);
    let ny = rx * Math.sin(t);
    const nl = Math.hypot(nx, ny);
    nx /= nl;
    ny /= nl;
    const kind = i === 0 ? "start" : i % dayEvery === 0 ? "day" : "tick";
    const L = kind === "tick" ? len : dayLen;
    // Ticks grow outward from a fixed inner edge, so day marks read as longer.
    const inner = len / 2;
    out.push({
      i,
      kind,
      x1: round(x - nx * inner),
      y1: round(y - ny * inner),
      x2: round(x - nx * inner + nx * L),
      y2: round(y - ny * inner + ny * L),
    });
  }
  const stroke = ticks > 30 ? 1.55 : ticks > 16 ? 3.4 : 6;
  return { width, height, stroke, ticks: out };
}

/** Path data for a set of ticks (one subpath per tick). */
export function ticksPath(list) {
  return list.map((t) => `M${t.x1} ${t.y1}L${t.x2} ${t.y2}`).join("");
}

/**
 * The small cut (below ~96px): the same upright zero as a closed solid ring,
 * with the start tick standing on top like a stopwatch crown. Closed on
 * purpose: a gap with a line in it reads as a power button.
 * Same 100x128 box as the tick cut so the two swap without moving.
 */
export function ringGeometry({ width = 100, height = 128, rx = 33, ry = 43, stroke = 12 } = {}) {
  const cx = width / 2;
  const cy = height / 2 + 5;
  const ring = `M${cx} ${round(cy - ry)}A${rx} ${ry} 0 1 1 ${cx} ${round(cy + ry)}A${rx} ${ry} 0 1 1 ${cx} ${round(cy - ry)}Z`;
  const outer = cy - ry - stroke / 2;
  const tick = `M${cx} ${round(outer - stroke * 1.15)}L${cx} ${round(outer)}`;
  return { width, height, stroke, ring, tick, tickWidth: round(stroke * 1.25) };
}

/**
 * Static SVG markup for the mark. `ink` and `signal` are CSS colour values
 * (use "currentColor" and "var(--signal)" for themeable output).
 * cut: "ticks" (72 ticks, 64px and up) or "ring" (the small cut).
 * tile: a colour for a square plate behind the mark (favicons, avatars).
 */
export function markSvg({ cut = "ticks", ticks = 72, ink = "currentColor", signal = "var(--signal)", title, tile } = {}) {
  const W = 100;
  const H = 128;
  const pad = tile ? 18 : 0;
  const side = H + pad * 2;
  const box = tile ? `${-(H - W) / 2 - pad} ${-pad} ${side} ${side}` : `0 0 ${W} ${H}`;
  const plate = tile ? `<rect x="${-(H - W) / 2 - pad}" y="${-pad}" width="${side}" height="${side}" fill="${tile}"/>` : "";
  const label = title ? `<title>${title}</title>` : "";
  let body;
  if (cut === "ring") {
    const r = ringGeometry();
    body =
      `<path d="${r.ring}" stroke="${ink}" stroke-width="${r.stroke}" stroke-linecap="butt"/>` +
      `<path d="${r.tick}" stroke="${signal}" stroke-width="${r.tickWidth}" stroke-linecap="butt"/>`;
  } else {
    const g = markGeometry({ ticks });
    const rest = g.ticks.filter((t) => t.kind !== "start");
    const start = g.ticks.filter((t) => t.kind === "start");
    body =
      `<path d="${ticksPath(rest)}" stroke="${ink}" stroke-width="${g.stroke}" stroke-linecap="butt"/>` +
      `<path d="${ticksPath(start)}" stroke="${signal}" stroke-width="${g.stroke * 1.35}" stroke-linecap="butt"/>`;
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" fill="none" role="img"${title ? "" : ' aria-hidden="true"'}>` +
    label +
    plate +
    body +
    `</svg>`
  );
}

/**
 * The 72-hour ruler: one tick per hour. Hour marks every 6h are taller,
 * day boundaries (0, 24, 48, 72) tallest. Returns ticks in a 0..width box.
 */
export function rulerGeometry({ hours = 72, width = 720, height = 28 } = {}) {
  const step = width / hours;
  const out = [];
  for (let h = 0; h <= hours; h++) {
    const kind = h % 24 === 0 ? "day" : h % 6 === 0 ? "six" : "hour";
    const tall = kind === "day" ? height : kind === "six" ? height * 0.6 : height * 0.36;
    out.push({ h, kind, x: round(h * step), y1: round(height - tall), y2: height });
  }
  return { width, height, step, ticks: out };
}
