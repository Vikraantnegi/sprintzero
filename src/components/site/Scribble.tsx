import { cn } from "@/lib/cn";

/**
 * A phrase set in bold ink with a hand-drawn double underline in route red. The lines
 * draw themselves when an ancestor marked data-reveal comes into view (the shared .draw
 * class); anywhere else they simply show. Decorative: the words are plain text.
 */
export function Scribble({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <strong className={cn("relative inline-block whitespace-nowrap font-semibold text-ink", className)}>
      {children}
      <svg
        aria-hidden
        viewBox="0 0 160 12"
        preserveAspectRatio="none"
        fill="none"
        className="pointer-events-none absolute -bottom-[0.2em] -left-[2%] h-[0.42em] w-[104%] text-route"
      >
        <path className="draw" pathLength={1} d="M2 8 C 30 2, 52 11, 82 6 S 130 3, 158 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path
          className="draw"
          style={{ "--draw-i": 1 } as React.CSSProperties}
          pathLength={1}
          d="M10 11 C 44 6, 80 12, 150 9"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </strong>
  );
}
