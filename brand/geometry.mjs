/**
 * SprintZero mark geometry. One source for the site (React) and the brand
 * templates (build-tokens.mjs writes static SVGs and shared/marks.js).
 *
 * The mark is the zero from code fonts: a stadium (a rectangle with fully
 * round ends) with a slash through it, so it can never be read as the letter
 * O. It prints in one solid ink: route red on paper, route red on the
 * survey-ink tile, survey ink on a route-red band.
 */

const round = (n) => Math.round(n * 100) / 100;

/** The zero's own box, in viewBox units, and its stroke. */
export const ZERO = { width: 44, height: 66, stroke: 10 };

/** The stadium's centre line and the slash, inside the zero's box. */
export const ZERO_PARTS = (() => {
  const { width: w, height: h, stroke: s } = ZERO;
  const ring = { x: s / 2, y: s / 2, width: w - s, height: h - s, rx: (w - s) / 2, strokeWidth: s };
  const cx = w / 2;
  const cy = h / 2;
  // The slash runs through the centre and ends on the ring's centre line (the round ends
  // of the stadium), with round caps narrower than the ring, so it joins the ring cleanly.
  const dx = ring.width * 0.52;
  const dy = -ring.height * 0.5;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const r = ring.rx;
  const oy = cy - (ring.y + r); // centre of the top round end, relative to the zero's centre
  // |t·u + (0, oy)| = r  →  t² + 2·t·uy·oy + oy² − r² = 0
  const b = uy * oy;
  const t = -b + Math.sqrt(b * b - (oy * oy - r * r));
  const slash = {
    x1: round(cx - ux * t),
    y1: round(cy - uy * t),
    x2: round(cx + ux * t),
    y2: round(cy + uy * t),
    strokeWidth: round(s * 0.8),
  };
  return { ring, slash };
})();

/** The survey-ink tile the zero sits on for avatars, app icons and the favicon. */
export const TILE = { size: 100, zeroHeight: 62, ink: "#1B1A17" };

function zeroBody(ink) {
  const { ring: r, slash: l } = ZERO_PARTS;
  return (
    `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" rx="${r.rx}" fill="none" stroke="${ink}" stroke-width="${r.strokeWidth}"/>` +
    `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="${ink}" stroke-width="${l.strokeWidth}" stroke-linecap="round"/>`
  );
}

/**
 * Static SVG for the mark. `ink` is any CSS colour (templates pass a var).
 * With `tile`, the zero sits centred on a square of that colour, corners
 * rounded by `radius` (0 for app icons, which the platform rounds itself).
 */
export function markSvg({ ink = "var(--route)", tile, radius = 0, title } = {}) {
  const label = title ? `<title>${title}</title>` : "";
  const a11y = title ? ' role="img"' : ' aria-hidden="true"';
  if (!tile) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ZERO.width} ${ZERO.height}" fill="none"${a11y}>${label}${zeroBody(ink)}</svg>`;
  }
  const k = TILE.zeroHeight / ZERO.height;
  const x = round((TILE.size - ZERO.width * k) / 2);
  const y = round((TILE.size - ZERO.height * k) / 2);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TILE.size} ${TILE.size}" fill="none"${a11y}>${label}` +
    `<rect width="${TILE.size}" height="${TILE.size}" rx="${radius}" fill="${tile}"/>` +
    `<g transform="translate(${x} ${y}) scale(${round(k * 1000) / 1000})">${zeroBody(ink)}</g></svg>`
  );
}
