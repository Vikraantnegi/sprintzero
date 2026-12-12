"use client";

import { useMemo, useRef, useState } from "react";
import { Readout } from "@/components/brand/Readout";
import { Cta } from "@/components/site/Cta";
import { scopeProps, track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import {
  CLOCK,
  DEFAULT_SCOPE,
  encodeScope,
  FEATURES,
  FLOOR_UP_TO,
  HOURLY,
  isPreset,
  KINDS,
  PLANS,
  PRESETS,
  quote,
  type Block,
  type Choice,
  type Preset,
  type Scope,
} from "@/lib/scope";
import { BOOK_PATH, inr, PRICE } from "@/lib/site";
import { TONE } from "./ScopeBar";
import { ScopeChips, ScopePreset, ScopeTick } from "./ScopeChips";
import { ScopeEntry, ScopeStrip, useStrip } from "./ScopeReadouts";

/*
 * "Fill the 72 hours": a compact checklist of what has to work on day three, and a
 * waterfall of the picks against the two price lines (56 hours: $1,500 and under;
 * 72 hours: $2,000, a full sprint). The result rides into /book (and Cal's form) as
 * ?scope=. The maths is in src/lib/scope.ts.
 *
 * Desktop (lg+): the checklist on the left, the climb and the rules on the right.
 * Phones and tablets: a result card first (a live price, so it reads as a calculator),
 * then the options as chips with a strip under the header, then the climb and the CTA.
 */

const VERDICT = {
  room: "Fits one sprint, with room to spare.",
  full: "Fills one sprint. Priced at the top of the range.",
  over: "On the call we cut it to fit, or plan a second sprint.",
} as const;

/** Names short enough for the chart's label column. */
const short = (b: Block) =>
  b.id === "ship" ? "Ship" : b.label.replace(/, sharing the core$/, "");

const ROW = "min-h-[30px] max-h-[52px] flex-1";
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
      <ScopeTick on={on} role={role} />
      <span className="t-small min-w-0 flex-1 font-medium leading-[1.2] text-ink">{choice.label}</span>
      <span className="t-stamp shrink-0 text-ink-2">{`${choice.hours}h`}</span>
    </button>
  );
}

