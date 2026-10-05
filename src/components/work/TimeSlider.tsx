"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import type { WorkImage } from "@/lib/work";

/** Minor divisions between two stops on the scale. */
const MINOR = 4;
/** Half the range thumb's width: the thumb's centre travels from this far in at each end. */
const THUMB = 7;

/** Where a position (0 to 1 along the scale) sits, matching the thumb's travel. */
const at = (t: number) => `calc(${THUMB}px + (100% - ${THUMB * 2}px) * ${t})`;

/**
 * The same view at several times of day; drag to move the clock. Frames are
 * stacked and crossfade by opacity only (after Aceternity's compare slider,
 * turned into a clock). A native range input, so keys and screen readers
 * work, set on a survey scale: a tick at every stop, finer ones between.
 */
export function TimeSlider({
  build,
  stops,
  caption,
}: {
  build: string;
  stops: { image: WorkImage; label: string }[];
  caption: string;
}) {
  const id = useId();
  const max = stops.length - 1;
  const [pos, setPos] = useState(0);
  const nearest = Math.round(pos);
  // The first time someone moves the clock to each stop, on this page view.
  const seen = useRef(new Set([0]));
  useEffect(() => {
    if (seen.current.has(nearest)) return;
    seen.current.add(nearest);
    track.timeSliderUsed(build, stops[nearest].label);
  }, [nearest, build, stops]);
  const steps = max * MINOR;
  const frac = (n: number, of: number) => (of ? n / of : 0);

  return (
    <figure className="overflow-hidden border-2 border-ink bg-surface">
      <figcaption className="flex items-center justify-between gap-4 border-b-2 border-ink px-4 py-2.5">
        <span className="t-stamp-s text-ink-2">{caption}</span>
        <span className="t-stamp-s w-[8.5rem] shrink-0 text-right text-route-text">{stops[nearest].label}</span>
      </figcaption>
      <div className="relative aspect-[16/9] overflow-hidden bg-bg-2">
        {stops.map((s, i) => (
          <Image
            key={s.image.src}
            src={s.image.src}
            alt={i === nearest ? `${s.label}: the same view` : ""}
            fill
            sizes="(min-width: 1360px) 1280px, 100vw"
            className="object-cover"
            style={{ opacity: Math.max(0, 1 - Math.abs(pos - i)) }}
          />
        ))}
      </div>
      <div className="border-t-2 border-ink px-4 pb-3 pt-4">
        <label htmlFor={id} className="sr-only">
          Time of day
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={max}
          step={0.01}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          onKeyUp={() => setPos(Math.round(pos))}
          onPointerUp={() => setPos(Math.round(pos))}
          aria-valuetext={stops[nearest].label}
          className="time-range block w-full"
        />
        <div className="relative h-[3.25rem]">
          {Array.from({ length: steps + 1 }, (_, k) => {
            const major = k % MINOR === 0;
            return (
              <span
                key={k}
                aria-hidden
                className={cn("absolute top-0 -translate-x-1/2", major ? "h-3 w-0.5 bg-ink" : "h-1.5 w-px bg-ink-3")}
                style={{ left: at(frac(k, steps)) }}
              />
            );
          })}
          {stops.map((s, i) => {
            const t = frac(i, max);
            // The first label sits at the left edge, the last at the right, the rest centred on their tick;
            // a long label wraps rather than running into its neighbour.
            const place: React.CSSProperties =
              t === 0 ? { left: 0, textAlign: "left" } : t === 1 ? { right: 0, textAlign: "right" } : { left: at(t), transform: "translateX(-50%)", textAlign: "center" };
            return (
              <button
                key={s.label}
                type="button"
                onClick={() => setPos(i)}
                aria-pressed={i === nearest}
                className={cn(
                  "t-stamp-s absolute top-3 block min-h-10 max-w-[34%] pt-[0.7rem] transition-colors duration-[var(--fast)]",
                  i === nearest ? "text-ink" : "text-ink-3 hover:text-ink",
                )}
                style={place}
              >
                <span className={cn("mr-2 inline-block size-2", i === nearest ? "bg-route" : "border border-ink-3")} aria-hidden />
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
    </figure>
  );
}
