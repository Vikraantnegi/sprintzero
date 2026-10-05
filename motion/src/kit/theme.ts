import { TILE } from "../../../brand/geometry.mjs";
import tokens from "../../../brand/tokens.json";

/**
 * The film's colours: the Survey edition from brand/tokens.json (the same
 * source as the site), plus the Night paper/ink and the survey-ink of the tile
 * and the route-red band.
 */
const L = tokens.color.light;
const D = tokens.color.dark;

export const C = {
  paper: L.bg.$value,
  paper2: L["bg-2"].$value,
  surface: L.surface.$value,
  tint: L.tint.$value,
  ink: L.ink.$value,
  ink2: L["ink-2"].$value,
  ink3: L["ink-3"].$value,
  /** The route: fills, markers, display type 24px and up. */
  route: L.route.$value,
  /** The route for small text. */
  routeText: L["route-text"].$value,
  /** Contour brown (lines only) and the index contour. */
  cont: L.cont.$value,
  idx: L.idx.$value,
  onRoute: L["on-route"].$value,
  grid: L.grid.$value,
  rule: L.rule.$value,
  night: D.bg.$value,
  nightInk: D.ink.$value,
  /** Survey ink as printed on the tile and on a route-red band. */
  survey: TILE.ink,
} as const;

/** Square corners everywhere. */
export const RADIUS = 0;
