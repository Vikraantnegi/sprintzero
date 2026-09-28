import { ZERO, ZERO_PARTS } from "../../../brand/geometry.mjs";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DISPLAY, MONO } from "./fonts";
import { C, RADIUS } from "./theme";
import { scaleOf, screenH, type Box, type ClipMeta, type Fmt, type Layout, type StillMeta } from "./types";

/* ---------- timing ---------- */

export const ease = {
  out: Easing.bezier(0.2, 0, 0, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  thud: Easing.bezier(0.34, 1.4, 0.64, 1),
};

/** 0→1 between two frames, clamped. */
export const prog = (frame: number, start: number, dur: number, easing = ease.out) =>
  interpolate(frame, [start, start + Math.max(1, dur)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/* ---------- scene shell ---------- */

/**
 * A scene's envelope: content lands in 6 frames after the cut and clears in the
 * last 5 before the next, so two scenes' text never overlap.
 */
export function Envelope({ frames, children }: { frames: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  const inP = prog(f, 0, 6);
  const outP = prog(f, frames - 5, 5, ease.inOut);
  return (
    <AbsoluteFill style={{ opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 18 - outP * 14}px)` }}>{children}</AbsoluteFill>
  );
}

/** Paper, with a halftone screen fading in from one corner. */
export function Paper({ tone = C.pink, corner = "right", opacity = 0.55, dot = 18 }: { tone?: string; corner?: "right" | "left" | "bottom"; opacity?: number; dot?: number }) {
  const dir = corner === "right" ? "to left" : corner === "left" ? "to right" : "to top";
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${tone} 32%, transparent 34%)`,
          backgroundSize: `${dot}px ${dot}px`,
          opacity,
          maskImage: `linear-gradient(${dir}, #000 0%, transparent 42%)`,
          WebkitMaskImage: `linear-gradient(${dir}, #000 0%, transparent 42%)`,
        }}
      />
    </AbsoluteFill>
  );
}

/* ---------- the screen ---------- */

/** A capture's frame: ink border, printed plate behind, content clipped to it. */
export function Screen({ L, plate = C.tintPink, children }: { L: Layout; plate?: string; children: React.ReactNode }) {
  const h = screenH(L);
  return (
    <div style={{ position: "absolute", left: L.screen.x, top: L.screen.y, width: L.screen.w, height: h }}>
      <div style={{ position: "absolute", inset: 0, transform: "translate(16px, 16px)", background: plate, borderRadius: RADIUS }} />
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: RADIUS, background: C.paper }}>{children}</div>
      <div style={{ position: "absolute", inset: 0, border: `3px solid ${C.ink}`, borderRadius: RADIUS, pointerEvents: "none" }} />
    </div>
  );
}

/** Where a capture box lands in the film, given the screen and any pan (CSS px). */
export function place(L: Layout, b: Box, panY = 0) {
  const s = scaleOf(L);
  return {
    x: L.screen.x + b.x * s,
    y: L.screen.y + (b.y - panY) * s,
    w: b.w * s,
    h: b.h * s,
    cx: L.screen.x + (b.x + b.w / 2) * s,
    cy: L.screen.y + (b.y - panY + b.h / 2) * s,
  };
}

