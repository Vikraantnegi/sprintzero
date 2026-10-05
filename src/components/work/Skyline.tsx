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
/** Wide canvas for tablet and up, a narrow one for phones, so peaks keep their proportions. */
const WIDE = 240;
const NARROW = 100;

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

function Peak({ w, hh, i, n, stroke, className }: { w: number; hh: number; i: number; n: number; stroke: number; className: string }) {
  const d = ridge(w, hh, i === 0, i === n - 1)
    .map(([x, y], k) => `${k ? "L" : "M"}${x} ${y}`)
    .join("");
  const cx = w / 2;
  const top = H - hh;
  return (
    <svg viewBox={`0 0 ${w} ${H}`} aria-hidden className={cn("block h-auto w-full overflow-visible", className)}>
      <path d={`${d}Z`} className="fill-cont/20" />
      <path
        d={d}
        pathLength={1}
        className="draw fill-none stroke-ink"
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
 */
export function Skyline({ items }: { items: Ascent[] }) {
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

      <div className="relative isolate mt-14 md:mt-[76px] lg:mt-[76px]">
        <ol aria-hidden className="grid items-end" style={{ gridTemplateColumns: `repeat(${ordered.length}, minmax(0, 1fr))` }}>
          {ordered.map((a, i) => {
            const pct = measured ? ((a.days ?? 0) / scale) * 100 : 62;
            const hh = (pct / 100) * H;
            return (
              <li key={a.id} className="relative">
                <Peak w={WIDE} hh={hh} i={i} n={ordered.length} stroke={2.8} className="max-md:hidden" />
                <Peak w={NARROW} hh={hh} i={i} n={ordered.length} stroke={3.2} className="md:hidden" />
                <span
                  className="absolute left-1/2 z-[2] -translate-x-1/2 whitespace-nowrap bg-surface px-1.5 text-center"
                  style={{ bottom: `calc(${r1(pct)}% + 22px)` }}
                >
                  <b className="hidden font-display text-[0.9375rem] font-[700] uppercase leading-[1.15] tracking-[0.04em] text-ink md:block lg:text-[1.125rem] xl:text-xl">
                    {a.name}
                  </b>
                  <span className="t-stamp-s block text-ink-2">
                    <span className="block lg:inline">Nº {a.n}</span>
                    <span className="hidden lg:inline">{" · "}</span>
                    <span className="block lg:inline">{a.time}</span>
                  </span>
                </span>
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
