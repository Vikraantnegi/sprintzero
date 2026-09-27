"use client";

import { dotRing, MISREG, VIEW } from "@brand/geometry.mjs";
import { useRef, useState } from "react";
import { InkNumber } from "@/components/brand/Ink";
import { cn } from "@/lib/cn";

const DOTS = dotRing();
const HOURS = 72;
const blend = { mixBlendMode: "var(--blend)" } as unknown as React.CSSProperties;

/** Which part of the sprint an hour falls in (matches "How a sprint runs"). */
function stageAt(h: number) {
  if (h === 0) return "Clock starts";
  if (h <= 24) return "Foundations";
  if (h <= 60) return "Build";
  if (h < 72) return "Ship";
  return "Handover";
}

/**
 * The hero dial: the mark at full size, printed. On load its 72 dots print in
 * one at a time (CSS) and the pink plate settles into register while the
 * centre counts to 72. Then it's an instrument: hover (mouse), tap (touch) or
 * arrow keys scrub the clock, dots past the hour fade to a light screen, and
 * the centre names the stage. Fixed boxes throughout, so nothing shifts.
 */
export function HeroDial() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [hour, setHour] = useState<number | null>(null);
  // Once scrubbed, the print-in never replays (it would flash every dot faint on pointer leave).
  const [touched, setTouched] = useState(false);
  if (hour !== null && !touched) setTouched(true);

  const hourFromPoint = (clientX: number, clientY: number) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r) return null;
    const dx = (clientX - (r.left + r.width / 2)) / (r.width * 0.36);
    const dy = (clientY - (r.top + r.height / 2)) / (r.height * 0.375);
    const a = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2);
    return Math.min(HOURS, Math.round((a / (Math.PI * 2)) * HOURS));
  };

  const scrubbing = hour !== null;
  const lit = (i: number) => !scrubbing || i === 0 || i <= (hour === HOURS ? 71 : hour!);
  const { width: W, height: H } = VIEW;
  const pct = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });
  const d24 = DOTS[24];
  const d48 = DOTS[48];

  const dots = (dx: number, dy: number) =>
    DOTS.map((d) => {
      const head = scrubbing && d.i === hour! % HOURS && d.i !== 0;
      return (
        <circle
          key={d.i}
          cx={d.cx + dx}
          cy={d.cy + dy}
          r={head ? d.r * 1.8 : d.r}
          className="dial-tick transition-opacity duration-[var(--fast)]"
          style={{ "--i": d.i, ...(scrubbing ? { opacity: lit(d.i) ? 1 : 0.14 } : {}) } as React.CSSProperties}
        />
      );
    });

  return (
    <div
      ref={boxRef}
      role="slider"
      tabIndex={0}
      aria-label="The 72-hour clock"
      aria-valuemin={0}
      aria-valuemax={HOURS}
      aria-valuenow={hour ?? HOURS}
      aria-valuetext={hour === null ? "72 hours on the clock" : `T+${hour} hours: ${stageAt(hour)}`}
      data-touched={touched ? "" : undefined}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") setHour(hourFromPoint(e.clientX, e.clientY));
      }}
      onPointerDown={(e) => setHour(hourFromPoint(e.clientX, e.clientY))}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setHour(null);
      }}
      onBlur={() => setHour(null)}
      onKeyDown={(e) => {
        const cur = hour ?? 0;
        const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 6, PageDown: -6 }[e.key];
        if (step !== undefined) setHour(Math.max(0, Math.min(HOURS, cur + step)));
        else if (e.key === "Home") setHour(0);
        else if (e.key === "End") setHour(HOURS);
        else if (e.key === "Escape") setHour(null);
        else return;
        e.preventDefault();
      }}
      className="dial group relative mx-auto aspect-[100/128] h-[320px] cursor-crosshair touch-manipulation outline-offset-8 lg:h-[min(520px,62svh)]"
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <g fill="var(--green)">{dots(0, 0)}</g>
        <g fill="var(--pink)" style={blend} className="dial-plate">
          {dots(MISREG.x, MISREG.y)}
        </g>
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
        <p className="t-numeral relative h-[1em] w-[1.9em]" aria-hidden>
          {/* Default: the CSS counter that counts up on load, in two plates. Scrubbing: the hour. */}
          <span className={cn("absolute left-[0.5em] top-0 w-[0.9em] text-left", scrubbing && "opacity-0")}>
            <span className="dial-count plate-green absolute inset-0" />
            <span className="dial-count plate-pink absolute inset-0 translate-x-[0.04em] translate-y-[0.03em]" />
          </span>
          {scrubbing ? (
            <span className="absolute inset-0 flex justify-center">
              <InkNumber value={String(hour).padStart(2, "0")} />
            </span>
          ) : null}
        </p>
        <p className="t-stamp-s h-[1.3em] w-[12rem] text-ink-3">
          {scrubbing ? (
            <span className="text-pink-text">
              T+{String(hour).padStart(2, "0")} · {stageAt(hour!)}
            </span>
          ) : (
            <>
              <span className="sr-only">72 </span>hours on the clock
            </>
          )}
        </p>
      </div>

      <p className="t-stamp-s pointer-events-none absolute -translate-x-1/2 -translate-y-[190%] whitespace-nowrap text-pink-text" style={pct(50, DOTS[0].cy)}>
        T+00 · start
      </p>
      <p className="t-stamp-s pointer-events-none absolute translate-x-4 -translate-y-1/2 whitespace-nowrap text-ink-2" style={pct(d24.cx, d24.cy)}>
        T+24
      </p>
      <p
        className="t-stamp-s pointer-events-none absolute -translate-x-[calc(100%+16px)] -translate-y-1/2 whitespace-nowrap text-ink-2"
        style={pct(d48.cx, d48.cy)}
      >
        T+48
      </p>
      <p className="t-stamp-s pointer-events-none absolute bottom-[-2.2rem] left-1/2 -translate-x-1/2 whitespace-nowrap text-ink-3 opacity-0 transition-opacity duration-[var(--base)] group-hover:opacity-100 group-focus-visible:opacity-100">
        Scrub the clock
      </p>
    </div>
  );
}
