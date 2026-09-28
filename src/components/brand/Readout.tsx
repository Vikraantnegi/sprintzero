"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * A number in fixed cells, one per character, so a new value never moves
 * anything around it. Characters that changed drop into their cell
 * (transform + opacity); the rest stay still.
 */
export function Readout({ value, label, className }: { value: string; label?: string; className?: string }) {
  const [shown, setShown] = useState({ value, previous: value, turn: 0 });
  if (shown.value !== value) setShown({ value, previous: shown.value, turn: shown.turn + 1 });
  const before = [...shown.previous];
  return (
    <span className={cn("inline-flex select-none", className)} role="img" aria-label={label ?? value}>
      {[...shown.value].map((ch, i) => {
        const narrow = ch === "," || ch === "." || ch === " ";
        const changed = shown.turn > 0 && before[i] !== ch;
        return (
          <span key={i} aria-hidden className={cn("inline-block text-center", narrow ? "w-[0.24em]" : "w-[0.5em]")}>
            <span
              key={changed ? shown.turn : "still"}
              className="block"
              style={changed ? { animation: `readout-in var(--base) var(--ease-snap) ${i * 25}ms both` } : undefined}
            >
              {ch}
            </span>
          </span>
        );
      })}
    </span>
  );
}
