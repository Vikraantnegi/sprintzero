"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

/**
 * One observer pass per route:
 * - [data-reveal] gets data-in when it enters the viewport (CSS does the motion)
 * - [data-section] reports section_viewed once per page view
 */
export function Observers() {
  const pathname = usePathname();

  useEffect(() => {
    (window as Window & { __szReady?: boolean }).__szReady = true;
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.in = "";
          reveal.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );
    document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])").forEach((el) => reveal.observe(el));

    const seen = new Set<string>();
    const sections = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = (e.target as HTMLElement).dataset.section;
          if (!e.isIntersecting || !id || seen.has(id)) continue;
          seen.add(id);
          track.sectionViewed(id);
        }
      },
      // A section counts as viewed once it crosses the middle fifth of the screen.
      { rootMargin: "-40% 0px -40% 0px", threshold: 0 },
    );
    document.querySelectorAll<HTMLElement>("[data-section]").forEach((el) => sections.observe(el));

    return () => {
      reveal.disconnect();
      sections.disconnect();
    };
  }, [pathname]);

  return null;
}
