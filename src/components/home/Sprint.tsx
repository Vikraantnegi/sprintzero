"use client";

import { useEffect, useMemo, useState } from "react";
import { Readout } from "@/components/brand/Readout";
import { Cta } from "@/components/site/Cta";
import { MurmurLink } from "@/components/site/Links";
import { Rich } from "@/components/site/Rich";
import { Section } from "@/components/site/Section";
import { sprint, type SprintStep } from "@/lib/content";
import { cn } from "@/lib/cn";
import { contourRings, through, type Pt } from "./gapSprintArt";

const HOURS = 72;

/** Hours on the clock while a step is being read. */
function hoursFor(step: SprintStep, groupIndex: number) {
  if (step.span) return step.span[1];
  return groupIndex === 0 ? 0 : HOURS;
}

/* ---------- the survey sheet: a mountain, a dotted approach, one red route ---------- */

const MAP_W = 500;
const MAP_H = 560;
const SUMMIT: Pt = [396, 98];

/** Where each step's pin sits on the sheet, and which side its label goes. */
const PINS: Record<string, { at: Pt; left?: boolean }> = {
  call: { at: [56, 522] },
  plan: { at: [90, 485] },
  scope: { at: [126, 447] },
  start: { at: [190, 392] },
  foundations: { at: [272, 352] },
  build: { at: [322, 262], left: true },
  ship: { at: [364, 178], left: true },
  handover: { at: SUMMIT, left: true },
  support: { at: [452, 292], left: true },
};

/** A point halfway between two pins, pushed sideways so the route switches back. */
function bend(a: Pt, b: Pt, m: number): Pt {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  return [(a[0] + b[0]) / 2 + (-dy / l) * m, (a[1] + b[1]) / 2 + (dx / l) * m];
}

const P = (id: string) => PINS[id].at;
const APPROACH = through([
  [22, 548],
  P("call"),
  bend(P("call"), P("plan"), 8),
  P("plan"),
  bend(P("plan"), P("scope"), -8),
  P("scope"),
  bend(P("scope"), P("start"), 8),
  P("start"),
]);
const ROUTE = through([
  P("start"),
  bend(P("start"), P("foundations"), 18),
  P("foundations"),
  bend(P("foundations"), P("build"), -20),
  P("build"),
  bend(P("build"), P("ship"), 16),
  P("ship"),
  bend(P("ship"), P("handover"), -14),
  P("handover"),
]);
const SUPPORT = `M${P("handover")[0]} ${P("handover")[1]}L${P("support")[0]} ${P("support")[1]}`;

// Static: built once, so the map never repaints its contours when the active step changes.
const RINGS = (
  <g fill="none" strokeLinejoin="round" strokeLinecap="round">
    {contourRings({ cx: SUMMIT[0], cy: SUMMIT[1] + 10, r0: 10, r1: 560, count: 30, rx: 1.12, lean: [-0.14, 0.2], seed: 11, box: [0, 0, MAP_W, MAP_H] }).map((r, i) => (
      <path
        key={i}
        d={r.d}
        stroke={r.tier === 2 ? "var(--idx)" : "var(--cont)"}
        strokeWidth={r.tier === 2 ? 2.2 : r.tier === 1 ? 1.5 : 1}
        strokeOpacity={r.tier === 2 ? 1 : 0.8}
      />
    ))}
  </g>
);

const HALO = "[paint-order:stroke] stroke-bg [stroke-linejoin:round] stroke-[5px]";

type StepRow = SprintStep & { gi: number };

