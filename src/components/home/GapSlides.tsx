"use client";

import { useSnapTrack } from "@/components/work/snapTrack";
import { cn } from "@/lib/cn";

/**
 * Phones: the three routes side by side in one scroll-snap track, each about
 * 85% of the screen wide so the next one peeks in. The square markers follow
 * the swipe, and a tap on one brings that route to the front.
 *
 * The slides are server-rendered children; each one is `snap-start`.
 */
export function GapSlides({ labels, label, children }: { labels: readonly string[]; label: string; children: React.ReactNode }) {
  const { ref, active, go } = useSnapTrack<HTMLDivElement>();
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="t-stamp-s flex items-center gap-2.5 text-ink-3">
          Swipe to compare
          <svg viewBox="0 0 16 12" aria-hidden className="h-2.5 w-3.5 shrink-0" fill="none">
            <path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </p>
        <div className="-mr-3.5 flex">
          {labels.map((l, i) => (
            <button
              key={l}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show ${l}`}
              aria-current={i === active ? "true" : undefined}
              className="grid size-11 place-items-center"
            >
              <span
                aria-hidden
                className={cn("size-2.5 border-2 transition-colors duration-[var(--fast)]", i === active ? "border-route bg-route" : "border-ink-3")}
              />
            </button>
          ))}
        </div>
      </div>
      <div
        ref={ref}
        role="region"
        aria-label={label}
        tabIndex={0}
        data-lenis-prevent-horizontal
        className="relative -mx-[var(--gutter)] mt-2 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-[var(--gutter)] px-[var(--gutter)] [scrollbar-width:none] focus-visible:outline-offset-[-3px] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
    </>
  );
}
