"use client";

import { useEffect, useState } from "react";
import { Readout } from "@/components/brand/Readout";
import { cn } from "@/lib/cn";
import { CLOCK, type Quote } from "@/lib/scope";
import { inr } from "@/lib/site";
import { ScopeMiniBar } from "./ScopeBar";

/*
 * The phone and tablet readouts (below lg): the entry card that says what the builder is
 * and shows a live price before any pick, and the strip that rides under the header while
 * the options are on screen, whose price jumps to the climb, the price and the CTA.
 */

/** The hours in three fixed cells (a leading 0 stays dim), so 99 to 100 hours never moves anything. */
export function Hours({ hours, label }: { hours: number; label?: string }) {
  const n = Math.min(hours, 999);
  return (
    <span className="inline-flex">
      {n < 100 ? (
        <span aria-hidden className="inline-block w-[0.5em] text-center text-ink-3">
          0
        </span>
      ) : null}
      <Readout value={String(n)} label={label} />
    </span>
  );
}

const priceLabel = (q: Quote, priceText: string) =>
  q.price ? `${priceText} for ${q.hours} of ${CLOCK} hours` : `About ${priceText}, an estimate for ${q.hours} hours`;

/** The result, first: the price, the hours, the climb as a bar, and what to do. */
export function ScopeEntry({
  q,
  domain,
  priceText,
  per,
  ref,
}: {
  q: Quote;
  domain: number;
  priceText: string;
  per?: string;
  ref?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div ref={ref} className="border-2 border-ink bg-surface lg:hidden">
      <div className="px-4 pb-4 pt-3 sm:px-5">
        <div className="flex items-baseline justify-between gap-4">
          <p className="t-stamp-s text-ink-3">{q.price ? "Your price" : "Your estimate"}</p>
          <p className="t-stamp text-ink-2">{`${q.hours} of ${CLOCK} hours`}</p>
        </div>
        <p className="t-numeral mt-2 text-ink">
          <Readout value={priceText} label={priceLabel(q, priceText)} />
        </p>
        <p className="t-stamp-s mt-2 whitespace-nowrap text-ink-3">
          {q.price ? `${inr(q.price)} · ${per ?? "fixed in writing"}` : `≈ ${inr(q.estimate)} · more than one sprint`}
        </p>
        <ScopeMiniBar q={q} domain={domain} className="mt-3 h-2" />
      </div>
      <p className="t-small flex items-start gap-2.5 border-t-2 border-ink bg-bg-2 px-4 py-2.5 font-medium text-ink sm:px-5">
        <span aria-hidden className="tri mt-[0.4em] rotate-180" />
        <span>Tick what has to work on day three. The price updates as you go.</span>
      </p>
    </div>
  );
}

/**
 * Whether the strip shows: while the options are on screen, once the entry card has gone
 * under the header and until the result comes up. One observer, no scroll handler.
 */
export function useStrip(entry: React.RefObject<HTMLElement | null>, options: React.RefObject<HTMLElement | null>, result: React.RefObject<HTMLElement | null>) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const [e, o, r] = [entry.current, options.current, result.current];
    if (!e || !o || !r) return;
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header")) || 68;
    const seen = new Map<Element, boolean>();
    const update = (entries: IntersectionObserverEntry[]) => {
      for (const x of entries) seen.set(x.target, x.isIntersecting);
      setShow(Boolean(seen.get(o) && !seen.get(e) && !seen.get(r)));
    };
    // Below the header counts as on screen; the result counts once it is past the middle of the screen.
    const below = new IntersectionObserver(update, { rootMargin: `-${header}px 0px 0px 0px` });
    const past = new IntersectionObserver(update, { rootMargin: `-${header}px 0px -50% 0px` });
    below.observe(e);
    below.observe(o);
    past.observe(r);
    return () => {
      below.disconnect();
      past.disconnect();
    };
  }, [entry, options, result]);
  return show;
}

/** The readout under the header while choosing; its price is a button down to the result. */
export function ScopeStrip({
  q,
  domain,
  priceText,
  show,
  onJump,
}: {
  q: Quote;
  domain: number;
  priceText: string;
  show: boolean;
  onJump: () => void;
}) {
  return (
    <div
      inert={!show}
      aria-hidden={!show}
      className={cn(
        "fixed inset-x-0 top-[var(--header)] z-30 border-b-2 border-ink bg-bg lg:hidden",
        "transition-[transform,opacity] duration-[var(--base)] ease-snap",
        show ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0",
      )}
    >
      <div className="frame flex h-[3.75rem] items-center gap-4">
        <div aria-hidden className="min-w-0 flex-1">
          <p className="flex items-baseline gap-1.5">
            <span className="font-display text-[1.625rem] font-[800] leading-none text-ink">
              <Hours hours={q.hours} />
            </span>
            <span className="t-stamp-s text-ink-3">{`of ${CLOCK} hours`}</span>
          </p>
          <ScopeMiniBar q={q} domain={domain} className="mt-1.5 h-1.5" />
        </div>
        <button
          type="button"
          onClick={onJump}
          aria-label={`${priceLabel(q, priceText)}. See the climb and book`}
          className="group flex h-11 shrink-0 items-center gap-2.5 border-2 border-ink bg-surface pl-3 pr-2.5 transition-colors duration-[var(--fast)] hover:bg-ink hover:text-bg"
        >
          <span className="flex flex-col items-start">
            <span className="t-stamp-s leading-none text-ink-3 group-hover:text-bg">{q.price ? "Price" : "Est."}</span>
            <span className="font-display text-[1.375rem] font-[800] leading-none text-ink group-hover:text-bg">
              <Readout value={priceText} />
            </span>
          </span>
          <span aria-hidden className="tri rotate-180" />
        </button>
      </div>
    </div>
  );
}