/** A recorded clip: holds each captured frame until the next; the pointer is drawn on top. */
export function ClipView({ fmt, name, meta, L, start = 0, speed = 1 }: { fmt: Fmt; name: string; meta: ClipMeta; L: Layout; start?: number; speed?: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = start + (frame / fps) * speed;
  let current = meta.frames[0];
  for (const fr of meta.frames) {
    if (fr.t <= t) current = fr;
    else break;
  }
  const s = scaleOf(L);
  return (
    <>
      <Img src={staticFile(`captures/${fmt}/${name}/${current.file}`)} style={{ position: "absolute", left: 0, top: 0, width: L.css.w * s, height: L.css.h * s }} />
      <Pointer meta={meta} t={t} s={s} />
    </>
  );
}

/** The recorded mouse (an arrow) or thumb (a ring), from the capture's pointer log. */
function Pointer({ meta, t, s }: { meta: ClipMeta; t: number; s: number }) {
  const pts = meta.pointer;
  if (!pts.length || t < pts[0].t) return null;
  const taps = pts.filter((p) => p.kind === "tap" || p.kind === "down");
  const moves = pts.filter((p) => p.kind === "move");
  const ring = taps.filter((p) => t >= p.t && t < p.t + 0.5).at(-1);
  const ringEl = ring ? (
    <div
      style={{
        position: "absolute",
        left: ring.x * s,
        top: ring.y * s,
        width: 90 * (0.4 + ((t - ring.t) / 0.5) * 0.8),
        height: 90 * (0.4 + ((t - ring.t) / 0.5) * 0.8),
        transform: "translate(-50%, -50%)",
        borderRadius: "50%",
        border: `4px solid ${C.pink}`,
        opacity: 1 - (t - ring.t) / 0.5,
      }}
    />
  ) : null;
  if (!moves.length) return ringEl;
  // Position: linear between logged moves.
  let a = moves[0];
  let b = moves[0];
  for (let i = 0; i < moves.length; i++) {
    if (moves[i].t <= t) {
      a = moves[i];
      b = moves[Math.min(i + 1, moves.length - 1)];
    }
  }
  const k = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 0;
  const x = (a.x + (b.x - a.x) * k) * s;
  const y = (a.y + (b.y - a.y) * k) * s;
  return (
    <>
      {ringEl}
      <svg width={34} height={46} viewBox="0 0 17 23" style={{ position: "absolute", left: x - 2, top: y - 2, overflow: "visible" }}>
        <path d="M1 1 L1 19 L5.5 14.8 L8.6 21.5 L11.6 20.2 L8.6 13.6 L14.6 13.6 Z" fill={C.ink} stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </>
  );
}

/** A still, panned vertically (CSS px). */
export function StillView({ fmt, name, meta, L, panY }: { fmt: Fmt; name: string; meta: StillMeta; L: Layout; panY: number }) {
  const s = scaleOf(L);
  return <Img src={staticFile(`captures/${fmt}/${name}.jpg`)} style={{ position: "absolute", left: 0, top: -panY * s, width: meta.width * s, height: meta.height * s }} />;
}

/* ---------- annotation ---------- */

type Pt = { x: number; y: number };

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

/** A hand-drawn arrow from a caption to a target: the line draws itself, then the head lands. */
export function Arrow({ from, to, start, dur = 14, bend = 0.22, color = C.pink, width = 7 }: { from: Pt; to: Pt; start: number; dur?: number; bend?: number; color?: string; width?: number }) {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const p = prog(frame, start, dur, ease.inOut);
  if (p <= 0) return null;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const c1 = { x: from.x + dx * 0.25 + nx * len * bend, y: from.y + dy * 0.25 + ny * len * bend };
  const c2 = { x: from.x + dx * 0.8 + nx * len * bend * 0.5, y: from.y + dy * 0.8 + ny * len * bend * 0.5 };
  let length = 0;
  let prev = from;
  for (let i = 1; i <= 40; i++) {
    const pt = cubic(from, c1, c2, to, i / 40);
    length += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    prev = pt;
  }
  const ang = Math.atan2(to.y - c2.y, to.x - c2.x);
  const head = 26;
  const hp = prog(frame, start + dur * 0.8, 5, ease.thud);
  const wing = (a: number) => `${to.x - Math.cos(ang + a) * head * hp},${to.y - Math.sin(ang + a) * head * hp}`;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <path
        d={`M${from.x},${from.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${to.x},${to.y}`}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={length}
        strokeDashoffset={length * (1 - p)}
      />
      {hp > 0 ? <path d={`M${wing(0.5)} L${to.x},${to.y} L${wing(-0.5)}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </svg>
  );
}

/** A marker box drawn around a target. */
export function Highlight({ box, start, pad = 12, color = C.pink, width = 6 }: { box: { x: number; y: number; w: number; h: number }; start: number; pad?: number; color?: string; width?: number }) {
  const frame = useCurrentFrame();
  const p = prog(frame, start, 12, ease.inOut);
  if (p <= 0) return null;
  const w = box.w + pad * 2;
  const h = box.h + pad * 2;
  const per = 2 * (w + h);
  return (
    <svg style={{ position: "absolute", left: box.x - pad, top: box.y - pad, overflow: "visible" }} width={w} height={h}>
      <rect x={0} y={0} width={w} height={h} rx={10} fill="none" stroke={color} strokeWidth={width} strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
    </svg>
  );
}

/** Headline lines that rise into place one after another. */
export function Caption({ lines, start, x, y, size, color = C.ink, stretch = 100, align = "left", width }: { lines: string[]; start: number; x: number; y: number; size: number; color?: string; stretch?: number; align?: "left" | "center"; width?: number }) {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, width, textAlign: align }}>
      {lines.map((line, i) => {
        const p = prog(frame, start + i * 3, 12);
        return (
          <div key={line + i} style={{ overflow: "hidden", paddingBottom: size * 0.08 }}>
            <div
              style={{
                fontFamily: DISPLAY,
                fontWeight: 900,
                fontStretch: `${stretch}%`,
                fontSize: size,
                lineHeight: 0.95,
                letterSpacing: "-0.035em",
                color,
                transform: `translateY(${(1 - p) * 110}%)`,
                whiteSpace: "nowrap",
              }}
            >
              {line}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** A rubber stamp that lands with a thud. */
export function Stamp({ text, x, y, start, size, rot = -6, color = C.pinkText, bg = C.paper }: { text: string; x: number; y: number; start: number; size: number; rot?: number; color?: string; bg?: string }) {
  const frame = useCurrentFrame();
  const p = prog(frame, start, 9, ease.thud);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: MONO,
        fontWeight: 500,
        fontSize: size,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color,
        background: bg,
        border: `3px solid ${color}`,
        borderRadius: 6,
        padding: "0.3em 0.6em",
        whiteSpace: "nowrap",
        transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * p})`,
        transformOrigin: "left center",
        opacity: Math.min(1, p * 2.5),
      }}
    >
      {text}
    </div>
  );
}

