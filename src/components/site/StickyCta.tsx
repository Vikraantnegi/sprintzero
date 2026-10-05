"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { Cta } from "./Cta";

/**
 * Below 1180px, where the header shows the menu button instead of its CTA. Appears once the hero's CTA has scrolled away and hides while
 * another CTA (the closing band) or the footer is on screen. Off on /book.
 * Fixed and transform-only, so it never shifts the page.
 */
export function StickyCta() {
  const pathname = usePathname();
  const [past, setPast] = useState(false);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    // The hero CTA on the home page; elsewhere the page's H1 stands in for it.
    const heroCta = document.querySelector('[data-cta="hero"]') ?? document.querySelector("main h1");
    // The closing band, the footer and the price builder have their own CTA (the builder's carries the picks); the pinned hero map is still the hero.
    const endZones = [...document.querySelectorAll("#closing, footer, #pricing, [data-sticky-hide]")];
    const visibleEnds = new Set<Element>();

    const top = new IntersectionObserver(([e]) => {
      setPast(!e.isIntersecting && e.boundingClientRect.top < 0);
    });
    if (heroCta) top.observe(heroCta);

    const end = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visibleEnds.add(e.target);
        else visibleEnds.delete(e.target);
      }
      setCovered(visibleEnds.size > 0);
    });
    endZones.forEach((z) => end.observe(z));

    return () => {
      top.disconnect();
      end.disconnect();
    };
  }, [pathname]);

  const visible = pathname !== "/book" && past && !covered;

  return (
    <div
      data-sticky-cta
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-bg min-[1180px]:hidden",
        "transition-transform duration-[var(--base)] ease-snap",
        visible ? "translate-y-0" : "translate-y-full",
      )}
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
    >
      <div className="frame pt-3">
        <Cta location="sticky_mobile" size="md" fluid />
      </div>
    </div>
  );
}
