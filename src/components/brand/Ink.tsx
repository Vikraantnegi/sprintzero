"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Text printed in two inks: the green plate carries the real text; a pink
 * plate prints over it slightly out of register and blends like ink
 * (multiply on paper, screen at night), so the overlap overprints.
 * The pink copy is aria-hidden. `settle` animates the plate into place once.
 */
export function Overprint({
  children,
  className,
  settle = false,
  offset = "0.045em 0.035em",
}: {
  children: React.ReactNode;
  className?: string;
  settle?: boolean;
  offset?: string;
}) {
  const [mx, my] = offset.split(" ");
  return (
    <span className={cn("relative inline-block isolate", className)} style={{ "--mx": mx, "--my": my } as React.CSSProperties}>
      <span className="plate-green">{children}</span>
      <span
        aria-hidden
        className={cn("plate-pink pointer-events-none absolute inset-0 select-none", settle && "animate-[register-in_var(--slow)_var(--ease-settle)_120ms_both]")}
        style={settle ? undefined : { transform: `translate(${mx}, ${my})` }}
      >
        {children}
      </span>
    </span>
  );
}

/**
 * A number that re-registers when it changes: the green plate updates in
 * place and the pink plate slides back into (mis)register. Fixed cells per
 * character, transform only, so nothing around it moves.
 */
export function InkNumber({ value, label, className }: { value: string; label?: string; className?: string }) {
  const [shown, setShown] = useState({ value, turn: 0 });
  if (shown.value !== value) setShown({ value, turn: shown.turn + 1 });
  const chars = [...shown.value];
  return (
    <span className={cn("relative inline-flex isolate select-none", className)} role="img" aria-label={label ?? value}>
      {chars.map((ch, i) => {
        const narrow = ch === "," || ch === "." || ch === " ";
        return (
          <span key={i} aria-hidden className={cn("relative inline-block text-center", narrow ? "w-[0.24em]" : "w-[0.5em]")}>
            <span className="plate-green block">{ch}</span>
            <span
              key={shown.turn}
              className="plate-pink absolute inset-0 block"
              style={
                {
                  "--mx": "0.04em",
                  "--my": "0.03em",
                  animation: shown.turn ? `register-in var(--base) var(--ease-settle) ${i * 35}ms both` : undefined,
                  transform: shown.turn ? undefined : "translate(0.04em, 0.03em)",
                } as React.CSSProperties
              }
            >
              {ch}
            </span>
          </span>
        );
      })}
    </span>
  );
}
