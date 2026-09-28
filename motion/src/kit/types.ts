/** What motion/capture.mjs writes to public/captures/index.json. */
export type Box = { x: number; y: number; w: number; h: number };

export type ClipMeta = {
  viewport: { width: number; height: number };
  dpr: number;
  duration: number;
  frames: { file: string; t: number }[];
  pointer: { t: number; x: number; y: number; kind: "move" | "down" | "tap" }[];
  boxes: Record<string, Box | null>;
};

export type StillMeta = { width: number; height: number; dpr: number; boxes: Record<string, Box | null> };

export type Fmt = "desktop" | "mobile";
export type Captures = Record<Fmt, Record<string, ClipMeta & StillMeta>>;

export type FilmProps = { fmt: Fmt; caps: Captures | null; music: boolean };

/** Where things sit in each format. The screen shows a capture at `screen.w / css.w` scale. */
export const LAYOUT = {
  desktop: {
    W: 1920,
    H: 1080,
    css: { w: 1440, h: 900 },
    screen: { x: 600, y: 146, w: 1230 },
    caption: { x: 96, y: 190, w: 460, size: 64 },
    stamp: 24,
    arrow: 7,
  },
  mobile: {
    W: 1080,
    H: 1920,
    css: { w: 390, h: 640 },
    screen: { x: 150, y: 520, w: 780 },
    caption: { x: 90, y: 170, w: 900, size: 88 },
    stamp: 30,
    arrow: 9,
  },
} as const;

export type Layout = (typeof LAYOUT)[Fmt];

export const scaleOf = (L: Layout) => L.screen.w / L.css.w;
export const screenH = (L: Layout) => Math.round(L.css.h * scaleOf(L));
