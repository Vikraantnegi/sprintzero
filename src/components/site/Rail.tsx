"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const TICKS = 72;

/**
 * Desktop only (1400px+): an altimeter along the left edge, one tick per hour
 * of the sprint (long at every 6th, longest at 0, 24, 48 and 72). The ticks
 * ink in route red as you scroll, with a triangle at the current height; the
 * current section's name sits at the foot. Fixed position and colour changes
 * only, so it never moves the layout.
 */
export function Rail() {
  const pathname = usePathname();
  const [lit, setLit] = useState(0);
  const [label, setLabel] = useState("");

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setLit(Math.round(p * TICKS));
      const mid = window.innerHeight * 0.45;
      let current = "";
      document.querySelectorAll<HTMLElement>("[data-section]").forEach((s) => {
        if (s.getBoundingClientRect().top <= mid) current = s.dataset.label ?? "";
      });
      setLabel(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed bottom-6 left-0 top-[calc(var(--header)+24px)] z-30 hidden w-[var(--rail)] flex-col items-center min-[1400px]:flex"
    >
      <div className="flex flex-1 flex-col-reverse items-start justify-between pl-3">
        {Array.from({ length: TICKS + 1 }, (_, i) => {
          const major = i % 24 === 0;
          const mid = i % 6 === 0;
          return (
            <span key={i} className="relative flex items-center">
              <span
                className={cn(
                  "block h-[2px] transition-colors duration-[var(--fast)]",
                  major ? "w-6" : mid ? "w-4" : "w-2",
                  i <= lit ? "bg-route" : "bg-rule-strong",
                )}
              />
              {i === lit ? <span className="tri absolute left-[calc(100%+4px)] top-1/2 -translate-y-1/2 rotate-90" /> : null}
            </span>
          );
        })}
      </div>
      <p className="t-stamp-s mt-4 h-36 whitespace-nowrap text-ink-3 [writing-mode:vertical-rl] rotate-180">{label}</p>
    </div>
  );
}
