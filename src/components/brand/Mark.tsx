import { dotRing, MISREG, RING, VIEW } from "@brand/geometry.mjs";
import { cn } from "@/lib/cn";

type MarkProps = {
  /** "dots" (72 halftone dots, 96px and up) or "ring" (the small cut). */
  cut?: "dots" | "ring";
  className?: string;
  title?: string;
};

const blend = { mixBlendMode: "var(--blend)" } as unknown as React.CSSProperties;

/** The SprintZero mark: a zero printed in two inks, green then pink out of register. */
export function Mark({ cut = "ring", className, title }: MarkProps) {
  const a11y = title ? { role: "img" as const, "aria-label": title } : { "aria-hidden": true as const };
  const { width: W, height: H } = VIEW;
  if (cut === "ring") {
    const ring = (dx: number, dy: number) => (
      <ellipse cx={W / 2 + dx} cy={H / 2 + dy} rx={RING.rx} ry={RING.ry} fill="none" strokeWidth={RING.stroke} />
    );
    return (
      <svg viewBox={`0 0 ${W} ${H}`} fill="none" className={cn("block overflow-visible", className)} {...a11y}>
        <g stroke="var(--green)">{ring(0, 0)}</g>
        <g stroke="var(--pink)" style={blend}>
          {ring(3.6, 2.8)}
        </g>
      </svg>
    );
  }
  const dots = dotRing();
  return (
    <svg viewBox={`0 0 ${W} ${H}`} fill="none" className={cn("block overflow-visible", className)} {...a11y}>
      <g fill="var(--green)">
        {dots.map((d) => (
          <circle key={d.i} cx={d.cx} cy={d.cy} r={d.r} />
        ))}
      </g>
      <g fill="var(--pink)" style={blend}>
        {dots.map((d) => (
          <circle key={d.i} cx={d.cx + MISREG.x} cy={d.cy + MISREG.y} r={d.r} />
        ))}
      </g>
    </svg>
  );
}

/** Mark + wordmark. The wordmark prints in two plates like everything else. */
export function Wordmark({ className, studios = true }: { className?: string; studios?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.45em] leading-none", className)}>
      <Mark cut="ring" className="h-[1.15em] w-auto shrink-0" />
      {/* Fixed box (sized for Anybody at this width) so a font swap can't slide "Studios". */}
      <span className="relative inline-block w-[9.1em] isolate font-display text-[1em] font-[900] uppercase tracking-[-0.03em] [font-stretch:138%]">
        <span className="text-ink">SprintZero</span>
        <span aria-hidden className="absolute inset-0 translate-x-[0.06em] translate-y-[0.05em] text-pink [mix-blend-mode:var(--blend)]">
          SprintZero
        </span>
      </span>
      {studios ? <span className="t-stamp-s mt-[0.1em] text-ink-3">Studios</span> : null}
    </span>
  );
}
