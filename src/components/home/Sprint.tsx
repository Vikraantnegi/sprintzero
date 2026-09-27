"use client";

import { useEffect, useMemo, useState } from "react";
import { Cta } from "@/components/site/Cta";
import { MurmurLink } from "@/components/site/Links";
import { Section } from "@/components/site/Section";
import { sprint, type SprintStep } from "@/lib/content";
import { cn } from "@/lib/cn";

const HOURS = 72;
type Fill = { from: number; to: number };

/** Hours lit on the ruler while a step is being read. */
function hoursFor(step: SprintStep, groupIndex: number) {
  if (step.span) return step.span[1];
  return groupIndex === 0 ? 0 : HOURS;
}

/**
 * The 72-hour ruler. Ticks between the previous fill and the new one light
 * one at a time (12ms apart), so the clock visibly runs forward. The hover
 * band is a full-height element moved with transform only.
 */
function Ruler({
  fill,
  band,
  orientation,
}: {
  fill: Fill;
  band: [number, number] | null;
  orientation: "vertical" | "horizontal";
}) {
  const vertical = orientation === "vertical";
  return (
    <div className={cn("relative", vertical ? "h-full w-12" : "h-7 w-full")}>
      {band ? (
        <span
          aria-hidden
          className={cn(
            "absolute bg-signal-wash transition-transform duration-[var(--base)] ease-snap",
            vertical ? "inset-x-0 top-0 h-full origin-top" : "inset-y-0 left-0 w-full origin-left",
          )}
          style={{
            transform: vertical
              ? `translateY(${(band[0] / HOURS) * 100}%) scaleY(${Math.max(1, band[1] - band[0]) / HOURS})`
              : `translateX(${(band[0] / HOURS) * 100}%) scaleX(${Math.max(1, band[1] - band[0]) / HOURS})`,
          }}
        />
      ) : null}
      <div className={cn("relative flex size-full justify-between", vertical ? "flex-col items-start" : "flex-row items-end")}>
        {Array.from({ length: HOURS + 1 }, (_, h) => {
          const lit = h <= fill.to;
          const rising = h > fill.from && h <= fill.to;
          const size = h % 24 === 0 ? "full" : h % 6 === 0 ? "mid" : "short";
          return (
            <span
              key={h}
              aria-hidden
              className={cn(
                "block shrink-0 transition-colors duration-[1ms]",
                vertical ? "h-px" : "w-px",
                vertical && (size === "full" ? "w-12" : size === "mid" ? "w-7" : "w-4"),
                !vertical && (size === "full" ? "h-7" : size === "mid" ? "h-4" : "h-2.5"),
                h === 0 ? "bg-signal" : lit ? "bg-ink" : "bg-rule-strong",
              )}
              style={{ transitionDelay: rising ? `${(h - fill.from) * 12}ms` : "0ms" }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function Sprint() {
  const steps = useMemo(
    () => sprint.groups.flatMap((g, gi) => g.steps.map((s) => ({ ...s, gi }) as SprintStep & { gi: number })),
    [],
  );
  const [active, setActive] = useState(steps[0].id);
  const [hover, setHover] = useState<string | null>(null);
  const [fill, setFill] = useState<Fill>({ from: 0, to: 0 });

  const activeStep = steps.find((s) => s.id === active) ?? steps[0];
  const hoverStep = hover ? steps.find((s) => s.id === hover) : null;
  const band = hoverStep?.span ?? null;

  useEffect(() => {
    const rows = [...document.querySelectorAll<HTMLElement>("[data-step]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const id = (e.target as HTMLElement).dataset.step!;
          const step = steps.find((s) => s.id === id);
          if (!step) continue;
          setActive(id);
          setFill((f) => ({ from: f.to, to: hoursFor(step, step.gi) }));
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, [steps]);

  const readout = activeStep.span ? `${fill.to}` : activeStep.gi === 0 ? "00" : "72";

  return (
    <Section id="sprint" stamp={sprint.stamp}>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        {/* Left: title, then the sticky clock (desktop). */}
        <div className="lg:col-span-5">
          <h2 data-reveal className="t-display-l">
            {sprint.title}
          </h2>
          <p data-reveal className="t-body-l mt-6 max-w-md text-ink-2">
            {sprint.intro}
          </p>

          <div className="sticky top-[calc(var(--header)+40px)] mt-12 hidden h-[min(440px,56svh)] gap-8 lg:flex">
            <Ruler fill={fill} band={band} orientation="vertical" />
            <div className="flex h-full flex-col justify-between py-1">
              <div>
                <p className="t-stamp-s text-ink-3">On the clock</p>
                <p className="t-numeral mt-2 w-[3.2ch] text-ink" aria-hidden>
                  {readout.padStart(2, "0")}
                  <span className="t-display-m ml-1 text-ink-3">h</span>
                </p>
              </div>
              <div className="h-16">
                <p className="t-stamp-s text-signal-text">{activeStep.stamp}</p>
                <p className="t-h3 mt-1 text-ink">{activeStep.title}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile: the same clock as a sticky strip. */}
        <div className="sticky top-[var(--header)] z-10 -mx-[var(--gutter)] border-y border-rule-strong bg-bg px-[var(--gutter)] py-3 lg:hidden">
          {/* Fixed columns: changing labels never move each other. */}
          <div className="mb-2 grid grid-cols-[6.5rem_1fr] items-baseline gap-3">
            <p className="t-stamp-s truncate text-signal-text">{activeStep.stamp}</p>
            <p className="t-stamp-s truncate text-ink-2">{activeStep.title}</p>
          </div>
          <Ruler fill={fill} band={null} orientation="horizontal" />
        </div>

        {/* Right: the steps. */}
        <div className="lg:col-span-7 lg:pt-2">
          {sprint.groups.map((g, gi) => (
            <div key={g.label} className={cn(gi > 0 && "mt-14")}>
              <p className="t-stamp-s mb-3 text-ink-3">{g.label}</p>
              <ol className="border-t border-rule-strong">
                {g.steps.map((s) => (
                  <li
                    key={s.id}
                    data-step={s.id}
                    onPointerEnter={() => setHover(s.id)}
                    onPointerLeave={() => setHover(null)}
                    className={cn(
                      "grid gap-2 border-b border-rule py-6 transition-colors duration-[var(--fast)] sm:grid-cols-[8.5rem_1fr] sm:gap-6 sm:px-3",
                      (hover === s.id || active === s.id) && "bg-signal-wash",
                    )}
                  >
                    <p className={cn("t-stamp pt-1", active === s.id ? "text-signal-text" : "text-ink-3")}>{s.stamp}</p>
                    <div>
                      <h3 className="t-h3 text-ink">{s.title}</h3>
                      <p className="t-body mt-2 max-w-xl text-ink-2">{s.body}</p>
                      {s.murmur ? (
                        <MurmurLink location="sprint" className="t-small mt-3">
                          What Murmur makes
                        </MurmurLink>
                      ) : null}
                    </div>
                  </li>
                ))}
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
