import { markGeometry, ringGeometry, ticksPath } from "@brand/geometry.mjs";
import { cn } from "@/lib/cn";

type MarkProps = {
  /** "ticks" (72 ticks, 96px and up) or "ring" (the small cut). */
  cut?: "ticks" | "ring";
  className?: string;
  title?: string;
};

/** The SprintZero mark: a zero drawn as the 72-hour clock. Ink is currentColor. */
export function Mark({ cut = "ring", className, title }: MarkProps) {
  const a11y = title ? { role: "img" as const, "aria-label": title } : { "aria-hidden": true as const };
  if (cut === "ring") {
    const r = ringGeometry();
    return (
      <svg viewBox={`0 0 ${r.width} ${r.height}`} fill="none" className={cn("block", className)} {...a11y}>
        <path d={r.ring} stroke="currentColor" strokeWidth={r.stroke} />
        <path d={r.tick} stroke="var(--signal)" strokeWidth={r.tickWidth} />
      </svg>
    );
  }
  const g = markGeometry({ ticks: 72 });
  return (
    <svg viewBox={`0 0 ${g.width} ${g.height}`} fill="none" className={cn("block", className)} {...a11y}>
      <path d={ticksPath(g.ticks.filter((t) => t.kind !== "start"))} stroke="currentColor" strokeWidth={g.stroke} />
      <path d={ticksPath(g.ticks.filter((t) => t.kind === "start"))} stroke="var(--signal)" strokeWidth={g.stroke * 1.35} />
    </svg>
  );
}

/** Mark + wordmark lockup. "Studios" sits as a stamp so the wordmark stays one word. */
export function Wordmark({ className, studios = true }: { className?: string; studios?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.42em] leading-none", className)}>
      <Mark cut="ring" className="h-[1.18em] w-auto shrink-0" />
      {/* Fixed box (sized for Archivo) so a font swap can't slide "Studios". */}
      <span className="inline-block w-[6.05em] font-display text-[1em] font-[800] tracking-[-0.02em] [font-stretch:118%]">SprintZero</span>
      {studios ? <span className="t-stamp-s mt-[0.18em] text-ink-3">Studios</span> : null}
    </span>
  );
}
