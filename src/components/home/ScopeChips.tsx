"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { DEFAULT_SCOPE, FEATURES, isPreset, KINDS, PLANS, PRESETS, quote, type Choice, type Preset, type Scope } from "@/lib/scope";

/**
 * Phones and tablets (below lg): the same three questions as the desktop checklist, as
 * square toggle chips in a wrapping grid (two across on a phone, three or four on a
 * tablet). Every chip keeps its hours. On a phone the features fold after the first
 * six; a picked feature always stays in view.
 */

/** How many features a phone shows before "Show all". */
const SHOWN = 6;

/** The square tick box, shared with the desktop checklist rows. Same size picked or not. */
export function ScopeTick({ on, role }: { on: boolean; role: "radio" | "checkbox" }) {
  return (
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
  );
}

/**
 * A one-tap preset, shared by the desktop checklist and the phone chips: it fills every pick at once
 * (the picks stay editable) and shows as picked while the scope still matches it exactly. Tapping it
 * while picked turns it off and gives back the picks from before (ScopeBuilder's pickPreset).
 */
export function ScopePreset({ preset, scope, onPick }: { preset: Preset; scope: Scope; onPick: (p: Preset) => void }) {
  const on = isPreset(scope, preset);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onPick(preset)}
      data-track-label={`Preset: ${preset.label}`}
      className={cn(
        "flex min-h-11 w-full items-center gap-3 border-2 px-3 py-2 text-left transition-colors duration-[var(--fast)]",
        on ? "border-route bg-tint" : "border-dashed border-ink-2 hover:bg-tint",
      )}
    >
      <ScopeTick on={on} role="checkbox" />
      <span className="min-w-0 flex-1">
        <span className="block text-[0.9375rem] font-medium leading-[1.2] text-ink">{preset.label}</span>
        <span className="t-small mt-0.5 block text-ink-3">{preset.note}</span>
      </span>
      <span className="t-stamp shrink-0 text-ink-2">{`${quote(preset.scope).hours}h`}</span>
    </button>
  );
}

function Chip({
  choice,
  on,
  role,
  onClick,
  folded,
}: {
  choice: Choice;
  on: boolean;
  role: "radio" | "checkbox";
  onClick: () => void;
  folded?: boolean;
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={on}
      onClick={onClick}
      title={choice.note}
      data-track-label={`${choice.label} ${choice.hours}h`}
      className={cn(
        "flex min-h-[3.25rem] min-w-0 items-center gap-2 border-2 py-2 pl-2.5 pr-2 text-left transition-colors duration-[var(--fast)]",
        on ? "border-route bg-tint" : "border-ink bg-surface hover:bg-tint",
        folded && "max-sm:hidden",
      )}
    >
      <ScopeTick on={on} role={role} />
      <span className="min-w-0 flex-1 text-[0.9375rem] font-medium leading-[1.2] text-ink">{choice.label}</span>
      <span className={cn("t-stamp shrink-0 transition-colors duration-[var(--fast)]", on ? "text-ink" : "text-ink-2")}>
        {`${choice.hours}h`}
      </span>
    </button>
  );
}

const GRID = "grid grid-cols-2 gap-1.5 sm:grid-cols-3 min-[56rem]:grid-cols-4";

function Group({ step, title, hint, children }: { step: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{title}</legend>
      <div aria-hidden className="mb-2.5 flex items-baseline gap-2.5 border-t-2 border-ink pt-2.5">
        <p className="t-stamp-s text-route-text">{step}</p>
        <p className="min-w-0 flex-1 font-display text-[1.3125rem] font-[700] uppercase leading-[1.05] tracking-[0.01em] text-ink">{title}</p>
        {hint ? <p className="t-stamp-s shrink-0 whitespace-nowrap text-ink-3">{hint}</p> : null}
      </div>
      {children}
    </fieldset>
  );
}

export function ScopeChips({
  scope,
  onKind,
  onFeature,
  onPlan,
  onPreset,
  ref,
}: {
  scope: Scope;
  onKind: (id: string) => void;
  onFeature: (id: string) => void;
  onPlan: (id: string) => void;
  onPreset: (p: Preset) => void;
  ref?: React.Ref<HTMLDivElement>;
}) {
  const featuresId = useId();
  const [open, setOpen] = useState(false);
  // What stays in view while folded: picks are only ever made in view, so this changes only when the list folds.
  const [keep, setKeep] = useState<string[]>(DEFAULT_SCOPE.features);
  const folded = FEATURES.filter((f, i) => i >= SHOWN && !keep.includes(f.id)).length;

  return (
    <div ref={ref} className="flex flex-col gap-6 lg:hidden">
      <div className="flex flex-col gap-1.5">
        {PRESETS.map((p) => (
          <ScopePreset key={p.id} preset={p} scope={scope} onPick={onPreset} />
        ))}
      </div>

      <Group step="01" title="What are you building?">
        <div role="group" aria-label="What are you building?" className={GRID}>
          {KINDS.map((k) => (
            <Chip key={k.id} choice={k} role="checkbox" on={scope.kinds.includes(k.id)} onClick={() => onKind(k.id)} />
          ))}
        </div>
      </Group>

      <Group step="02" title="What has to work on day three?">
        <div id={featuresId} role="group" aria-label="What has to work on day three?" className={GRID}>
          {FEATURES.map((f, i) => (
            <Chip
              key={f.id}
              choice={f}
              role="checkbox"
              on={scope.features.includes(f.id)}
              onClick={() => onFeature(f.id)}
              folded={!open && i >= SHOWN && !keep.includes(f.id)}
            />
          ))}
        </div>
        {folded > 0 || open ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={featuresId}
            data-track-label={open ? "Show fewer features" : "Show all features"}
            onClick={() => {
              if (open) setKeep(scope.features);
              setOpen(!open);
            }}
            className="mt-1.5 flex min-h-11 w-full items-center justify-between gap-3 border-2 border-dashed border-ink-2 px-3 text-left transition-colors duration-[var(--fast)] hover:bg-tint sm:hidden"
          >
            <span className="t-stamp text-ink">{open ? "Show fewer" : `Show all ${FEATURES.length}`}</span>
            <span aria-hidden className="t-stamp text-ink-2">
              {open ? "−" : `+${folded}`}
            </span>
          </button>
        ) : null}
      </Group>

      <Group step="03" title="Where do you start?" hint="Pick one">
        <div role="radiogroup" aria-label="Where do you start?" className="grid grid-cols-2 gap-1.5">
          {PLANS.map((p) => (
            <Chip key={p.id} choice={p} role="radio" on={scope.plan === p.id} onClick={() => onPlan(p.id)} />
          ))}
        </div>
      </Group>
    </div>
  );
}
