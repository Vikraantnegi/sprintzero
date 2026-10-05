import { TILE, ZERO, ZERO_PARTS } from "@brand/geometry.mjs";
import { cn } from "@/lib/cn";

type MarkProps = {
  /** The zero on its own (default), or on the survey-ink tile. */
  tile?: boolean;
  /** Stroke colour; route red by default, survey ink on a route-red band. */
  ink?: string;
  className?: string;
  title?: string;
};

/** The SprintZero mark: the slashed zero from code fonts, in one solid ink. */
export function Mark({ tile = false, ink = "var(--route)", className, title }: MarkProps) {
  const a11y = title ? { role: "img" as const, "aria-label": title } : { "aria-hidden": true as const };
  const { ring: r, slash: l } = ZERO_PARTS;
  const zero = (
    <>
      <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={r.rx} fill="none" stroke={ink} strokeWidth={r.strokeWidth} />
      <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={ink} strokeWidth={l.strokeWidth} strokeLinecap="round" />
    </>
  );
  if (!tile) {
    return (
      <svg viewBox={`0 0 ${ZERO.width} ${ZERO.height}`} fill="none" className={cn("block", className)} {...a11y}>
        {zero}
      </svg>
    );
  }
  const k = TILE.zeroHeight / ZERO.height;
  return (
    <svg viewBox={`0 0 ${TILE.size} ${TILE.size}`} fill="none" className={cn("block", className)} {...a11y}>
      <rect width={TILE.size} height={TILE.size} fill={TILE.ink} />
      <g transform={`translate(${(TILE.size - ZERO.width * k) / 2} ${(TILE.size - ZERO.height * k) / 2}) scale(${k})`}>{zero}</g>
    </svg>
  );
}

/** Mark + wordmark: the zero, SPRINTZERO in caps tracked out, STUDIOS in mono. */
export function Wordmark({ className, studios = true }: { className?: string; studios?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.5em] leading-none", className)}>
      <Mark className="h-[0.8em] w-auto shrink-0" />
      <span className="font-display text-[1em] font-[800] uppercase tracking-[0.14em]">SprintZero</span>
      {studios ? <span className="t-stamp-s mt-[0.12em] text-ink-3">Studios</span> : null}
    </span>
  );
}
