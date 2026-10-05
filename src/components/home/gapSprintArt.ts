/**
 * Small, static contour art for the home sections (Gap, Sprint, Closing).
 *
 * The hero draws the real 72-contour mountain; these sections only need a
 * light survey texture behind their diagrams, so they share one cheap
 * generator: closed, nested, slightly wobbling rings around a summit,
 * clipped to the figure so only the visible part of each ring is emitted
 * (a few KB for a whole figure, not 150). Deterministic: same seed, same
 * mountain, on the server and in the browser.
 */

export type Pt = [number, number];
export type Ring = { d: string; /** 0 plain, 1 every fourth, 2 every eighth (index contour) */ tier: 0 | 1 | 2 };

const TAU = Math.PI * 2;
const i0 = (n: number) => Math.round(n);

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** [harmonic, amplitude]: low harmonics shape the mountain, high ones roughen the lines. */
const HARMONICS: ReadonlyArray<readonly [number, number]> = [
  [2, 0.11],
  [3, 0.09],
  [4, 0.06],
  [6, 0.04],
  [9, 0.025],
];

type RingOptions = {
  /** The summit, in viewBox units. */
  cx: number;
  cy: number;
  /** Inner and outer radius, and how many rings between them. */
  r0: number;
  r1: number;
  count: number;
  /** Horizontal stretch; 1 is a circle. */
  rx?: number;
  /** Outer rings drift this far (as a fraction of r1) from the summit: a lopsided mountain. */
  lean?: Pt;
  seed?: number;
  /** The visible viewBox [x0, y0, x1, y1]; points far outside it are not emitted. */
  box: [number, number, number, number];
};

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const pt = (p: Pt) => `${i0(p[0])} ${i0(p[1])}`;

/** Quadratic smoothing through a run of points, as in src/lib/topo.ts. */
function openRun(run: Pt[]): string {
  if (run.length < 2) return "";
  if (run.length === 2) return `M${pt(run[0])}L${pt(run[1])}`;
  let d = `M${pt(run[0])}`;
  for (let i = 1; i < run.length - 1; i++) d += `Q${pt(run[i])} ${pt(mid(run[i], run[i + 1]))}`;
  return `${d}L${pt(run[run.length - 1])}`;
}

function closedRing(p: Pt[]): string {
  const n = p.length;
  let d = `M${pt(mid(p[n - 1], p[0]))}`;
  for (let i = 0; i < n; i++) d += `Q${pt(p[i])} ${pt(mid(p[i], p[(i + 1) % n]))}`;
  return `${d}Z`;
}

export function contourRings({ cx, cy, r0, r1, count, rx = 1.18, lean = [0, 0], seed = 5, box }: RingOptions): Ring[] {
  const rand = mulberry32(seed);
  const phase = HARMONICS.map(() => rand() * TAU);
  // Longer than the longest segment (about 70 units), so a cut never lands inside the visible box.
  const margin = 100;
  const [bx0, by0, bx1, by1] = box;
  const inside = (p: Pt) => p[0] > bx0 - margin && p[0] < bx1 + margin && p[1] > by0 - margin && p[1] < by1 + margin;

  const rings: Ring[] = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : i / (count - 1);
    const rho = r0 + (r1 - r0) * Math.pow(t, 1.18);
    const amp = 0.55 + 0.75 * t;
    const x0 = cx + lean[0] * t * r1;
    const y0 = cy + lean[1] * t * r1;
    const n = Math.round(Math.min(44, Math.max(16, rho / 5.5 + 14)));
    const pts: Pt[] = [];
    for (let j = 0; j < n; j++) {
      const th = (j / n) * TAU;
      let w = 1;
      HARMONICS.forEach(([h, a], k) => {
        if (h * 4 <= n) w += amp * a * Math.cos(h * th + phase[k] + t * h * 0.35);
      });
      pts.push([x0 + Math.cos(th) * rho * w * rx, y0 + Math.sin(th) * rho * w]);
    }

    let d = "";
    if (pts.every(inside)) {
      d = closedRing(pts);
    } else {
      // Rotate so the walk starts on a point that is out of the box, then keep each inside run.
      const s = pts.findIndex((p) => !inside(p));
      const rot = [...pts.slice(s), ...pts.slice(0, s)];
      let run: Pt[] = [];
      for (const p of rot) {
        if (inside(p)) run.push(p);
        else {
          d += openRun(run);
          run = [];
        }
      }
      d += openRun(run);
    }
    if (d) rings.push({ d, tier: i % 8 === 7 ? 2 : i % 4 === 3 ? 1 : 0 });
  }
  return rings;
}

/** A smooth curve that passes exactly through every point (Catmull-Rom as cubic Beziers). */
export function through(points: Pt[]): string {
  let d = `M${pt(points[0])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return d;
}

/** A straight-edged path through points. */
export function polyline(points: Pt[]): string {
  return points.map((p, i) => `${i ? "L" : "M"}${pt(p)}`).join("");
}
