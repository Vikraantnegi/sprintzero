/**
 * The Summit Window map: 72 contour lines (one per hour of the sprint) drawn
 * from a generated height field with marching squares, plus a route from base
 * camp to the summit. Deterministic: same seed, same mountain, on the server
 * and everywhere else. Lab only (src/app/lab/summit).
 */

export type Pt = [number, number];

export type Contour = { k: number; d: string };

export type Camp = {
  id: "base" | "t0" | "t24" | "t60" | "t72";
  at: Pt;
  /** Index into the route points where this camp sits. */
  index: number;
  title: string;
  sub: string;
  /** Put the label on the left of the marker. */
  left?: boolean;
  /** Nudge the label down so neighbouring labels never touch. */
  dy?: number;
};

export type SummitMap = {
  w: number;
  h: number;
  contours: Contour[];
  routeD: string;
  route: Pt[];
  /** Hours (0 to 72) at each route point, never decreasing. */
  hours: number[];
  /** Contour level (1 to 72) the climber stands on at each route point. */
  levels: number[];
  summit: Pt;
  base: Pt;
  camps: Camp[];
  idxLabels: { k: number; x: number; y: number }[];
};

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(seed: number) {
  const r = mulberry32(seed);
  const N = 64;
  const grid = Array.from({ length: N * N }, () => r());
  const s = (t: number) => t * t * (3 - 2 * t);
  const g = (a: number, b: number) => grid[(((b % N) + N) % N) * N + (((a % N) + N) % N)];
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = s(x - xi);
    const v = s(y - yi);
    const a = g(xi, yi) * (1 - u) + g(xi + 1, yi) * u;
    const b = g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u;
    return a * (1 - v) + b * v;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function buildSummit({ w = 1440, h = 900, cols = 120, rows = 75, levels = 72, seed = 11 } = {}): SummitMap {
  const noise = makeNoise(seed);
  const asp = w / h;
  // [x, y, amplitude, sx, sy] in aspect space
  const peaks: [number, number, number, number, number][] = [
    [1.18, 0.4, 1.0, 0.2, 0.17],
    [0.98, 0.64, 0.5, 0.26, 0.2],
    [1.5, 0.64, 0.55, 0.17, 0.17],
    [0.78, 0.3, 0.42, 0.18, 0.15],
    [0.25, 0.7, 0.34, 0.26, 0.2],
    [1.38, 0.1, 0.38, 0.13, 0.1],
    [0.45, 0.2, 0.28, 0.2, 0.14],
  ];
  const hAt = (u: number, v: number) => {
    const x = u * asp;
    const y = v;
    let z = 0;
    for (const [cx, cy, a, sx, sy] of peaks) {
      z += a * Math.exp(-(((x - cx) ** 2) / (2 * sx * sx) + ((y - cy) ** 2) / (2 * sy * sy)));
    }
    return z + 0.16 * (noise(x * 4.2, y * 4.2) - 0.5) + 0.08 * (noise(x * 9, y * 9) - 0.5) + 0.04 * (noise(x * 19, y * 19) - 0.5);
  };

  const cw = w / cols;
  const ch = h / rows;
  const g: number[][] = [];
  let max = -Infinity;
  let top: Pt = [0, 0];
  for (let j = 0; j <= rows; j++) {
    const row: number[] = [];
    for (let i = 0; i <= cols; i++) {
      const v = hAt(i / cols, j / rows);
      row.push(v);
      if (v > max) {
        max = v;
        top = [i, j];
      }
    }
    g.push(row);
  }
  const summit: Pt = [top[0] * cw, top[1] * ch];

  const pt = (id: string, l: number): Pt => {
    const [i, j] = id.slice(1).split(",").map(Number);
    if (id[0] === "H") {
      const f = (l - g[j][i]) / (g[j][i + 1] - g[j][i]);
      return [(i + f) * cw, j * ch];
    }
    const f = (l - g[j][i]) / (g[j + 1][i] - g[j][i]);
    return [i * cw, (j + f) * ch];
  };

  const contour = (l: number): Pt[][] => {
    const segs: [string, string][] = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const va = g[j][i];
        const vb = g[j][i + 1];
        const vc = g[j + 1][i + 1];
        const vd = g[j + 1][i];
        const idx = (va >= l ? 8 : 0) | (vb >= l ? 4 : 0) | (vc >= l ? 2 : 0) | (vd >= l ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const T = `H${i},${j}`;
        const B = `H${i},${j + 1}`;
        const L = `V${i},${j}`;
        const R = `V${i + 1},${j}`;
        const center = (va + vb + vc + vd) / 4 >= l;
        const add = (a: string, b: string) => segs.push([a, b]);
        switch (idx) {
          case 1: add(L, B); break;
          case 2: add(B, R); break;
          case 3: add(L, R); break;
          case 4: add(T, R); break;
          case 5: if (center) { add(T, L); add(B, R); } else { add(T, R); add(L, B); } break;
          case 6: add(T, B); break;
          case 7: add(T, L); break;
          case 8: add(T, L); break;
          case 9: add(T, B); break;
          case 10: if (center) { add(T, R); add(L, B); } else { add(T, L); add(B, R); } break;
          case 11: add(T, R); break;
          case 12: add(L, R); break;
          case 13: add(B, R); break;
          case 14: add(L, B); break;
        }
      }
    }
    const adj = new Map<string, number[]>();
    segs.forEach((s, k) => {
      for (const e of s) {
        const list = adj.get(e);
        if (list) list.push(k);
        else adj.set(e, [k]);
      }
    });
    const used = new Array<boolean>(segs.length).fill(false);
    const lines: Pt[][] = [];
    for (let k = 0; k < segs.length; k++) {
      if (used[k]) continue;
      used[k] = true;
      const chain = [segs[k][0], segs[k][1]];
      for (let dir = 0; dir < 2; dir++) {
        for (;;) {
          const end = dir === 0 ? chain[chain.length - 1] : chain[0];
          const cand = (adj.get(end) ?? []).find((q) => !used[q]);
          if (cand === undefined) break;
          used[cand] = true;
          const other = segs[cand][0] === end ? segs[cand][1] : segs[cand][0];
          if (dir === 0) chain.push(other);
          else chain.unshift(other);
        }
      }
      lines.push(chain.map((id) => pt(id, l)));
    }
    return lines;
  };

  // Every other point is enough: the quadratic smoothing below rounds the corners.
  const thin = (pts: Pt[]) => pts.filter((_, i) => i % 2 === 0 || i === pts.length - 1);
  const smooth = (all: Pt[]) => {
    const pts = all.length > 5 ? thin(all) : all;
    if (pts.length < 3) return `M${r1(pts[0][0])} ${r1(pts[0][1])}L${r1(pts[pts.length - 1][0])} ${r1(pts[pts.length - 1][1])}`;
    let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += `Q${r1(pts[i][0])} ${r1(pts[i][1])} ${r1(mx)} ${r1(my)}`;
    }
    const last = pts[pts.length - 1];
    return `${d}L${r1(last[0])} ${r1(last[1])}`;
  };

  const contours: Contour[] = [];
  const raw: Record<number, Pt[][]> = {};
  for (let k = 1; k <= levels; k++) {
    const lines = contour((k / (levels + 1)) * max);
    raw[k] = lines;
    contours.push({ k, d: lines.map(smooth).join("") });
  }

  /* ---- the route: base camp to the summit, with a lateral meander ---- */
  const base: Pt = [760, 770];
  const N = 150;
  const route: Pt[] = [];
  {
    const dx = summit[0] - base[0];
    const dy = summit[1] - base[1];
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const m = 58 * Math.sin(t * Math.PI * 3.2) * (1 - 0.55 * t);
      route.push([base[0] + dx * t + nx * m, base[1] + dy * t + ny * m]);
    }
    route[N] = summit;
  }
  const routeD = route.map((p, i) => `${i ? "L" : "M"}${r1(p[0])} ${r1(p[1])}`).join("");

  // contour level (1..72) at each route point, never decreasing
  const levelAt = (p: Pt) => (hAt(p[0] / w, p[1] / h) / max) * (levels + 1);
  let run = 1;
  const rawLevels = route.map((p) => {
    run = Math.max(run, levelAt(p));
    return run;
  });
  const lv0 = rawLevels[0];
  const lvN = rawLevels[N];
  const levelsAlong = rawLevels.map((l) => Math.max(1, Math.min(levels, Math.round(l))));
  const hours = rawLevels.map((l) => Math.round(((l - lv0) / (lvN - lv0)) * 72));

  const firstAt = (hour: number) => {
    const i = hours.findIndex((x) => x >= hour);
    return i < 0 ? N : i;
  };
  const camps: Camp[] = [
    { id: "base", at: base, index: 0, title: "BASE CAMP", sub: "The call, scope and price", left: true },
    { id: "t0", at: route[14], index: 14, title: "T+0H", sub: "Clock starts", dy: 8 },
    { id: "t24", at: route[firstAt(24)], index: firstAt(24), title: "T+24H", sub: "Foundations done" },
    { id: "t60", at: route[firstAt(60)], index: firstAt(60), title: "T+60H", sub: "Build done" },
    { id: "t72", at: summit, index: N, title: "T+72H", sub: "Summit: handover" },
  ];

  const idxLabels = [24, 48].flatMap((k) => {
    const lines = raw[k] ?? [];
    const longest = lines.reduce<Pt[]>((a, b) => (b.length > a.length ? b : a), []);
    if (!longest.length) return [];
    const p = longest.reduce((a, b) => (b[0] > a[0] ? b : a), longest[0]);
    return [{ k, x: r1(p[0]), y: r1(p[1] + 4) }];
  });

  return { w, h, contours, routeD, route, hours, levels: levelsAlong, summit, base, camps, idxLabels };
}