function Group({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t-2 border-ink pt-3 first:border-t-0 first:pt-0">
      <legend className="sr-only">{title}</legend>
      <div aria-hidden className="mb-1 flex items-baseline justify-between gap-4">
        <p className="t-h3 text-ink">{title}</p>
        <p className="t-stamp shrink-0 whitespace-nowrap text-ink-2">{hint}</p>
      </div>
      {children}
    </fieldset>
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

  const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  return (
    <div aria-hidden className="flex h-full select-none flex-col">
      {/* Phones: the plot is too narrow to hang the price lines' names on the lines, so they sit in a key. */}
      <div className="mb-3 flex flex-col gap-1 sm:hidden">
        <p className="t-stamp-s flex items-center gap-2 text-route-text">
          <span className="h-3.5 w-0 border-l-2 border-dashed border-route" />
          {FLOOR_UP_TO}H · {usd(PRICE.min)} at or under
        </p>
        <p className="t-stamp-s flex items-center gap-2 text-ink">
          <span className="h-3.5 w-0 border-l-2 border-dotted border-ink" />
          {CLOCK}H · {usd(PRICE.max)} full sprint
        </p>
      </div>
      {/* Axis labels and the two price lines' names */}
      <div className="flex">
        <div className="w-[6.75rem] shrink-0 sm:w-[9.5rem]" />
        <div className="relative h-[1.5rem] min-w-0 flex-1 [container-type:inline-size] sm:h-[3.6rem]">
          {[0, 24, 48].map((h) => (
            <span
              key={h}
              className="t-stamp absolute bottom-0 left-0 whitespace-nowrap text-ink-2 transition-transform duration-[var(--slow)] ease-settle"
              style={{ opacity: crowded && h > 0 ? 0 : 1, transform: `translateX(calc(${at(h)} + ${h === 0 ? 0 : -8}px))` }}
            >
              {h}H
            </span>
          ))}
          <span
            className={cn("t-stamp absolute left-0 top-0 whitespace-nowrap text-ink max-sm:hidden", MOVE)}
            style={{ transform: `translateX(calc(${at(CLOCK)} - 100% - 6px))` }}
          >
            {CLOCK}H · {usd(PRICE.max)} full sprint
          </span>
          <span
            className={cn("t-stamp absolute left-0 top-[1.25rem] whitespace-nowrap text-route-text max-sm:hidden", MOVE)}
            style={{ transform: `translateX(calc(${at(FLOOR_UP_TO)} - 100% - 6px))` }}
          >
            {FLOOR_UP_TO}H · {usd(PRICE.min)} at or under
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col border-y-2 border-ink">
        {blocks.map((b) => {
          const t = tag(b.start, b.hours);
          return (
            <div key={b.id} className={cn("flex", ROW)} style={{ animation: "rise var(--base) var(--ease-snap) both" }}>
              <p className="flex w-[6.75rem] shrink-0 items-center justify-end pr-3 text-right text-[0.875rem] font-semibold leading-[1.1] text-ink sm:w-[9.5rem]">
                <span className="line-clamp-2">{short(b)}</span>
              </p>
              <div className="relative min-w-0 flex-1 [container-type:inline-size]">
                {guides}
                <span
                  className={cn("absolute top-1/2 left-0 h-5 w-full -translate-y-1/2 origin-left", MOVE, TONE[b.tone])}
                  style={{ transform: `translateX(${(b.start / domain) * 100}%) scaleX(${b.hours / domain})` }}
                />
                <span
                  className={cn("absolute left-0 top-1/2 -mt-[0.55em] whitespace-nowrap font-display text-[1.0625rem] font-[700] leading-none tracking-[0.04em]", MOVE, t.tone)}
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
          <p className="flex w-[6.75rem] shrink-0 items-center justify-end pr-3 text-right text-[0.875rem] font-semibold leading-[1.1] text-ink sm:w-[9.5rem]">
            {over ? "Over" : "Spare"}
          </p>
          <div className="relative min-w-0 flex-1 [container-type:inline-size]">
            {guides}
            {over ? (
              <span
                className="hatch absolute top-1/2 left-0 h-5 w-full -translate-y-1/2 origin-left border-2 border-route transition-transform duration-[var(--slow)] ease-settle"
                style={{ transform: `translateX(${(CLOCK / domain) * 100}%) scaleX(${(hours - CLOCK) / domain})` }}
              />
            ) : (
              <span
                className="absolute top-1/2 left-0 h-5 w-full -translate-y-1/2 origin-left border-2 border-dashed border-ink-3 transition-transform duration-[var(--slow)] ease-settle"
                style={{ transform: `translateX(${(hours / domain) * 100}%) scaleX(${(CLOCK - hours) / domain})` }}
              />
            )}
            <span
              className={cn("absolute left-0 top-1/2 -mt-[0.55em] whitespace-nowrap font-display text-[1.0625rem] font-[700] leading-none tracking-[0.04em]", MOVE, over ? "bg-surface px-1 text-route-text" : "text-ink-2")}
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
  // Any preset tapped in this visit to the builder, even if the picks were edited after.
  const [presetTapped, setPresetTapped] = useState(false);
  // The picks from just before a preset was tapped on, so a second tap gives them back. Any edit by hand clears it.
  const [beforePreset, setBeforePreset] = useState<Scope | null>(null);
  const q = useMemo(() => quote(scope), [scope]);
  const entryRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const strip = useStrip(entryRef, chipsRef, resultRef);

  const touch = (next: Scope, change: { group: "kind" | "feature" | "plan"; option: string; on: boolean }) => {
    if (!started) {
      setStarted(true);
      track.scopeStarted(next.kinds.join(","));
    }
    track.scopeOptionToggled({ ...change, hours: quote(next).hours });
    setBeforePreset(null);
    setScope(next);
  };

  /** The three ways to change the scope, shared by the desktop checklist and the phone chips. */
  const toggleKind = (id: string) => {
    const on = scope.kinds.includes(id);
    // Always at least one build type: the last one can't be switched off.
    if (on && scope.kinds.length === 1) return;
    touch({ ...scope, kinds: on ? scope.kinds.filter((x) => x !== id) : [...scope.kinds, id] }, { group: "kind", option: id, on: !on });
  };
  const toggleFeature = (id: string) => {
    const on = scope.features.includes(id);
    touch({ ...scope, features: on ? scope.features.filter((x) => x !== id) : [...scope.features, id] }, { group: "feature", option: id, on: !on });
  };
  const pickPlan = (id: string) => touch({ ...scope, plan: id }, { group: "plan", option: id, on: true });
  /**
   * A preset is a toggle. Tapped on, it fills every pick at once and keeps the picks it replaced; tapped
   * off, it gives those picks back (or the builder's default if there are none, say after an edit by hand
   * that landed on the preset's picks). The click is also logged as button_clicked by its label.
   */
  const pickPreset = (p: Preset) => {
    const wasOn = isPreset(scope, p);
    const back = beforePreset ?? DEFAULT_SCOPE;
    // Off with nothing different to go back to: leave the picks as they are.
    if (wasOn && isPreset(back, p)) return;
    const next = wasOn
      ? { kinds: [...back.kinds], features: [...back.features], plan: back.plan }
      : { kinds: [...p.scope.kinds], features: [...p.scope.features], plan: p.scope.plan };
    if (!started) {
      setStarted(true);
      track.scopeStarted(next.kinds.join(","));
    }
    const nq = quote(next);
    track.scopePresetPicked({ preset: p.id, hours: nq.hours, price: nq.price, was_on: wasOn });
    setPresetTapped(true);
    setBeforePreset(wasOn ? null : scope);
    setScope(next);
  };

  /** The strip's price: down to the climb, the price and the CTA (focus follows for keyboards). */
  const jump = () => {
    const el = resultRef.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    el.focus({ preventScroll: true });
  };

  const domain = Math.max(CLOCK, q.hours);
  const priceText = `$${q.estimate.toLocaleString("en-US")}`;
  const href = `${BOOK_PATH}?scope=${encodeURIComponent(encodeScope(scope))}`;

  return (
    <div className="grid gap-y-6 lg:grid-cols-12 lg:gap-x-8">
      {/* Phones and tablets: the result first, so the builder reads as a calculator from the start. */}
      <ScopeEntry ref={entryRef} q={q} domain={domain} priceText={priceText} per={per} />
      <ScopeStrip q={q} domain={domain} priceText={priceText} show={strip} onJump={jump} />
      <ScopeChips ref={chipsRef} scope={scope} onKind={toggleKind} onFeature={toggleFeature} onPlan={pickPlan} onPreset={pickPreset} />

      {/* Desktop: one bordered checklist */}
      <div className="hidden flex-col gap-6 border-2 border-ink bg-surface p-6 lg:col-span-5 lg:flex">
        <div className="flex flex-col gap-1.5">
          {PRESETS.map((p) => (
            <ScopePreset key={p.id} preset={p} scope={scope} onPick={pickPreset} />
          ))}
        </div>
        <Group title="What are you building?" hint={`${scope.kinds.length} picked`}>
          <div role="group" aria-label="What are you building?">
            {KINDS.map((k) => (
              <Row key={k.id} choice={k} role="checkbox" on={scope.kinds.includes(k.id)} onClick={() => toggleKind(k.id)} />
            ))}
          </div>
        </Group>
        <Group title="What has to work on day three?" hint={`${scope.features.length} picked`}>
          <div role="group" aria-label="What has to work on day three?">
            {FEATURES.map((f) => (
              <Row key={f.id} choice={f} role="checkbox" on={scope.features.includes(f.id)} onClick={() => toggleFeature(f.id)} />
            ))}
          </div>
        </Group>
        <Group title="Where do you start?" hint="Pick one">
          <div role="radiogroup" aria-label="Where do you start?">
            {PLANS.map((p) => (
              <Row key={p.id} choice={p} role="radio" on={scope.plan === p.id} onClick={() => pickPlan(p.id)} />
            ))}
          </div>
        </Group>
      </div>

      {/* The result: the climb, then the price */}
      <div className="flex flex-col gap-4 lg:col-span-7 lg:gap-8">
        <div
          ref={resultRef}
          id="scope-result"
          tabIndex={-1}
          className="cartouche flex flex-col p-5 sm:p-8 lg:flex-1"
        >
          <div className="flex flex-col gap-1 border-b-2 border-ink pb-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <p className="t-stamp text-ink">Your 72 hours, as a climb</p>
            <p className="t-stamp text-ink-2">{`${q.hours} of ${CLOCK} hours`}</p>
          </div>

          <div className="mt-4 flex min-h-[14rem] flex-1 flex-col">
            <Waterfall blocks={q.blocks} hours={q.hours} domain={domain} />
          </div>

          {/* Phones: the price was already big in the entry card, so here it shares a row with the INR line. */}
          <div className="mt-6 grid gap-5 border-t-2 border-ink pt-6 max-sm:mt-5 max-sm:gap-4 max-sm:pt-5 sm:grid-cols-[1fr_auto] sm:items-end sm:gap-8">
            <div className="max-sm:grid max-sm:grid-cols-[auto_1fr] max-sm:items-end max-sm:gap-x-4">
              <p className="t-stamp-s text-ink-3 max-sm:col-span-2">{q.price ? "Price" : "Estimate"}</p>
              <p className="t-numeral mt-1 text-ink max-sm:text-[2.75rem]">
                <Readout
                  value={priceText}
                  label={q.price ? `${priceText}${per ? ` ${per}` : ""}` : `About ${priceText}, an estimate`}
                />
              </p>
              <p className="t-stamp-s mt-2 h-[2.6em] whitespace-nowrap text-ink-3 max-sm:mb-[0.1em] max-sm:mt-0">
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
              onBeforeNavigate={() => {
                const sp = scopeProps(scope);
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
                  from_preset: sp.from_preset,
                  preset: sp.preset,
                  preset_tapped: presetTapped,
                });
              }}
            />
          </div>

          <p className="t-body mt-5 min-h-[4.9em] font-medium text-ink sm:min-h-[3.3em]" aria-live="polite">
            {q.over
              ? `Over by ${q.over} hours. Estimate: $${PRICE.max.toLocaleString("en-US")} for the sprint + ${q.over}h at $${HOURLY}/h. `
              : null}
            {VERDICT[q.verdict]} <span className="font-normal text-ink-3">Your choices go with you to the booking form.</span>
          </p>
        </div>
        {aside}
      </div>
    </div>
  );
}
