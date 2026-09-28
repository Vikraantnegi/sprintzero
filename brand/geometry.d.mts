export const ZERO: { width: number; height: number; stroke: number };
export const ZERO_PARTS: {
  ring: { x: number; y: number; width: number; height: number; rx: number; strokeWidth: number };
  slash: { x1: number; y1: number; x2: number; y2: number; strokeWidth: number };
};
export const TILE: { size: number; zeroHeight: number; ink: string };
export function markSvg(o?: { ink?: string; tile?: string; radius?: number; title?: string }): string;