/** The slashed zero, drawn in (ring, then slash) from brand/geometry.mjs. */
export function Zero({ height, draw = 1, color = C.pink }: { height: number; draw?: number; color?: string }) {
  const { ring: r, slash: l } = ZERO_PARTS;
  const ringLen = 2 * (r.width - 2 * r.rx) + 2 * (r.height - 2 * r.rx) + 2 * Math.PI * r.rx;
  const pr = Math.min(1, draw / 0.7);
  const ps = Math.max(0, (draw - 0.6) / 0.4);
  return (
    <svg viewBox={`0 0 ${ZERO.width} ${ZERO.height}`} height={height} width={(height * ZERO.width) / ZERO.height} style={{ overflow: "visible", display: "block" }}>
      <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={r.rx} fill="none" stroke={color} strokeWidth={r.strokeWidth} strokeDasharray={ringLen} strokeDashoffset={ringLen * (1 - pr)} />
      {ps > 0 ? (
        <line x1={l.x1} y1={l.y1} x2={l.x1 + (l.x2 - l.x1) * ps} y2={l.y1 + (l.y2 - l.y1) * ps} stroke={color} strokeWidth={l.strokeWidth} strokeLinecap="round" />
      ) : null}
    </svg>
  );
}

/** The lockup: the zero, SPRINTZERO, STUDIOS. */
export function Wordmark({ size, color = C.ink, zero = C.pink }: { size: number; color?: string; zero?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.4, color }}>
      <Zero height={size * 1.15} color={zero} />
      <span style={{ fontFamily: DISPLAY, fontWeight: 900, fontStretch: "138%", fontSize: size, letterSpacing: "-0.03em", lineHeight: 1 }}>SPRINTZERO</span>
      <span style={{ fontFamily: MONO, fontWeight: 500, fontSize: size * 0.4, letterSpacing: "0.04em", opacity: 0.7, marginTop: size * 0.15 }}>STUDIOS</span>
    </div>
  );
}
