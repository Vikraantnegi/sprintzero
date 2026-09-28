"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import type { WorkImage } from "@/lib/work";

/**
 * The same view at several times of day; drag to move the clock. Frames are
 * stacked and crossfade by opacity only (after Aceternity's compare slider,
 * turned into a clock). A native range input, so keys and screen readers work.
 */
export function TimeSlider({
  stops,
  caption,
}: {
  stops: { image: WorkImage; label: string }[];
  caption: string;
}) {
  const id = useId();
  const max = stops.length - 1;
  const [pos, setPos] = useState(0);
  const nearest = Math.round(pos);

  return (
    <figure className="overflow-hidden rounded-[var(--radius-print)] border-2 border-ink bg-bg">
      <figcaption className="flex items-center justify-between gap-4 border-b-2 border-ink px-4 py-2.5">
        <span className="t-stamp-s text-ink-2">{caption}</span>
        <span className="t-stamp-s w-[8.5rem] text-right text-pink-text">{stops[nearest].label}</span>
      </figcaption>
      <div className="relative aspect-[16/9] overflow-hidden bg-bg-2">
        {stops.map((s, i) => (
          <Image
            key={s.image.src}
            src={s.image.src}
            alt={i === nearest ? `${s.label}: the same view` : ""}
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover"
            style={{ opacity: Math.max(0, 1 - Math.abs(pos - i)) }}
          />
        ))}
      </div>
      <div className="px-4 pb-4 pt-3">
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
          className="time-range w-full"
        />
        <div className="mt-1 flex justify-between">
          {stops.map((s, i) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setPos(i)}
              className={cn("t-stamp-s transition-colors", i === nearest ? "text-ink" : "text-ink-3 hover:text-ink")}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </figure>
  );
}
