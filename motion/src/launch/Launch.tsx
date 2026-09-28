import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DISPLAY, MONO } from "../kit/fonts";
import { Arrow, Caption, ClipView, Envelope, Highlight, Paper, place, prog, ease, Screen, Stamp, StillView, Wordmark, Zero } from "../kit/primitives";
import { C } from "../kit/theme";
import { SCENES } from "../kit/timing";
import { LAYOUT, scaleOf, screenH, type Box, type Captures, type FilmProps, type Fmt } from "../kit/types";

/**
 * The launch film: the revamped site, shown through real captures of it,
 * with captions, arrows and stamps on top. 90 beats at 120 BPM (45 s);
 * the same scenes lay out for 16:9 and 9:16 (see LAYOUT).
 */
export function Launch({ fmt, caps, music }: FilmProps) {
  if (!caps) {
    return (
      <AbsoluteFill style={{ background: C.paper, alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 32 }}>
        No captures yet: run npm run motion:capture
      </AbsoluteFill>
    );
  }
  const SCENE: Record<string, (p: SceneProps) => React.ReactElement> = { hook: Hook, hero: Hero, gap: Gap, sprint: Sprint, work: Work, scope: Scope, book: Book, theme: Theme, brand: Brand, end: End };
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      {SCENES.map((s) => {
        const Scene = SCENE[s.id];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.frames} name={s.id}>
            <Envelope frames={s.id === "end" ? s.frames + 10 : s.frames}>
              <Scene fmt={fmt} caps={caps} frames={s.frames} />
            </Envelope>
          </Sequence>
        );
      })}
      {music ? <Audio src={staticFile("audio/bed.mp3")} /> : null}
    </AbsoluteFill>
  );
}

type SceneProps = { fmt: Fmt; caps: Captures; frames: number };

/* ---------- shared layout helpers ---------- */

function useKit(fmt: Fmt, lines: number) {
  const L = LAYOUT[fmt];
  const cap = L.caption;
  const bottom = cap.y + lines * cap.size * 1.03;
  // Arrows leave from just under the caption; stamps sit under it (desktop) or on the screen's top edge (phone).
  const origin = fmt === "desktop" ? { x: cap.x + 300, y: bottom + 34 } : { x: cap.x + 620, y: bottom + 12 };
  const stampAt = fmt === "desktop" ? { x: cap.x + 4, y: bottom + 110 } : { x: L.screen.x + 30, y: L.screen.y - 34 };
  return { L, cap, origin, stampAt, s: scaleOf(L), h: screenH(L) };
}

const box = (b: Box | null | undefined): Box => b ?? { x: 0, y: 0, w: 1, h: 1 };

function Title({ fmt, lines, start = 4 }: { fmt: Fmt; lines: string[]; start?: number }) {
  const { cap } = useKit(fmt, lines.length);
  return <Caption lines={lines} start={start} x={cap.x} y={cap.y} size={cap.size} width={cap.w} />;
}

/* ---------- scenes ---------- */

