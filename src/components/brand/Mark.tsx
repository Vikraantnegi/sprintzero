import { TILE, ZERO, ZERO_PARTS } from "@brand/geometry.mjs";
import { cn } from "@/lib/cn";

type MarkProps = {
  /** The zero on its own (default), or on the riso-black tile. */
  tile?: boolean;
  /** Stroke colour; pink by default, riso black on the pink band. */
  ink?: string;
  className?: string;
  title?: string;
};

/** The SprintZero mark: the slashed zero from code fonts, in one solid ink. */
export function Mark({ tile = false, ink = "var(--pink)", className, title }: MarkProps) {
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
      <rect width={TILE.size} height={TILE.size} rx={14} fill={TILE.ink} />
      <g transform={`translate(${(TILE.size - ZERO.width * k) / 2} ${(TILE.size - ZERO.height * k) / 2}) scale(${k})`}>{zero}</g>
    </svg>
  );
}

/** Mark + wordmark, in solid inks. */
export function Wordmark({ className, studios = true }: { className?: string; studios?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.4em] leading-none", className)}>
      <Mark className="h-[1.15em] w-auto shrink-0" />
      {/* Fixed box (sized for Anybody at this width) so a font swap can't slide "Studios". */}
      <span className="inline-block w-[9.1em] font-display text-[1em] font-[900] uppercase tracking-[-0.03em] [font-stretch:138%]">
        SprintZero
      </span>
      {studios ? <span className="t-stamp-s mt-[0.1em] text-ink-3">Studios</span> : null}
    </span>
  );
}
