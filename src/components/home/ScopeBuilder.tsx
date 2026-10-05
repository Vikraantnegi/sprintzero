"use client";

import { useMemo, useState } from "react";
import { Readout } from "@/components/brand/Readout";
import { Cta } from "@/components/site/Cta";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import {
  CLOCK,
  DEFAULT_SCOPE,
  encodeScope,
  FEATURES,
  FLOOR_UP_TO,
  HOURLY,
  KINDS,
  PLANS,
  quote,
  type Block,
  type Choice,
  type Scope,
} from "@/lib/scope";
import { BOOK_PATH, inr, PRICE } from "@/lib/site";
import { ScopeMiniBar, TONE } from "./ScopeBar";

/*
 * "Fill the 72 hours": a compact checklist of what has to work on day three, and a
 * waterfall of the picks against the two price lines (56 hours: $1,500 and under;
 * 72 hours: $2,000, a full sprint). The result rides into /book (and Cal's form) as
 * ?scope=. The maths is in src/lib/scope.ts.
 */

const VERDICT = {
  room: "Fits one sprint, with room to spare.",
  full: "Fills one sprint. Priced at the top of the range.",
  over: "On the call we cut it to fit, or plan a second sprint.",
} as const;

/** Names short enough for the chart's label column. */
const short = (b: Block) =>
  b.id === "ship" ? "Ship" : b.tone === "plan" ? b.label.replace(/ \(Murmur\)$/, "") : b.label.replace(/, sharing the core$/, "");

const ROW = "h-[30px]";
const MOVE = "transition-transform duration-[var(--slow)] ease-settle";

/** One option as a checklist row: a square box, the name, the hours. Same size picked or not. */
function Row({ choice, on, role, onClick }: { choice: Choice; on: boolean; role: "radio" | "checkbox"; onClick: () => void }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={on}
      onClick={onClick}
      title={choice.note}
      className="flex min-h-11 w-full items-center gap-3 border-b border-dotted border-rule-strong py-2 text-left transition-colors duration-[var(--fast)] last:border-b-0 hover:bg-tint"
    >
      <span
        aria-hidden
        className={cn(
          "grid size-[1.125rem] shrink-0 place-items-center border-2 transition-colors duration-[var(--fast)]",
          on ? "border-route bg-route" : "border-ink-2 bg-transparent",
        )}
      >
        {role === "checkbox" ? (
          <span
            className={cn(
              "block h-[0.5625rem] w-[0.3125rem] -translate-y-px rotate-45 border-b-2 border-r-2 border-on-route transition-opacity duration-[var(--fast)]",
              on ? "opacity-100" : "opacity-0",
            )}
          />
        ) : (
          <span className={cn("block size-1.5 bg-on-route transition-opacity duration-[var(--fast)]", on ? "opacity-100" : "opacity-0")} />
        )}
      </span>
      <span className={cn("t-small min-w-0 flex-1 font-medium leading-[1.2]", on ? "text-ink" : "text-ink-2")}>{choice.label}</span>
      <span className="t-stamp-s shrink-0 text-ink-3">{`${choice.hours}h`}</span>
    </button>
  );
}

function Group({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t-2 border-ink pt-3 first:border-t-0 first:pt-0">
      <legend className="sr-only">{title}</legend>
      <div aria-hidden className="mb-1 flex items-baseline justify-between gap-4">
        <p className="t-h3 text-ink">{title}</p>
        <p className="t-stamp-s shrink-0 whitespace-nowrap text-ink-3">{hint}</p>
      </div>
      {children}
    </fieldset>
  );
}

