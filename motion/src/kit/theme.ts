import tokens from "../../../brand/tokens.json";

/**
 * The film's colours: Day print from brand/tokens.json (the same source as the
 * site), plus the fixed riso black of the tile and the band.
 */
const L = tokens.color.light;
const D = tokens.color.dark;

export const C = {
  paper: L.bg.$value,
  paper2: L["bg-2"].$value,
  ink: L.ink.$value,
  ink2: L["ink-2"].$value,
  ink3: L["ink-3"].$value,
  pink: L.pink.$value,
  green: L.green.$value,
  pinkText: L["pink-text"].$value,
  tintPink: L["tint-pink"].$value,
  tintGreen: L["tint-green"].$value,
  night: D.bg.$value,
  nightInk: D.ink.$value,
  riso: "#19171A",
} as const;

export const RADIUS = 10;
