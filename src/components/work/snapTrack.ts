import { useCallback, useEffect, useRef, useState } from "react";

export type SnapState = { active: number; atStart: boolean; atEnd: boolean };

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A CSS scroll-snap track read back as a position: every child is a
 * `snap-start` slide, and the track is `position: relative` so a slide's
 * offsetLeft is measured from it.
 *
 * `active` is the slide whose snap position is nearest the scroll position.
 * When the last slides cannot reach the start (they all stop at the far end
 * of the track), the first of them wins. `go(i)` scrolls to slide i, smoothly
 * unless the visitor prefers reduced motion. Nothing here moves on its own.
 */
export function useSnapTrack<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<SnapState>({ active: 0, atStart: true, atEnd: false });

  /** Where each slide sits when snapped, clamped to what the track can scroll. */
  const stops = useCallback(() => {
    const el = ref.current;
    if (!el) return null;
    const pad = Number.parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const at = Array.from(el.children, (c) => Math.min(Math.max((c as HTMLElement).offsetLeft - pad, 0), max));
    return { el, max, at };
  }, []);

  const go = useCallback(
    (i: number, smooth = true) => {
      const s = stops();
      if (!s || !s.at.length) return;
      const k = Math.min(Math.max(i, 0), s.at.length - 1);
      s.el.scrollTo({ left: s.at[k], behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto" });
    },
    [stops],
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const s = stops();
      if (!s) return;
      const x = el.scrollLeft;
      let active = 0;
      s.at.forEach((t, i) => {
        if (Math.abs(t - x) < Math.abs(s.at[active] - x) - 1) active = i;
      });
      const next = { active, atStart: x <= 1, atEnd: x >= s.max - 1 };
      setState((p) => (p.active === next.active && p.atStart === next.atStart && p.atEnd === next.atEnd ? p : next));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    el.addEventListener("scroll", schedule, { passive: true });
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    schedule();
    return () => {
      el.removeEventListener("scroll", schedule);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [stops]);

  return { ref, ...state, go };
}
