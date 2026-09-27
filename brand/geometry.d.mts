export const VIEW: { width: number; height: number };
export const MISREG: { x: number; y: number };
export const RING: { rx: number; ry: number; stroke: number };
export type Dot = { i: number; cx: number; cy: number; r: number; kind: "start" | "day" | "dot" };
export function dotRing(o?: { dots?: number; rx?: number; ry?: number; rMin?: number; rMax?: number; startR?: number }): Dot[];
export function markSvg(o?: {
  cut?: "dots" | "ring";
  green?: string;
  pink?: string;
  blend?: string;
  title?: string;
  tile?: string;
}): string;