/** The hours in three fixed cells (a leading 0 stays dim), so 99 to 100 hours never moves anything. */
function Hours({ hours, label }: { hours: number; label?: string }) {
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

/**
 * The picks as a waterfall: one bar per pick, laid end to end along the 72 hours, so a
 * bar's length is its size and where it starts is what came before. The two price lines
 * cross it: at 56 hours ($1,500 and under) and at 72 ($2,000, a full sprint). Past 72
 * the axis stretches and the overflow is hatched. Bars move with transform only.
 */
function Waterfall({ blocks, hours, domain }: { blocks: Block[]; hours: number; domain: number }) {
  const over = hours > CLOCK;
  const at = (h: number) => `${(h / domain) * 100}cqw`;
  const crowded = domain > 150;

  /** The vertical guides in every row's plot: day marks, the price line, the sprint's end. */
  const guides = (
    <>
      {[24, 48].map((h) => (
        <span key={h} className={cn("absolute inset-y-0 left-0 w-px bg-rule", MOVE)} style={{ transform: `translateX(${at(h)})` }} />
      ))}
      <span
        className={cn("absolute inset-y-0 left-0 w-0 border-l-2 border-dashed border-route", MOVE)}
        style={{ transform: `translateX(${at(FLOOR_UP_TO)})` }}
      />
      <span
        className={cn("absolute inset-y-0 left-0 w-0 border-l-2 border-dotted border-ink", MOVE)}
        style={{ transform: `translateX(calc(${at(CLOCK)} - 2px))` }}
      />
    </>
  );

  // Where a bar's hours go: just past its end; inside the bar if that would run off the plot; before the bar if it is too short to hold them.
  const tag = (start: number, w: number) => {
    const end = start + w;
    if (end / domain <= 0.88) return { x: `calc(${at(end)} + 6px)`, tone: "text-ink" };
    if (w / domain >= 0.1) return { x: `calc(${at(end)} - 100% - 6px)`, tone: "text-on-route" };
    return { x: `calc(${at(start)} - 100% - 6px)`, tone: "text-ink" };
  };

  return (
    <div aria-hidden className="select-none">
      {/* Axis labels and the two price lines' names */}
      <div className="flex">
        <div className="w-[6.75rem] shrink-0 sm:w-[9.5rem]" />
        <div className="relative h-[3.25rem] min-w-0 flex-1 [container-type:inline-size]">
          {[0, 24, 48].map((h) => (
            <span
              key={h}
              className="t-stamp-s absolute bottom-0 left-0 whitespace-nowrap text-ink-3 transition-transform duration-[var(--slow)] ease-settle"
              style={{ opacity: crowded && h > 0 ? 0 : 1, transform: `translateX(calc(${at(h)} + ${h === 0 ? 0 : -8}px))` }}
            >
              {h}H
            </span>
          ))}
          <span
            className={cn("t-stamp-s absolute left-0 top-0 whitespace-nowrap text-ink", MOVE)}
            style={{ transform: `translateX(calc(${at(CLOCK)} - 100% - 6px))` }}
          >
            {CLOCK}H · {PRICE.max.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })} full sprint
          </span>
          <span
            className={cn("t-stamp-s absolute left-0 top-[1.1rem] whitespace-nowrap text-route-text", MOVE)}
            style={{ transform: `translateX(calc(${at(FLOOR_UP_TO)} - 100% - 6px))` }}
          >
            {FLOOR_UP_TO}H · {PRICE.min.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })} at or under
          </span>
        </div>
      </div>

      <div className="border-y-2 border-ink">
        {blocks.map((b) => {
          const t = tag(b.start, b.hours);
          return (
            <div key={b.id} className={cn("flex", ROW)} style={{ animation: "rise var(--base) var(--ease-snap) both" }}>
              <p className="flex w-[6.75rem] shrink-0 items-center justify-end pr-3 text-right text-[0.8125rem] font-medium leading-[1.1] text-ink-2 sm:w-[9.5rem]">
                <span className="line-clamp-2">{short(b)}</span>
              </p>
              <div className="relative min-w-0 flex-1 [container-type:inline-size]">
                {guides}
                <span
                  className={cn("absolute inset-y-[5px] left-0 w-full origin-left", MOVE, TONE[b.tone])}
                  style={{ transform: `translateX(${(b.start / domain) * 100}%) scaleX(${b.hours / domain})` }}
                />
                <span
                  className={cn("t-stamp-s absolute left-0 top-1/2 -mt-[0.65em] whitespace-nowrap", MOVE, t.tone)}
                  style={{ transform: `translateX(${t.x})` }}
                >
                  {b.hours}H
                </span>
              </div>
            </div>
          );
        })}

        {/* What is left of the sprint, or what does not fit */}
        <div className={cn("flex border-t border-dotted border-rule-strong", ROW)}>
          <p className="flex w-[6.75rem] shrink-0 items-center justify-end pr-3 text-right text-[0.8125rem] font-medium leading-[1.1] text-ink-2 sm:w-[9.5rem]">
            {over ? "Over" : "Spare"}
          </p>
          <div className="relative min-w-0 flex-1 [container-type:inline-size]">
            {guides}
            {over ? (
              <span
                className="hatch absolute inset-y-[5px] left-0 w-full origin-left border-2 border-route transition-transform duration-[var(--slow)] ease-settle"
                style={{ transform: `translateX(${(CLOCK / domain) * 100}%) scaleX(${(hours - CLOCK) / domain})` }}
              />
            ) : (
              <span
                className="absolute inset-y-[5px] left-0 w-full origin-left border-2 border-dashed border-ink-3 transition-transform duration-[var(--slow)] ease-settle"
                style={{ transform: `translateX(${(hours / domain) * 100}%) scaleX(${(CLOCK - hours) / domain})` }}
              />
            )}
            <span
              className={cn("t-stamp-s absolute left-0 top-1/2 -mt-[0.65em] whitespace-nowrap", MOVE, over ? "bg-surface px-1 text-route-text" : "text-ink-3")}
              style={{ transform: `translateX(calc(${at(over ? hours : CLOCK)} - 100% - 8px))` }}
            >
              {over ? `${hours - CLOCK}H OVER` : `${CLOCK - hours}H SPARE`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ScopeBuilder({ per, aside }: { per?: string; aside?: React.ReactNode }) {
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
  const priceText = `$${q.estimate.toLocaleString("en-US")}`;
  const href = `${BOOK_PATH}?scope=${encodeURIComponent(encodeScope(scope))}`;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-8">
      {/* Phones: the readouts ride under the header while choosing (the chart is further down). */}
      <div
        className="sticky top-[var(--header)] z-10 -mx-[var(--gutter)] border-y-2 border-ink bg-bg px-[var(--gutter)] py-2.5 lg:hidden"
        aria-hidden
      >
        <div className="flex items-baseline justify-between">
          <p className="t-display-m text-ink">
            <Hours hours={q.hours} />
            <span className="t-stamp-s ml-1.5 text-ink-3">/{CLOCK}h</span>
          </p>
          <p className="t-display-m text-ink">
            {q.price ? null : <span className="t-stamp-s mr-1.5 text-ink-3">est.</span>}
            <Readout value={priceText} />
          </p>
        </div>
        <ScopeMiniBar q={q} domain={domain} />
      </div>

      {/* Choices: one bordered checklist */}
      <div className="flex flex-col gap-6 border-2 border-ink bg-surface p-5 sm:p-6 lg:col-span-5 lg:self-start">
        <Group title="What are you building?" hint={`${scope.kinds.length} picked`}>
          <div role="group" aria-label="What are you building?">
            {KINDS.map((k) => {
              const on = scope.kinds.includes(k.id);
              // Always at least one build type: the last one can't be switched off.
              const last = on && scope.kinds.length === 1;
              return (
                <Row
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
        </Group>
        <Group title="What has to work on day three?" hint={`${scope.features.length} picked`}>
          <div role="group" aria-label="What has to work on day three?">
            {FEATURES.map((f) => {
              const on = scope.features.includes(f.id);
              return (
                <Row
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
        </Group>
        <Group title="Where do you start?" hint="Pick one">
          <div role="radiogroup" aria-label="Where do you start?">
            {PLANS.map((p) => (
              <Row key={p.id} choice={p} role="radio" on={scope.plan === p.id} onClick={() => touch({ ...scope, plan: p.id })} />
            ))}
          </div>
        </Group>
      </div>

      {/* The result: the climb, then the price */}
      <div className="lg:col-span-7">
        <div className="cartouche p-5 sm:p-8">
          <div className="flex flex-col gap-1 border-b-2 border-ink pb-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <p className="t-stamp-s text-ink">Your 72 hours, as a climb</p>
            <p className="t-stamp-s text-ink-3">{`${q.hours} of ${CLOCK} hours`}</p>
          </div>

          <div className="mt-4 min-h-[14rem]">
            <Waterfall blocks={q.blocks} hours={q.hours} domain={domain} />
          </div>

          <div className="mt-6 grid gap-5 border-t-2 border-ink pt-6 sm:grid-cols-[1fr_auto] sm:items-end sm:gap-8">
            <div>
              <p className="t-stamp-s text-ink-3">{q.price ? "Price" : "Estimate"}</p>
              <p className="t-numeral mt-1 text-ink">
                <Readout
                  value={priceText}
                  label={q.price ? `${priceText}${per ? ` ${per}` : ""}` : `About ${priceText}, an estimate`}
                />
              </p>
              <p className="t-stamp-s mt-2 h-[2.6em] whitespace-nowrap text-ink-3">
                {q.price ? `${inr(q.price)} in INR` : `≈ ${inr(q.estimate)} in INR`}
                <br />
                {q.price ? (per ?? "") : "More than one sprint"}
              </p>
            </div>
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
          </div>

          <p className="t-body mt-5 min-h-[4.9em] font-medium text-ink sm:min-h-[3.3em]" aria-live="polite">
            {q.over
              ? `Over by ${q.over} hours. Estimate: $${PRICE.max.toLocaleString("en-US")} for the sprint + ${q.over}h at $${HOURLY}/h. `
              : null}
            {VERDICT[q.verdict]} <span className="font-normal text-ink-3">Your choices go with you to the booking form.</span>
          </p>
        </div>
        {aside ? <div className="mt-8">{aside}</div> : null}
      </div>
    </div>
  );
}
