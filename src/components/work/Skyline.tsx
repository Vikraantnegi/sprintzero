import { cn } from "@/lib/cn";

export type Ascent = { id: string; n: string; name: string; time: string; days: number | null };

const DAYS_PER: Record<string, number> = { hour: 1 / 24, hours: 1 / 24, day: 1, days: 1, week: 7, weeks: 7 };

/**
 * "3 days" becomes 3, "36 hours" 1.5 and "1 week" 7 (calendar days). Anything
 * that is not exactly a count and a unit returns null: a time is never guessed.
 */
export function parseDays(time: string): number | null {
  const m = /^(\d+(?:\.\d+)?)\s*(hours?|days?|weeks?)$/i.exec(time.trim());
  if (!m) return null;
  const n = Number(m[1]);
  const unit = DAYS_PER[m[2].toLowerCase()];
  return n > 0 && unit ? n * unit : null;
}

/** The 72-hour sprint, in days. */
const SPRINT_DAYS = 3;
/** Canvas height: the tallest peak (or the sprint line, if higher) fills it. */
const H = 240;
/**
 * Canvas width per peak, one per breakpoint, so the range keeps its
 * proportions and stays a low strip above the cards: wide and flat on a
 * desktop, narrower on a tablet and a phone.
 */
const CANVAS = [
  { w: 150, stroke: 3.2, className: "md:hidden" },
  { w: 300, stroke: 2.8, className: "max-md:hidden lg:hidden" },
  { w: 380, stroke: 2.8, className: "max-lg:hidden" },
] as const;

const r1 = (n: number) => Math.round(n * 10) / 10;

/**
 * One peak's outline from foot to foot. The feet reach a little into the
 * neighbours, so it reads as a range; the two outer feet stop at the edge.
 */
function ridge(w: number, hh: number, first: boolean, last: boolean): [number, number][] {
  const profile: [number, number][] = [
    [first ? 0 : -0.085, 0],
    [0.275, 0.5],
    [0.39, 0.44],
    [0.5, 1],
    [0.64, 0.42],
    [0.75, 0.5],
    [last ? 1 : 1.085, 0],
  ];
  return profile.map(([x, k]) => [r1(x * w), r1(H - k * hh)]);
}

function Peak({ w, hh, i, n, stroke, on, className }: { w: number; hh: number; i: number; n: number; stroke: number; on: boolean; className: string }) {
  const d = ridge(w, hh, i === 0, i === n - 1)
    .map(([x, y], k) => `${k ? "L" : "M"}${x} ${y}`)
    .join("");
  const cx = w / 2;
  const top = H - hh;
  return (
    <svg viewBox={`0 0 ${w} ${H}`} aria-hidden className={cn("block h-auto w-full overflow-visible", className)}>
      <path d={`${d}Z`} className={cn("transition-colors duration-[var(--fast)]", on ? "fill-route/15" : "fill-cont/20")} />
      <path
        d={d}
        pathLength={1}
        className={cn("draw fill-none transition-colors duration-[var(--fast)]", on ? "stroke-route" : "stroke-ink")}
        strokeWidth={stroke}
        strokeLinejoin="round"
        style={{ "--draw-i": i } as React.CSSProperties}
      />
      <path d={`M${r1(cx - 7)} ${r1(top - 5)}L${r1(cx + 7)} ${r1(top - 5)}L${cx} ${r1(top - 17)}Z`} className="fill-route" />
    </svg>
  );
}

/**
 * The builds as a range: one peak each, as high as the first working version
 * took long, with the 72-hour sprint drawn as a dashed line across it. If any
 * time cannot be read as a count and a unit, every peak is the same height
 * and there is no line; the times still show as written.
 *
 * Given `onSelect`, the range is the navigator for the cards below it: each
 * peak is a button, and the `active` one is drawn in route red with a bar on
 * the baseline. Colour and opacity only; nothing moves.
 */