function Hook({ fmt }: SceneProps) {
  const f = useCurrentFrame();
  const draw = prog(f, 0, 22, ease.inOut);
  const url = prog(f, 36, 10);
  if (fmt === "desktop") {
    return (
      <AbsoluteFill>
        <Paper corner="right" opacity={0.6} />
        <div style={{ position: "absolute", left: 170, top: 250 }}>
          <Zero height={540} draw={draw} />
        </div>
        <Stamp text="Now live" x={640} y={262} start={14} size={28} rot={-4} />
        <Caption lines={["New site.", "Same 72 hours."]} start={20} x={640} y={340} size={122} stretch={112} />
        <div style={{ position: "absolute", left: 646, top: 650, opacity: url, fontFamily: MONO, fontWeight: 500, fontSize: 30, letterSpacing: "0.04em", color: C.ink2 }}>
          sprint0.trymurmur.studio
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Paper corner="bottom" opacity={0.55} />
      <div style={{ position: "absolute", left: 96, top: 250 }}>
        <Zero height={500} draw={draw} />
      </div>
      <Stamp text="Now live" x={96} y={830} start={14} size={34} rot={-4} />
      <Caption lines={["New site.", "Same", "72 hours."]} start={20} x={96} y={920} size={150} stretch={108} />
      <div style={{ position: "absolute", left: 100, top: 1420, opacity: url, fontFamily: MONO, fontWeight: 500, fontSize: 36, letterSpacing: "0.04em", color: C.ink2 }}>
        sprint0.trymurmur.studio
      </div>
    </AbsoluteFill>
  );
}

function Hero({ fmt, caps }: SceneProps) {
  const f = useCurrentFrame();
  const { L, origin, stampAt } = useKit(fmt, 3);
  if (fmt === "desktop") {
    const meta = caps.desktop.hero;
    const pile = place(L, box(meta.boxes.pile));
    return (
      <AbsoluteFill>
        <Paper corner="left" tone={C.green} opacity={0.32} />
        <Screen L={L}>
          <ClipView fmt="desktop" name="hero" meta={meta} L={L} start={0.6} />
        </Screen>
        <Title fmt={fmt} lines={["Real builds,", "right in", "the hero."]} />
        <Arrow from={{ x: L.caption.x + 420, y: L.caption.y + 34 }} to={{ x: pile.x + 70, y: pile.y + 24 }} start={40} bend={-0.16} width={L.arrow} />
        <Stamp text="Hover: the pile fans out" x={stampAt.x} y={stampAt.y} start={66} size={L.stamp} />
      </AbsoluteFill>
    );
  }
  const meta = caps.mobile.top;
  const pileBox = box(meta.boxes.pile);
  const target = pileBox.y + pileBox.h / 2 - L.css.h / 2 + 40;
  const pan = target * prog(f, 14, 40, ease.inOut);
  const pile = place(L, pileBox, pan);
  return (
    <AbsoluteFill>
      <Paper corner="bottom" tone={C.green} opacity={0.3} />
      <Screen L={L}>
        <StillView fmt="mobile" name="top" meta={meta} L={L} panY={pan} />
      </Screen>
      <Title fmt={fmt} lines={["Real builds,", "right up", "top."]} />
      <Arrow from={origin} to={{ x: pile.cx + 120, y: pile.y + 40 }} start={64} bend={0.2} width={L.arrow} />
      <Stamp text="Real captures" x={stampAt.x} y={stampAt.y} start={84} size={L.stamp} />
    </AbsoluteFill>
  );
}

function Gap({ fmt, caps }: SceneProps) {
  const f = useCurrentFrame();
  const { L, origin, stampAt } = useKit(fmt, 3);
  const meta = caps[fmt].gap;
  const us = box(meta.boxes.us);
  const maxPan = Math.max(0, meta.height - L.css.h);
  const want = fmt === "desktop" ? Math.min(maxPan, us.y - 250) : Math.min(maxPan, us.y - 120);
  const pan = Math.max(0, want) * prog(f, 8, 36, ease.inOut);
  // Desktop: the SprintZero column, header to the last row; phone: its first answer.
  const colBox = fmt === "desktop" ? { ...us, h: Math.min(meta.height - us.y - 40, 360) } : us;
  const col = place(L, colBox, pan);
  return (
    <AbsoluteFill>
      <Paper corner="right" opacity={0.4} />
      <Screen L={L}>
        <StillView fmt={fmt} name="gap" meta={meta} L={L} panY={pan} />
      </Screen>
      <Title fmt={fmt} lines={["One person.", "One fixed", "price."]} />
      <Highlight box={col} start={48} />
      <Arrow from={origin} to={{ x: col.x - 16, y: col.y + Math.min(col.h / 2, 90) }} start={50} bend={0.16} width={L.arrow} />
      <Stamp text="Not an agency" x={stampAt.x} y={stampAt.y} start={74} size={L.stamp} />
    </AbsoluteFill>
  );
}

function Sprint({ fmt, caps, frames }: SceneProps) {
  const f = useCurrentFrame();
  const { L } = useKit(fmt, 3);
  const meta = caps[fmt].sprint;
  const rows = ["call", "start", "handover"].map((k) => box(meta.boxes[k]));
  const p0 = Math.max(0, rows[0].y - (fmt === "desktop" ? 120 : 80));
  const p1 = Math.min(Math.max(0, meta.height - L.css.h), rows[2].y + rows[2].h / 2 - L.css.h / 2);
  const pan = p0 + (p1 - p0) * prog(f, 6, frames - 24, ease.inOut);
  const { width: W, height: H } = useVideoConfig();
  const top = L.screen.y;
  const bottom = L.screen.y + screenH(L);
  const marks = [
    { at: 12, label: "30-minute call" },
    { at: Math.round(frames * 0.42), label: "The clock starts" },
    { at: frames - 34, label: "Handover at T+72" },
  ];
  return (
    <AbsoluteFill>
      <Paper corner="left" tone={C.green} opacity={0.32} />
      <Screen L={L} plate={C.tintGreen}>
        <StillView fmt={fmt} name="sprint" meta={meta} L={L} panY={pan} />
      </Screen>
      <Title fmt={fmt} lines={["72 hours,", "hour by", "hour."]} />
      {/* Notes ride with their row, clipped to the screen, and fade as the row scrolls out. */}
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(${top}px ${W - L.screen.x - L.screen.w}px ${H - bottom}px ${L.screen.x}px round 10px)` }}>
        {rows.map((r, i) => {
          const b = place(L, r, pan);
          const visible = Math.min(1, Math.max(0, Math.min(b.cy - top, bottom - b.cy) / 90));
          if (visible <= 0) return null;
          return (
            <div key={i} style={{ opacity: visible }}>
              <Highlight box={{ x: b.x, y: b.y, w: b.w, h: b.h }} start={marks[i].at} pad={6} width={5} />
              <Stamp text={marks[i].label} x={b.x + b.w - (fmt === "desktop" ? 300 : 360)} y={b.y + 8} start={marks[i].at + 6} size={L.stamp} rot={-3} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function Work({ fmt, caps }: SceneProps) {
  const { L, origin, stampAt } = useKit(fmt, 3);
  const meta = caps[fmt].work;
  const card = meta.boxes.card ? place(L, meta.boxes.card) : null;
  return (
    <AbsoluteFill>
      <Paper corner="right" opacity={0.4} />
      <Screen L={L}>
        <ClipView fmt={fmt} name="work" meta={meta} L={L} start={fmt === "desktop" ? 0.3 : 0} />
      </Screen>
      <Title fmt={fmt} lines={["Five builds.", "Real", "captures."]} />
      {fmt === "desktop" && card ? <Arrow from={origin} to={{ x: card.x - 10, y: card.y + 150 }} start={34} bend={0.2} width={L.arrow} /> : null}
      <Stamp text={fmt === "desktop" ? "Full colour on hover" : "Zine pages, not cards"} x={stampAt.x} y={stampAt.y} start={58} size={L.stamp} />
    </AbsoluteFill>
  );
}

function Scope({ fmt, caps }: SceneProps) {
  const { L, origin, stampAt } = useKit(fmt, 3);
  const meta = caps[fmt].scope;
  if (fmt === "desktop") {
    const price = place(L, box(meta.boxes.price));
    const clock = place(L, box(meta.boxes.clock));
    return (
      <AbsoluteFill>
        <Paper corner="left" tone={C.green} opacity={0.32} />
        <Screen L={L}>
          <ClipView fmt="desktop" name="scope" meta={meta} L={L} start={0.3} speed={1.25} />
        </Screen>
        <Title fmt={fmt} lines={["Price your", "build in a", "few taps."]} />
        <Arrow from={origin} to={{ x: clock.x - 8, y: clock.cy }} start={36} bend={-0.12} width={L.arrow} />
        <Highlight box={{ x: clock.x, y: clock.y, w: price.x + price.w - clock.x, h: price.h }} start={120} pad={10} />
        <Stamp text="USD and INR" x={price.x + 30} y={price.y + price.h + 24} start={150} size={L.stamp} rot={4} />
        <Stamp text="Hours and price reprint" x={stampAt.x} y={stampAt.y} start={70} size={L.stamp} />
      </AbsoluteFill>
    );
  }
  const readout = place(L, box(meta.boxes.readout));
  return (
    <AbsoluteFill>
      <Paper corner="bottom" tone={C.green} opacity={0.3} />
      <Screen L={L}>
        <ClipView fmt="mobile" name="scope" meta={meta} L={L} start={0.2} />
      </Screen>
      <Title fmt={fmt} lines={["Price your", "build in a", "few taps."]} />
      <Highlight box={readout} start={40} pad={4} />
      <Stamp text="Reprints as you tap" x={stampAt.x + 300} y={stampAt.y} start={70} size={L.stamp} rot={3} />
    </AbsoluteFill>
  );
}

function Book({ fmt, caps }: SceneProps) {
  const { L, origin, stampAt } = useKit(fmt, 3);
  const meta = caps[fmt].book;
  const strip = place(L, box(meta.boxes.strip));
  const cal = place(L, box(meta.boxes.cal));
  return (
    <AbsoluteFill>
      <Paper corner="right" opacity={0.4} />
      <Screen L={L}>
        <ClipView fmt={fmt} name="book" meta={meta} L={L} />
      </Screen>
      <Title fmt={fmt} lines={["Your scope", "rides into", "the booking."]} />
      <Highlight box={{ ...strip, w: Math.max(strip.w, fmt === "desktop" ? 520 : 560) }} start={34} pad={10} />
      <Arrow from={origin} to={{ x: strip.x - 14, y: strip.cy }} start={30} bend={fmt === "desktop" ? -0.14 : 0.2} width={L.arrow} />
      <Stamp
        text="30 minutes · Google Meet"
        x={fmt === "desktop" ? cal.x + cal.w - 480 : stampAt.x + 280}
        y={fmt === "desktop" ? cal.y + cal.h - 150 : L.screen.y + screenH(L) - 180}
        start={66}
        size={L.stamp}
        rot={-4}
      />
    </AbsoluteFill>
  );
}

function Theme({ fmt, caps }: SceneProps) {
  const f = useCurrentFrame();
  const { L, cap } = useKit(fmt, 2);
  const light = caps[fmt]["hero-light"];
  const dark = caps[fmt]["hero-dark"];
  const p = prog(f, 22, 30, ease.inOut);
  const edge = L.screen.w * (1 - p);
  return (
    <AbsoluteFill>
      <Paper corner="right" opacity={0.4} />
      <Screen L={L}>
        <StillView fmt={fmt} name="hero-light" meta={light} L={L} panY={0} />
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${(1 - p) * 100}%)` }}>
          <StillView fmt={fmt} name="hero-dark" meta={dark} L={L} panY={0} />
        </div>
        {p > 0 && p < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: edge - 5, width: 10, background: C.pink }} /> : null}
      </Screen>
      <Caption lines={["Day print."]} start={4} x={cap.x} y={cap.y} size={cap.size} width={cap.w} />
      <Caption lines={["Night print."]} start={40} x={cap.x} y={cap.y + cap.size * 1.03} size={cap.size} width={cap.w} color={C.pinkText} />
    </AbsoluteFill>
  );
}

