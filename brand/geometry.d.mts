export type Tick = { i: number; x1: number; y1: number; x2: number; y2: number; kind: "start" | "day" | "tick" };
export function markGeometry(o?: {
  ticks?: number;
  width?: number;
  height?: number;
  rx?: number;
  ry?: number;
  len?: number;
  dayLen?: number;
  dayEvery?: number;
}): { width: number; height: number; stroke: number; ticks: Tick[] };
export function ringGeometry(o?: {
  width?: number;
  height?: number;
  rx?: number;
  ry?: number;
  stroke?: number;
}): { width: number; height: number; stroke: number; ring: string; tick: string; tickWidth: number };
export function ticksPath(list: Pick<Tick, "x1" | "y1" | "x2" | "y2">[]): string;
export function markSvg(o?: {
  cut?: "ticks" | "ring";
  ticks?: number;
  ink?: string;
  signal?: string;
  title?: string;
  tile?: string;
}): string;
export function rulerGeometry(o?: { hours?: number; width?: number; height?: number }): {
  width: number;
  height: number;
  step: number;
  ticks: { h: number; kind: "day" | "six" | "hour"; x: number; y1: number; y2: number }[];
};
