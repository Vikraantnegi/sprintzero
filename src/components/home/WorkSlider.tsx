"use client";

import { useEffect } from "react";
import { Skyline, type Ascent } from "@/components/work/Skyline";
import { useSnapTrack } from "@/components/work/snapTrack";
import { cn } from "@/lib/cn";

const TRACK_ID = "work-track";

function Step({ dir, disabled, onClick }: { dir: "prev" | "next"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-controls={TRACK_ID}
      aria-label={dir === "prev" ? "Previous build" : "Next build"}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      className={cn(
        "grid size-12 place-items-center border-2 transition-colors duration-[var(--fast)]",
        disabled ? "cursor-default border-rule-strong text-ink-3" : "border-ink bg-bg text-ink hover:bg-ink hover:text-bg",
      )}
    >
      <svg viewBox="0 0 16 12" aria-hidden className={cn("h-3 w-4", dir === "prev" && "-scale-x-100")} fill="none">
        <path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    </button>
  );
}

/**
 * Past ascents as one sideways track. The skyline above it is the navigator:
 * a peak scrolls the track to its build, and the lit peak follows the track as
 * it is swiped or scrolled. Prev and next step one card; the counter says
 * where you are. A deep link to #work-<id> brings that card to the front.
 *
 * The cards themselves are server-rendered children: one `li` each, with the
 * build's `work-<id>` anchor, then the open slot last.
 */
export function WorkSlider({ items, children }: { items: Ascent[]; children: React.ReactNode }) {
  const { ref, active, atStart, atEnd, go } = useSnapTrack<HTMLOListElement>();
  const current = items[active];
  const total = String(items.length).padStart(2, "0");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const i = id ? Array.from(el.children).findIndex((c) => c.id === id) : -1;
      if (i >= 0) go(i, false);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [ref, go]);

  return (
    <div>
      <Skyline items={items} active={current?.id ?? null} controls={TRACK_ID} onSelect={(id) => go(items.findIndex((a) => a.id === id))} />

      <div data-reveal className="mt-8 flex items-center justify-between gap-4 lg:mt-10">
        <p className="t-stamp text-ink-3" aria-live="polite" aria-atomic="true">
          {current ? (
            <>
              <span className="text-ink">Nº {current.n}</span> / {total}
              <span className="sr-only">: {current.name}</span>
            </>
          ) : (
            <span className="text-ink">Next ascent</span>
          )}
        </p>
        <div className="flex gap-2">
          <Step dir="prev" disabled={atStart} onClick={() => go(active - 1)} />
          <Step dir="next" disabled={atEnd} onClick={() => go(active + 1)} />
        </div>
      </div>

      <ol
        ref={ref}
        id={TRACK_ID}
        aria-label="Recent builds"
        data-reveal
        data-lenis-prevent-horizontal
        className="relative -mx-[var(--gutter)] mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-[var(--gutter)] px-[var(--gutter)] [scrollbar-width:none] sm:gap-5 lg:gap-6 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ol>
    </div>
  );
}
