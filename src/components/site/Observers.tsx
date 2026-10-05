"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Where on the page a control sits: its section id, or the chrome around the content. */
function sectionOf(el: Element): string {
  const s = el.closest<HTMLElement>("[data-section]");
  if (s?.dataset.section) return s.dataset.section;
  if (el.closest("header")) return "header";
  if (el.closest("footer")) return "footer";
  if (el.closest("[data-sticky-cta]")) return "sticky_cta";
  return "page";
}

/** The control's own visible text (or its aria-label), trimmed. Never what a visitor typed. */
function labelOf(el: HTMLElement): string {
  const text = el.dataset.trackLabel || el.getAttribute("aria-label") || el.innerText || el.textContent || "";
  return text.replace(/\s+/g, " ").trim().slice(0, 80);
}

/**
 * One observer pass per route:
 * - [data-reveal] gets data-in when it enters the viewport (CSS does the motion)
 * - [data-section] reports section_viewed once per page view
 * - every link and button click becomes link_clicked / button_clicked (one delegated listener;
 *   add data-track="off" to an element to leave it out)
 * - scroll_depth at 25, 50, 75 and 100% of the page, once each per page view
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

    // One listener for every link and button on the page.
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("a, button, summary");
      if (!el || el.closest('[data-track="off"]')) return;
      const section = sectionOf(el);
      const label = labelOf(el);
      if (el instanceof HTMLAnchorElement) {
        const raw = el.getAttribute("href") ?? "";
        if (raw.startsWith("mailto:")) {
          track.linkClicked({ href: "mailto", kind: "mailto", label: "email", section });
          track.emailClicked(section);
          return;
        }
        const url = new URL(el.href, window.location.href);
        const internal = url.origin === window.location.origin;
        const kind = raw.startsWith("#") || (internal && url.pathname === window.location.pathname && url.hash) ? "anchor" : internal ? "internal" : "external";
        track.linkClicked({ href: internal ? `${url.pathname}${url.hash}` : `${url.origin}${url.pathname}`, kind, label, section });
        return;
      }
      track.buttonClicked({ label, section });
    };
    document.addEventListener("click", onClick);

    // How far down the page people get.
    const marks = [25, 50, 75, 100] as const;
    const hit = new Set<number>();
    let raf = 0;
    const measure = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? (window.scrollY / max) * 100 : 100;
      for (const m of marks) {
        if (p >= m - 1 && !hit.has(m)) {
          hit.add(m);
          track.scrollDepth(m);
        }
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      reveal.disconnect();
      sections.disconnect();
      document.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return null;
}