function SprintMap({ steps, activeIdx, focusId }: { steps: StepRow[]; activeIdx: number; focusId: string }) {
  return (
    <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden className="block h-auto w-full">
      {RINGS}
      <path d={APPROACH} fill="none" stroke="var(--ink-2)" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="1 9" />
      <path d={SUPPORT} fill="none" stroke="var(--ink)" strokeWidth={2} strokeLinecap="round" strokeDasharray="2 7" />
      <path className="draw" pathLength={1} d={ROUTE} fill="none" stroke="var(--route)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      {steps.map((s, i) => {
        const pin = PINS[s.id];
        if (!pin) return null;
        const [x, y] = pin.at;
        const reached = i <= activeIdx;
        const on = focusId === s.id;
        const tx = pin.left ? x - 24 : x + 24;
        const anchor = pin.left ? "end" : "start";
        return (
          <g key={s.id}>
            {on ? <rect x={x - 21} y={y - 21} width={42} height={42} fill="none" stroke="var(--ink)" strokeWidth={2} /> : null}
            <rect x={x - 14} y={y - 14} width={28} height={28} fill={reached ? "var(--route)" : "var(--bg)"} stroke="var(--route)" strokeWidth={2.5} />
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              className="font-display text-[19px] font-[800]"
              fill={reached ? "var(--on-route)" : "var(--route-text)"}
            >
              {i + 1}
            </text>
            <text x={tx} y={y - 1} textAnchor={anchor} className={cn("font-display text-[19px] font-[700] uppercase tracking-[0.06em] fill-ink", HALO)}>
              {s.title}
            </text>
            <text x={tx} y={y + 16} textAnchor={anchor} className={cn("font-mono text-[14px] uppercase tracking-[0.04em] fill-ink-2", HALO)}>
              {s.stamp}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Sprint() {
  const steps = useMemo(
    () => sprint.groups.flatMap((g, gi) => g.steps.map((s) => ({ ...s, gi }) as StepRow)),
    [],
  );
  const [active, setActive] = useState(steps[0].id);
  const [hover, setHover] = useState<string | null>(null);

  const activeIdx = Math.max(0, steps.findIndex((s) => s.id === active));
  const activeStep = steps[activeIdx];
  const focusId = hover ?? active;
  const hours = hoursFor(activeStep, activeStep.gi);

  useEffect(() => {
    const rows = [...document.querySelectorAll<HTMLElement>("[data-step]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const id = (e.target as HTMLElement).dataset.step!;
          if (steps.some((s) => s.id === id)) setActive(id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, [steps]);

  return (
    <Section id="sprint" stamp={sprint.stamp} sheet="Sheet 03" tone="sunk">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
        <h2 data-reveal className="t-display-l lg:col-span-7">
          {sprint.title}
        </h2>
        <p data-reveal className="t-body-l text-ink-2 lg:col-span-5">
          <Rich text={sprint.intro} />
        </p>
      </div>

      <div className="mt-[clamp(36px,5vw,64px)] grid gap-12 lg:grid-cols-12 lg:gap-8">
        {/* Desktop: the survey sheet stays put while the steps scroll past it. */}
        <div className="hidden lg:col-span-6 lg:block xl:col-span-5">
          <div className="sticky top-[calc(var(--header)+24px)]">
            <div data-reveal className="relative overflow-hidden border-2 border-ink bg-bg">
              <SprintMap steps={steps} activeIdx={activeIdx} focusId={focusId} />
            </div>
            <div aria-hidden className="mt-4 grid grid-cols-[auto_1fr] items-end gap-6 border-t-2 border-ink pt-3">
              <div>
                <p className="t-stamp-s text-ink-3">On the clock</p>
                <p className="mt-1 flex w-[3.4ch] items-baseline font-display text-[3.5rem] font-[800] leading-[0.9] tabular-nums">
                  <Readout value={String(hours).padStart(2, "0")} />
                  <span className="ml-1 text-[1.75rem] text-ink-3">h</span>
                </p>
              </div>
              <div className="h-16 min-w-0">
                <p className="t-stamp-s text-route-text">{activeStep.stamp}</p>
                <p className="t-h3 mt-1 text-ink">{activeStep.title}</p>
              </div>
            </div>
          </div>
        </div>

        {/* The steps, as pins along a vertical route. */}
        <div className="lg:col-span-6 xl:col-span-7">
          {sprint.groups.map((g, gi) => (
            <div key={g.label} data-reveal className={cn(gi > 0 && "mt-12")}>
              <p className="t-stamp-s mb-6 border-t-2 border-ink pt-3 text-ink-3">{g.label}</p>
              <ol>
                {g.steps.map((s, si) => {
                  const idx = steps.findIndex((x) => x.id === s.id);
                  const last = si === g.steps.length - 1;
                  const reached = idx <= activeIdx;
                  const on = focusId === s.id;
                  return (
                    <li
                      key={s.id}
                      data-step={s.id}
                      onPointerEnter={() => setHover(s.id)}
                      onPointerLeave={() => setHover(null)}
                      className="grid grid-cols-[2.5rem_1fr] gap-x-4 sm:gap-x-6"
                    >
                      <div className="relative">
                        {!last ? (
                          <>
                            <span aria-hidden className="absolute bottom-0 left-1/2 top-10 w-[3px] -translate-x-1/2 bg-rule-strong" />
                            <span
                              aria-hidden
                              className={cn(
                                "absolute bottom-0 left-1/2 top-10 w-[3px] -translate-x-1/2 bg-route transition-opacity duration-[var(--base)]",
                                idx < activeIdx ? "opacity-100" : "opacity-0",
                              )}
                            />
                          </>
                        ) : null}
                        <span
                          aria-hidden
                          className={cn(
                            "relative z-10 grid size-10 place-items-center border-2 border-route font-display text-[1.25rem] font-[800] leading-none transition-colors duration-[var(--fast)]",
                            reached ? "bg-route text-on-route" : "bg-bg text-route-text",
                            on && "outline outline-2 outline-offset-[3px] outline-ink",
                          )}
                        >
                          {idx + 1}
                        </span>
                      </div>
                      <div className={cn("pt-1", last ? "pb-2" : "pb-10")}>
                        <p className={cn("t-stamp transition-colors duration-[var(--fast)]", active === s.id ? "text-route-text" : "text-ink-3")}>{s.stamp}</p>
                        <h3 className="t-h3 mt-1 text-ink">{s.title}</h3>
                        <p className="t-body mt-2 max-w-xl text-ink-2">{s.body}</p>
                        {s.murmur ? (
                          <MurmurLink location="sprint" className="t-small mt-3">
                            What Murmur makes
                          </MurmurLink>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
          <div className="mt-12">
            <Cta location="sprint" />
          </div>
        </div>
      </div>
    </Section>
  );
}