export function Skyline({
  items,
  active = null,
  onSelect,
  controls,
}: {
  items: Ascent[];
  active?: string | null;
  onSelect?: (id: string) => void;
  /** The id of the element the peaks scroll (the card track). */
  controls?: string;
}) {
  const measured = items.every((a) => a.days !== null);
  const ordered = measured ? [...items].sort((a, b) => (a.days ?? 0) - (b.days ?? 0)) : items;
  const scale = measured ? Math.max(SPRINT_DAYS, ...items.map((a) => a.days ?? 0)) : 1;

  return (
    <figure data-reveal className="cartouche p-5 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
        {measured ? (
          <p className="t-stamp-s flex items-center gap-3 text-route-text">
            <span aria-hidden className="w-9 border-t-2 border-dashed border-route" />
            The 72-hour line
          </p>
        ) : (
          <span />
        )}
        <p className="t-stamp-s text-ink-3">{measured ? "Peak height: how long the first working version took" : "Each time: how long the first working version took"}</p>
      </div>

      <div className="relative isolate mt-14 md:mt-[76px]">
        <ol
          aria-hidden={onSelect ? undefined : true}
          aria-label={onSelect ? "Jump to a build" : undefined}
          className="grid items-end"
          style={{ gridTemplateColumns: `repeat(${ordered.length}, minmax(0, 1fr))` }}
        >
          {ordered.map((a, i) => {
            const pct = measured ? ((a.days ?? 0) / scale) * 100 : 62;
            const hh = (pct / 100) * H;
            const on = a.id === active;
            const body = (
              <>
                {CANVAS.map((c) => (
                  <Peak key={c.w} w={c.w} hh={hh} i={i} n={ordered.length} stroke={c.stroke} on={on} className={c.className} />
                ))}
                <span
                  className="absolute left-1/2 z-[2] -translate-x-1/2 whitespace-nowrap bg-surface px-1.5 text-center"
                  style={{ bottom: `calc(${r1(pct)}% + 22px)` }}
                >
                  <b
                    className={cn(
                      "hidden font-display text-[0.9375rem] font-[700] uppercase leading-[1.15] tracking-[0.04em] transition-colors duration-[var(--fast)] md:block lg:text-[1.125rem] xl:text-xl",
                      on ? "text-route-text" : "text-ink group-hover/peak:text-route-text",
                    )}
                  >
                    {a.name}
                  </b>
                  <span
                    className={cn(
                      "t-stamp-s block transition-colors duration-[var(--fast)]",
                      on ? "text-route-text" : "text-ink-2 group-hover/peak:text-route-text",
                    )}
                  >
                    <span className="block lg:inline">Nº {a.n}</span>
                    <span className="hidden lg:inline">{" · "}</span>
                    <span className="block lg:inline">{a.time}</span>
                  </span>
                </span>
                {/* The chosen peak's stretch of the baseline, in route red. */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-[14%] -bottom-0.5 z-[2] h-1 bg-route transition-opacity duration-[var(--fast)]",
                    on ? "opacity-100" : "opacity-0",
                  )}
                />
              </>
            );
            return (
              <li key={a.id} className="relative">
                {onSelect ? (
                  <button
                    type="button"
                    onClick={() => onSelect(a.id)}
                    aria-controls={controls}
                    aria-current={on ? "true" : undefined}
                    aria-label={`Nº ${a.n}, ${a.name}, ${a.time}`}
                    className="group/peak relative block w-full cursor-pointer focus-visible:outline-offset-[-2px]"
                  >
                    {body}
                  </button>
                ) : (
                  <div className="relative">{body}</div>
                )}
              </li>
            );
          })}
        </ol>
        {measured ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 z-[1] border-t-2 border-dashed border-route"
            style={{ bottom: `${r1((SPRINT_DAYS / scale) * 100)}%` }}
          />
        ) : null}
      </div>
      <div aria-hidden className="h-0.5 bg-ink" />
    </figure>
  );
}
