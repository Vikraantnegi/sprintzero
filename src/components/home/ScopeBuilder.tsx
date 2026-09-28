"use client";

import { useMemo, useState } from "react";
import { Cta } from "@/components/site/Cta";
import { Readout } from "@/components/brand/Readout";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import {
  CLOCK,
  DEFAULT_SCOPE,
  encodeScope,
  FEATURES,
  HOURLY,
  KINDS,
  PLANS,
  quote,
  type Block,
  type Choice,
  type Scope,
} from "@/lib/scope";
import { BOOK_PATH, inr, PRICE } from "@/lib/site";

/** How each block prints on the clock: a green halftone, solid green, pink, and ink for the ship block. */
const TONE: Record<Block["tone"], string> = {
  plan: "halftone-green bg-tint-green",
  core: "bg-green",
  feature: "bg-pink",
  ship: "bg-ink",
};

const VERDICT = {
  room: "Fits one sprint, with room to spare.",
  full: "Fills one sprint. Priced at the top of the range.",
  over: "On the call we cut it to fit, or plan a second sprint.",
} as const;

function Chip({
  choice,
  on,
  role,
  onClick,
}: {
  choice: Choice;
  on: boolean;
  role: "radio" | "checkbox";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={on}
      onClick={onClick}
      title={choice.note}
      className={cn(
        "group inline-flex h-10 items-center gap-2.5 rounded-[var(--radius-print)] border-2 border-ink px-3.5 text-left transition-[background-color,color,transform] duration-[var(--fast)] ease-snap active:scale-[0.96]",
        on ? "bg-pink text-on-ink" : "bg-bg text-ink hover:bg-tint-pink",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-2 shrink-0 transition-transform duration-[var(--fast)]",
          role === "radio" ? "rounded-full" : "",
          on ? "scale-100 bg-ink" : "scale-75 border-2 border-ink-3",
        )}
      />
      <span className="t-small font-[650]">{choice.label}</span>
      <span className={cn("t-stamp-s", on ? "text-on-ink" : "text-ink-3")}>{choice.hours ? `${choice.hours}h` : "0h"}</span>
    </button>
  );
}

/**
 * "Fill the 72 hours": choose what has to work on day three, watch it lay out
 * on the clock, get the price. The result rides into /book (and Cal's form)
 * as ?scope=. Blocks move with transform only; readouts re-register like ink.
 */
