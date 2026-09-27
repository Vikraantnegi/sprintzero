"use client";

import { markGeometry } from "@brand/geometry.mjs";
import { useRef, useState } from "react";
import { SplitFlap } from "@/components/site/SplitFlap";
import { cn } from "@/lib/cn";

const G = markGeometry({ ticks: 72 });
const HOURS = 72;

/** Which part of the sprint an hour falls in (matches "How a sprint runs"). */
function stageAt(h: number) {
  if (h === 0) return "Clock starts";
  if (h <= 24) return "Foundations";
  if (h <= 60) return "Build";
  if (h < 72) return "Ship";
  return "Handover";
}

/**
 * The hero dial: the mark at full size. On load its 72 ticks fill one at a
 * time (CSS) while the centre counts 00 → 72. Then it's an instrument: hover
 * (mouse), tap (touch) or arrow keys scrub the clock, the ticks fill to that
 * hour, and the centre names the stage. Labels and readouts sit in fixed
 * boxes, so nothing here can shift the layout.
 */
export function HeroDial() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [hour, setHour] = useState<number | null>(null);

  const hourFromPoint = (clientX: number, clientY: number) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r) return null;
    // Normalise to the ellipse so the angle matches the ticks.
    const dx = (clientX - (r.left + r.width / 2)) / (r.width * 0.34);
    const dy = (clientY - (r.top + r.height / 2)) / (r.height * 0.36);
    const a = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2);
    return Math.min(HOURS, Math.round((a / (Math.PI * 2)) * HOURS));
  };

  const scrubbing = hour !== null;
  const pct = (x: number, y: number) => ({ left: `${(x / G.width) * 100}%`, top: `${(y / G.height) * 100}%` });
  const d24 = G.ticks[24];
  const d48 = G.ticks[48];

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
      data-scrub={scrubbing ? "" : undefined}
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
      className="dial group relative mx-auto aspect-[100/128] h-[248px] cursor-crosshair touch-manipulation text-ink outline-offset-8 sm:h-[320px] lg:h-[min(520px,62svh)]"
    >
      <svg viewBox={`0 0 ${G.width} ${G.height}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
        {G.ticks.map((t) => {
          const isStart = t.kind === "start";
          const isHead = scrubbing && t.i === hour % HOURS && !isStart;
          return (
            <line
              key={t.i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              className="dial-tick transition-opacity duration-[var(--fast)]"
              stroke={isStart || isHead ? "var(--signal)" : "currentColor"}
              strokeWidth={isStart || isHead ? G.stroke * 1.5 : G.stroke}
              style={
                {
                  "--i": t.i,
                  // While scrubbing, ticks past the hour dim (the load animation is switched off by [data-scrub]).
                  ...(scrubbing ? { opacity: isStart || t.i <= (hour === HOURS ? 71 : hour!) ? 1 : 0.16 } : {}),
                } as React.CSSProperties
              }
            />
          );
        })}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
        <p className="t-numeral relative h-[1em] w-[1.9em] text-ink" aria-hidden>
          {/* Default: the CSS counter that counts up on load. Scrubbing: a split-flap hour. */}
          {/* Left-anchored in a fixed box (centred by offset, not by text-align) so a font swap can't slide it. */}
          <span className={cn("dial-count absolute left-[0.5em] top-0 w-[0.9em] text-left", scrubbing && "opacity-0")} />
          {scrubbing ? (
            <span className="absolute inset-0 flex justify-center">
              <SplitFlap value={String(hour).padStart(2, "0")} />
            </span>
          ) : null}
        </p>
        <p className="t-stamp-s h-[1.3em] w-[12rem] text-ink-3">
          {scrubbing ? (
            <span className="text-signal-text">
              T+{String(hour).padStart(2, "0")} · {stageAt(hour!)}
            </span>
          ) : (
            <>
              <span className="sr-only">72 </span>hours on the clock
            </>
          )}
        </p>
      </div>

      <p className="t-stamp-s pointer-events-none absolute -translate-x-1/2 -translate-y-[170%] whitespace-nowrap text-signal-text" style={pct(50, 0)}>
        T+00 · start
      </p>
      <p className="t-stamp-s pointer-events-none absolute translate-x-3 -translate-y-1/2 whitespace-nowrap text-ink-2" style={pct(d24.x2, d24.y2)}>
        T+24
      </p>
      <p
        className="t-stamp-s pointer-events-none absolute -translate-x-[calc(100%+12px)] -translate-y-1/2 whitespace-nowrap text-ink-2"
        style={pct(d48.x2, d48.y2)}
      >
        T+48
      </p>
      <p className="t-stamp-s pointer-events-none absolute bottom-[-2.2rem] left-1/2 -translate-x-1/2 whitespace-nowrap text-ink-3 opacity-0 transition-opacity duration-[var(--base)] group-hover:opacity-100 group-focus-visible:opacity-100">
        Scrub the clock
      </p>
    </div>
  );
}
