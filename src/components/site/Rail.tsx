"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const TICKS = 72;

/**
 * Desktop only (1400px+): the page as 72 halftone dots, one per hour of the
 * sprint. They ink in pink as you scroll; the current section's name sits at
 * the foot. Fixed position and colour changes only, so it never moves the layout.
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
      <div className="flex flex-1 flex-col items-center justify-between">
        {Array.from({ length: TICKS + 1 }, (_, i) => {
          // Halftone ramp: dots grow with the hour, and ink in pink as you read.
          const size = 2 + (i / TICKS) * 4;
          return (
            <span
              key={i}
              className={cn(
                "block rounded-full transition-colors duration-[var(--fast)]",
                i === 0 ? "bg-green" : i <= lit ? "bg-pink" : "bg-rule-strong",
              )}
              style={{ width: size, height: size }}
            />
          );
        })}
      </div>
      <p className="t-stamp-s mt-4 h-36 whitespace-nowrap text-ink-3 [writing-mode:vertical-rl] rotate-180">{label}</p>
    </div>
  );
}