export function ScopeBuilder() {
  const [scope, setScope] = useState<Scope>(DEFAULT_SCOPE);
  const [started, setStarted] = useState(false);
  const q = useMemo(() => quote(scope), [scope]);

  const touch = (next: Scope) => {
    if (!started) {
      setStarted(true);
      track.scopeStarted(next.kinds.join(","));
    }
    setScope(next);
  };

  const domain = Math.max(CLOCK, q.hours);
  // Past 72 hours this is an estimate; it keeps the "$1,500" shape, so the board never changes width.
  const priceText = `$${q.estimate.toLocaleString("en-US")}`;
  const hoursText = String(Math.min(q.hours, 999)).padStart(2, "0");
  const href = `${BOOK_PATH}?scope=${encodeURIComponent(encodeScope(scope))}`;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
      {/* Phones: the readouts ride under the header while choosing (the sheet is further down). */}
      <div
        className="sticky top-[var(--header)] z-10 -mx-[var(--gutter)] border-y-2 border-ink bg-bg px-[var(--gutter)] py-3 lg:hidden"
        aria-hidden
      >
        <div className="flex items-baseline justify-between">
          {/* Numeral cut (width 68): the ink cells are sized for it. */}
          <p className="t-display-m text-ink tabular-nums [font-stretch:68%]">
            <Readout value={hoursText} />
            <span className="t-stamp-s ml-1.5 text-ink-3">/{CLOCK}h</span>
          </p>
          <p className="t-display-m text-ink tabular-nums [font-stretch:68%]">
            {q.price ? null : <span className="t-stamp-s mr-1.5 text-ink-3">est.</span>}
            <Readout value={priceText} />
          </p>
        </div>
        <div className="relative mt-2 h-1.5 overflow-hidden bg-bg-2">
          {q.blocks.map((blk) => (
            <span
              key={blk.id}
              className={cn(
                "absolute inset-y-0 left-0 w-full origin-left transition-transform duration-[var(--slow)] ease-settle",
                TONE[blk.tone],
              )}
              style={{ transform: `translateX(${(blk.start / domain) * 100}%) scaleX(${blk.hours / domain})` }}
            />
          ))}
          <span
            className="hatch absolute inset-y-0 left-0 w-full origin-left transition-[transform,opacity] duration-[var(--slow)] ease-settle"
            style={{ opacity: q.over ? 1 : 0, transform: `translateX(${(CLOCK / domain) * 100}%) scaleX(${(domain - CLOCK) / domain || 0.001})` }}
          />
        </div>
      </div>

      {/* Choices */}
      <div className="flex flex-col gap-9 lg:col-span-5">
        <fieldset>
          <legend className="t-stamp-s mb-1.5 text-ink-3">01 · What is it</legend>
          <p className="t-small mb-3 text-ink-3">One or more. Extra types share the core, so they count at two-thirds.</p>
          <div role="group" aria-label="What is it" className="flex flex-wrap gap-2">
            {KINDS.map((k) => {
              const on = scope.kinds.includes(k.id);
              // Always at least one build type: the last one can't be switched off.
              const last = on && scope.kinds.length === 1;
              return (
                <Chip
                  key={k.id}
                  choice={k}
                  role="checkbox"
                  on={on}
                  onClick={() => {
                    if (last) return;
                    touch({ ...scope, kinds: on ? scope.kinds.filter((x) => x !== k.id) : [...scope.kinds, k.id] });
                  }}
                />
              );
            })}
          </div>
        </fieldset>
        <fieldset>
          <legend className="t-stamp-s mb-3 text-ink-3">02 · What must work on day three</legend>
          <div className="flex flex-wrap gap-2">
            {FEATURES.map((f) => {
              const on = scope.features.includes(f.id);
              return (
                <Chip
                  key={f.id}
                  choice={f}
                  role="checkbox"
                  on={on}
                  onClick={() =>
                    touch({ ...scope, features: on ? scope.features.filter((x) => x !== f.id) : [...scope.features, f.id] })
                  }
                />
              );
            })}
          </div>
        </fieldset>
        <fieldset>
          <legend className="t-stamp-s mb-3 text-ink-3">03 · What you&apos;re starting from</legend>
          <div role="radiogroup" aria-label="What you're starting from" className="flex flex-wrap gap-2">
            {PLANS.map((p) => (
              <Chip key={p.id} choice={p} role="radio" on={scope.plan === p.id} onClick={() => touch({ ...scope, plan: p.id })} />
            ))}
          </div>
        </fieldset>
      </div>

      {/* The sheet */}
      {/* The order slip, on a pink plate out of register. */}
      <div className="relative isolate lg:col-span-7">
        <div aria-hidden className="absolute inset-0 -z-10 translate-x-2 translate-y-2 rounded-[var(--radius-print)] bg-tint-pink" />
        <div className="rounded-[var(--radius-print)] border-2 border-ink bg-bg">
          <div className="flex items-center justify-between border-b-2 border-ink px-5 py-3 md:px-7">
            <p className="t-stamp-s text-ink">Order slip · draft</p>
            <p className="t-stamp-s text-ink-3">Fixed in writing before you pay</p>
          </div>

          <div className="px-5 pb-7 pt-6 md:px-7">
            {/* Readouts: fixed cells, so changing numbers never move anything. */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="t-stamp-s text-ink-3">On the clock</p>
                <p className="t-numeral mt-1 text-ink">
                  <Readout value={hoursText} label={`${q.hours} of ${CLOCK} hours`} />
                  <span className="t-display-m ml-1 text-ink-3">/{CLOCK}h</span>
                </p>
              </div>
              <div>
                <p className="t-stamp-s text-ink-3">{q.price ? "Price" : "Estimate"}</p>
                <p className="t-numeral mt-1 text-ink">
                  <Readout value={priceText} label={q.price ? `${priceText} for one sprint` : `About ${priceText}, an estimate`} />
                </p>
                <p className="t-stamp-s mt-1.5 h-[1.3em] text-ink-3">{q.price ? `${inr(q.price)} in INR` : `≈ ${inr(q.estimate)} in INR`}</p>
              </div>
            </div>

            {/*
              The clock: 72 ticks over a track of blocks laid out with transform only.
              Past 72 hours the whole track rescales to the estimate, T+72 stays marked,
              and everything after it is hatched.
            */}
            <div className="mt-8" aria-hidden>
              <div
                className="flex h-3 origin-left items-end justify-between transition-transform duration-[var(--slow)] ease-settle"
                style={{ transform: `scaleX(${CLOCK / domain})` }}
              >
                {Array.from({ length: CLOCK + 1 }, (_, h) => (
                  <span
                    key={h}
                    className={cn("w-px bg-rule-strong", h % 24 === 0 ? "h-3 bg-ink" : h % 6 === 0 ? "h-2" : "h-1")}
                  />
                ))}
              </div>
              <div className="relative mt-1 h-9 overflow-hidden rounded-[3px] border-2 border-ink bg-bg-2 [container-type:inline-size]">
                {q.blocks.map((b) => (
                  <span
                    key={b.id}
                    className={cn(
                      "absolute inset-y-0 left-0 w-full origin-left border-r-2 border-bg transition-transform duration-[var(--slow)] ease-settle",
                      TONE[b.tone],
                    )}
                    style={{ transform: `translateX(${(b.start / domain) * 100}%) scaleX(${b.hours / domain})` }}
                  />
                ))}
                <span
                  className="hatch absolute inset-y-0 left-0 w-full origin-left transition-[transform,opacity] duration-[var(--slow)] ease-settle"
                  style={{
                    opacity: q.over ? 1 : 0,
                    transform: `translateX(${(CLOCK / domain) * 100}%) scaleX(${(domain - CLOCK) / domain || 0.001})`,
                  }}
                />
                <span
                  className="absolute inset-y-[-4px] left-0 w-[2px] bg-ink transition-[transform,opacity] duration-[var(--slow)] ease-settle"
                  style={{ opacity: q.over ? 1 : 0, transform: `translateX(calc(${(CLOCK / domain) * 100}cqw - 1px))` }}
                />
              </div>
              <div className="relative mt-2 h-4 [container-type:inline-size]">
                {[0, 24, 48, 72].map((h) => (
                  <span
                    key={h}
                    className={cn(
                      "t-stamp-s absolute top-0 whitespace-nowrap transition-transform duration-[var(--slow)] ease-settle",
                      h === 0 ? "text-pink-text" : h === CLOCK && q.over ? "text-ink" : "text-ink-3",
                    )}
                    style={{
                      left: 0,
                      transform: `translateX(calc(${(h / domain) * 100}cqw - ${h === 0 ? 0 : h === CLOCK && !q.over ? 100 : 50}%))`,
                    }}
                  >
                    T+{String(h).padStart(2, "0")}
                  </span>
                ))}
              </div>
            </div>

            <p className="t-body mt-6 min-h-[3.2em] font-[560] text-ink" aria-live="polite">
              {q.over
                ? `Over by ${q.over} hours. Estimate: $${PRICE.max.toLocaleString("en-US")} for the sprint + ${q.over}h at $${HOURLY}/h. `
                : null}
              {VERDICT[q.verdict]}
            </p>

            <ul className="mt-4 border-t border-rule">
              {q.blocks.map((b) => (
                <li key={b.id} className="t-small flex items-center justify-between gap-4 border-b border-rule py-2">
                  <span className="flex items-center gap-3 text-ink-2">
                    <span aria-hidden className={cn("h-2.5 w-4 shrink-0", TONE[b.tone])} />
                    {b.label}
                  </span>
                  <span className="t-stamp-s text-ink-3">{b.hours}h</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <Cta
                location="scope"
                size="lg"
                full
                href={href}
                onBeforeNavigate={() =>
                  track.scopeCompleted({
                    kinds: scope.kinds.join(","),
                    kind_count: scope.kinds.length,
                    features: scope.features.join(","),
                    feature_count: scope.features.length,
                    plan: scope.plan,
                    hours: q.hours,
                    price: q.price,
                    estimate: q.estimate,
                    verdict: q.verdict,
                  })
                }
              />
              <p className="t-small max-w-[15rem] text-ink-3">Your choices go with you to the booking form.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