function Brand({ fmt }: SceneProps) {
  const f = useCurrentFrame();
  const { L, stampAt } = useKit(fmt, 3);
  const og = prog(f, 6, 14);
  const tile = prog(f, 20, 10, ease.thud);
  const d = fmt === "desktop";
  const ogBox = d ? { x: 640, y: 170, w: 960 } : { x: 90, y: 560, w: 900 };
  const tileBox = d ? { x: 1440, y: 560, w: 360 } : { x: 560, y: 1120, w: 430 };
  return (
    <AbsoluteFill>
      <Paper corner={d ? "left" : "bottom"} opacity={0.45} />
      <Title fmt={fmt} lines={["A new mark:", "the slashed", "zero."]} />
      <div style={{ position: "absolute", left: ogBox.x, top: ogBox.y + (1 - og) * 60, width: ogBox.w, opacity: og, transform: "rotate(-2deg)" }}>
        <div style={{ position: "absolute", inset: 0, transform: "translate(14px, 14px)", background: C.tintGreen, borderRadius: 8 }} />
        <Img src={staticFile("brand/og.png")} style={{ position: "relative", width: "100%", display: "block", border: `3px solid ${C.ink}`, borderRadius: 8 }} />
      </div>
      <div style={{ position: "absolute", left: tileBox.x, top: tileBox.y, width: tileBox.w, opacity: Math.min(1, tile * 2), transform: `rotate(4deg) scale(${1.3 - 0.3 * tile})` }}>
        <Img src={staticFile("brand/avatar.png")} style={{ width: "100%", display: "block", borderRadius: 22, border: `3px solid ${C.ink}` }} />
      </div>
      <Stamp text="Avatar, icons, share cards" x={d ? stampAt.x : 90} y={d ? stampAt.y : 1180} start={44} size={L.stamp} />
    </AbsoluteFill>
  );
}

