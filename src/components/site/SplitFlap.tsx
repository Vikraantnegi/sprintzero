"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * A split-flap readout (after Aceternity's flipping board, redrawn as a
 * station board). Each character sits in a fixed cell; when a value changes,
 * only the cells whose character changed flip, left to right. rotateX and
 * opacity only, so nothing around it ever moves.
 */
export function SplitFlap({
  value,
  label,
  className,
  cellClassName,
}: {
  value: string;
  /** Accessible text, if the visible value needs more context. */
  label?: string;
  className?: string;
  cellClassName?: string;
}) {
  const [shown, setShown] = useState({ value, prev: value, turn: 0 });
  if (shown.value !== value) setShown({ value, prev: shown.value, turn: shown.turn + 1 });

  const chars = [...shown.value];
  const prev = [...shown.prev];
  let order = 0;

  return (
    <span className={cn("inline-flex select-none", className)} role="img" aria-label={label ?? value}>
      {chars.map((ch, i) => {
        const changed = shown.turn > 0 && prev[i] !== ch;
        const delay = changed ? order++ * 55 : 0;
        const narrow = ch === "," || ch === "." || ch === " ";
        return (
          <span
            key={i}
            aria-hidden
            className={cn(
              "flap relative inline-block overflow-hidden text-center [perspective:400px]",
              // Sized for the condensed numeral cut (width 68): digits, $ and dashes share one cell width.
              narrow ? "w-[0.26em]" : "w-[0.5em]",
              cellClassName,
            )}
          >
            {changed ? (
              <>
                <span key={`out-${shown.turn}`} className="flap-out absolute inset-0" style={{ animationDelay: `${delay}ms` }}>
                  {prev[i] ?? ""}
                </span>
                <span key={`in-${shown.turn}`} className="flap-in block" style={{ animationDelay: `${delay}ms` }}>
                  {ch}
                </span>
              </>
            ) : (
              <span className="block">{ch}</span>
            )}
          </span>
        );
      })}
    </span>
  );
}
