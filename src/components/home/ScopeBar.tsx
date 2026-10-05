import { cn } from "@/lib/cn";
import { CLOCK, type Block, type Quote } from "@/lib/scope";

/**
 * How each block of the sprint is drawn on the climb: the foundation in contour
 * brown (the approach), the build and its features in route red, the ship block
 * in ink. Adjacent red blocks read as one climb, so each step up is a new block.
 */
export const TONE: Record<Block["tone"], string> = {
  plan: "bg-cont",
  core: "bg-route",
  feature: "bg-route",
  ship: "bg-ink",
};

/** Everything moves with transform only, on the same slow settle. */
const MOVE = "transition-transform duration-[var(--slow)] ease-settle";

/**
 * The same climb as a thin strip, for the phone readouts (the entry card and the strip
 * that rides under the header). `className` sets its height and spacing (default: a 6px
 * strip, 8px below what is above it).
 */
export function ScopeMiniBar({ q, domain, className }: { q: Quote; domain: number; className?: string }) {
  const over = q.over > 0;
  return (
    <div className={cn("relative overflow-hidden bg-bg-2 [container-type:inline-size]", className ?? "mt-2 h-1.5")}>
      {q.blocks.map((b) => (
        <span
          key={b.id}
          className={cn("absolute inset-y-0 left-0 w-full origin-left", MOVE, TONE[b.tone])}
          style={{ transform: `translateX(${(b.start / domain) * 100}%) scaleX(${b.hours / domain})` }}
        />
      ))}
      <span
        className="hatch absolute inset-0 transition-[transform,opacity] duration-[var(--slow)] ease-settle"
        style={{ opacity: over ? 1 : 0, transform: `translateX(${(CLOCK / domain) * 100}%)` }}
      />
      <span
        className={cn("absolute inset-y-0 left-0 w-[2px] bg-ink", MOVE)}
        style={{ transform: `translateX(calc(${(CLOCK / domain) * 100}cqw - 2px))` }}
      />
    </div>
  );
}
