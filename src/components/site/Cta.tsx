"use client";

import Link from "next/link";
import { track, type CtaLocation } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { BOOK_PATH, CTA_LABEL } from "@/lib/site";

/**
 * Twelve ticks on a small upright zero. On hover/focus they fill clockwise,
 * one at a time (the mark's motion in miniature). On leave they reset at once.
 */
function TickDial({ className }: { className?: string }) {
  const n = 12;
  const ticks = Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    const rx = 6.2;
    const ry = 8;
    const x = 10 + rx * Math.cos(a);
    const y = 10 + ry * Math.sin(a);
    const nx = Math.cos(a);
    const ny = Math.sin(a) * (rx / ry);
    const l = Math.hypot(nx, ny);
    return { i, x1: x - (nx / l) * 1.6, y1: y - (ny / l) * 1.6, x2: x + (nx / l) * 1.6, y2: y + (ny / l) * 1.6 };
  });
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={cn("cta-dial size-[1.15em] shrink-0", className)}>
      {ticks.map((t) => (
        <line
          key={t.i}
          x1={t.x1.toFixed(2)}
          y1={t.y1.toFixed(2)}
          x2={t.x2.toFixed(2)}
          y2={t.y2.toFixed(2)}
          stroke="currentColor"
          strokeWidth={1.5}
          style={{ "--i": t.i } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}

type CtaProps = {
  location: CtaLocation;
  variant?: "solid" | "line" | "inverse";
  size?: "md" | "lg" | "sm";
  className?: string;
  label?: string;
  /** Full width below 640px, fixed width above. */
  full?: boolean;
  /** Always fills its container (the sticky bar). */
  fluid?: boolean;
  /** Defaults to /book; the scope builder adds its scope as a query. */
  href?: string;
  /** Runs before navigation (e.g. the scope builder's completion event). */
  onBeforeNavigate?: () => void;
};

/** The one CTA. Same label everywhere; every instance reports its location. */
export function Cta({ location, variant = "solid", size = "md", className, label = CTA_LABEL, full, fluid, href = BOOK_PATH, onBeforeNavigate }: CtaProps) {
  const width = {
    lg: "sm:w-[18.5rem]",
    md: "sm:w-[16.75rem]",
    sm: "sm:w-[14.75rem]",
  }[size];
  const fixed = { lg: "w-[18.5rem]", md: "w-[16.75rem]", sm: "w-[14.75rem]" }[size];
  return (
    <Link
      href={href}
      onClick={() => {
        onBeforeNavigate?.();
        track.bookCtaClicked(location);
      }}
      data-cta={location}
      className={cn(
        // Fixed width with the label anchored left and the dial right, so a font swap moves nothing.
        "cta group relative inline-flex select-none items-center justify-between gap-3 whitespace-nowrap font-display font-[640] tracking-[-0.005em] [font-stretch:104%]",
        "transition-[transform,background-color,color] duration-[var(--fast)] ease-snap active:scale-[0.98]",
        size === "lg" && "h-14 px-6 text-[1.0625rem]",
        size === "md" && "h-12 px-5 text-[0.9375rem]",
        size === "sm" && "h-10 px-4 text-[0.875rem]",
        fluid ? "w-full" : full ? `w-full ${width}` : `${fixed} max-w-full`,
        variant === "solid" && "bg-signal text-signal-ink hover:bg-ink hover:text-bg",
        variant === "line" && "border border-ink text-ink hover:bg-ink hover:text-bg",
        variant === "inverse" && "bg-signal-ink text-signal hover:bg-ink hover:text-bg",
        className,
      )}
    >
      <span>{label}</span>
      <TickDial />
    </Link>
  );
}