function End({ fmt }: SceneProps) {
  const f = useCurrentFrame();
  const d = fmt === "desktop";
  const cta = prog(f, 18, 10, ease.thud);
  const url = prog(f, 26, 10);
  const lines = d ? ["Clock starts Friday.", "Live by Monday."] : ["Clock", "starts", "Friday.", "Live by", "Monday."];
  return (
    <AbsoluteFill style={{ background: C.pink, color: C.riso }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${C.green} 34%, transparent 36%)`,
          backgroundSize: d ? "22px 22px" : "24px 24px",
          mixBlendMode: "multiply",
          maskImage: d ? "linear-gradient(to left, #000 15%, transparent 60%)" : "linear-gradient(to top, #000 10%, transparent 55%)",
          WebkitMaskImage: d ? "linear-gradient(to left, #000 15%, transparent 60%)" : "linear-gradient(to top, #000 10%, transparent 55%)",
        }}
      />
      <div style={{ position: "absolute", left: d ? 110 : 90, top: d ? 96 : 200 }}>
        <Wordmark size={d ? 46 : 52} color={C.riso} zero={C.riso} />
      </div>
      <Caption lines={lines} start={2} x={d ? 110 : 90} y={d ? 330 : 440} size={d ? 132 : 150} stretch={d ? 118 : 110} color={C.riso} />
      <div
        style={{
          position: "absolute",
          left: d ? 110 : 90,
          top: d ? 720 : 1330,
          transform: `scale(${1.25 - 0.25 * cta})`,
          transformOrigin: "left center",
          opacity: Math.min(1, cta * 2),
        }}
      >
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, transform: "translate(10px, 10px)", background: C.green, borderRadius: 10 }} />
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: 36,
              background: C.riso,
              color: "#fff",
              borderRadius: 10,
              padding: d ? "30px 40px" : "34px 44px",
              fontFamily: DISPLAY,
              fontWeight: 800,
              fontStretch: "110%",
              fontSize: d ? 46 : 52,
              letterSpacing: "-0.01em",
            }}
          >
            Book a 30-minute call
            <svg viewBox="0 0 16 16" width={d ? 44 : 50} height={d ? 44 : 50}>
              <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth={2} />
            </svg>
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: d ? 114 : 94,
          top: d ? 880 : 1530,
          opacity: url,
          fontFamily: MONO,
          fontWeight: 500,
          fontSize: d ? 34 : 40,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          // Printed on a patch of the band, so the halftone never runs through it.
          background: C.pink,
          padding: "6px 10px",
          marginLeft: -10,
        }}
      >
        sprint0.trymurmur.studio
      </div>
    </AbsoluteFill>
  );
}
