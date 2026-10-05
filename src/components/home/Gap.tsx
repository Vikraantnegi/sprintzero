import { Rich } from "@/components/site/Rich";
import { Section } from "@/components/site/Section";
import { cn } from "@/lib/cn";
import { gap } from "@/lib/content";
import { contourRings, polyline, through, type Pt } from "./gapSprintArt";
import { GapPipeline } from "./GapPipeline";
import { GapSlides } from "./GapSlides";
import { fontHand } from "./hand";

/**
 * "The gap": three routes up the same mountain. The diagrams are decorative
 * (aria-hidden); the comparison itself is a real table on wide screens and a
 * definition list per route on phones (one swipeable slide each, the direct
 * line first), so the data reads the same either way. SprintZero's route is
 * the short red one.
 */

const W = 450;
const H = 292;
const SUMMIT: Pt = [330, 100];
const BASE: Pt = [70, 228];

const dx = SUMMIT[0] - BASE[0];
const dy = SUMMIT[1] - BASE[1];
const len = Math.hypot(dx, dy);
const perp: Pt = [-dy / len, dx / len];
/** A point t of the way from base camp to the summit, pushed m sideways. */
const along = (t: number, m = 0): Pt => [BASE[0] + dx * t + perp[0] * m, BASE[1] + dy * t + perp[1] * m];

// One mountain, drawn once and re-used by every figure.
const RINGS = contourRings({ cx: SUMMIT[0], cy: SUMMIT[1], r0: 8, r1: 380, count: 24, rx: 1.2, lean: [-0.12, 0.14], seed: 7, box: [0, 0, W, H] });
const RINGS_ID = "gap-rings";

// An agency: nine switchbacks, and the first one is paid discovery.
const ZIGZAG = Array.from({ length: 10 }, (_, k) => along(k / 9, k === 0 || k === 9 ? 0 : (k % 2 ? 1 : -1) * 62));
const GATE = ZIGZAG[1];

// Freelancers: a wandering dotted line, with fog across it.
const WANDER = Array.from({ length: 41 }, (_, k) => {
  const t = k / 40;
  return along(t, Math.sin(t * Math.PI * 5) * 56 * Math.sin(t * Math.PI));
});
const FOG = [72, 150, 218];

// SprintZero: the short route, with the sprint's own camps.
const DIRECT = Array.from({ length: 13 }, (_, k) => along(k / 12, -22 * Math.sin((Math.PI * k) / 12)));
const CAMPS: { at: Pt; label: string }[] = [
  { at: DIRECT[3], label: "T+24" },
  { at: DIRECT[7], label: "T+60" },
];

const TAGS = ["The long way round", "Lost in the fog", "The direct line"] as const;

/** On phones the direct line comes first, then the two long ways round. */
const PHONE_ORDER = [2, 0, 1] as const;

const SVG_TEXT = "[paint-order:stroke] stroke-bg [stroke-linejoin:round] stroke-[5px]";
const MONO = cn("font-mono text-[16px] uppercase tracking-[0.04em] fill-ink-2", SVG_TEXT);
const CAMP_LABEL = cn("font-display text-[21px] font-[700] tracking-[0.08em] fill-ink", SVG_TEXT);

/** How much empty sky the phone slides crop off the top of each figure. */
const CROP = 36;

function Figure({ kind, compact = false }: { kind: 0 | 1 | 2; compact?: boolean }) {
  const us = kind === 2;
  return (
    <div className="relative">
      <svg viewBox={compact ? `0 ${CROP} ${W} ${H - CROP}` : `0 0 ${W} ${H}`} aria-hidden className="block h-auto w-full">
        <g opacity={0.6}>
          <use href={`#${RINGS_ID}`} />
        </g>

        {kind === 0 ? (
          <>
            <path className="draw" pathLength={1} d={polyline(ZIGZAG)} fill="none" stroke="var(--ink-2)" strokeWidth={3} strokeLinejoin="round" />
            <path
              d={polyline([
                [GATE[0] - perp[0] * 16, GATE[1] - perp[1] * 16],
                [GATE[0] + perp[0] * 16, GATE[1] + perp[1] * 16],
              ])}
              stroke="var(--route)"
              strokeWidth={7}
            />
            <text className={MONO} x={GATE[0] + 22} y={GATE[1] + 5}>
              Discovery first
            </text>
          </>
        ) : null}

        {kind === 1 ? (
          <>
            <path d={polyline(WANDER)} fill="none" stroke="var(--ink-2)" strokeWidth={3.5} strokeLinecap="round" strokeDasharray="1 10" />
            {FOG.map((y) => (
              <rect key={y} x={0} y={y} width={W} height={36} fill="var(--bg)" opacity={0.78} />
            ))}
            {FOG.map((y) => (
              <text key={y} className={MONO} x={24 + y} y={y + 25}>
                ?
              </text>
            ))}
          </>
        ) : null}

        {us ? (
          <>
            <path className="draw" pathLength={1} style={{ "--draw-i": 2 } as React.CSSProperties} d={through(DIRECT)} fill="none" stroke="var(--route)" strokeWidth={4.5} strokeLinejoin="round" />
            {CAMPS.map((c) => (
              <g key={c.label}>
                <circle cx={c.at[0]} cy={c.at[1]} r={7} fill="var(--bg)" stroke="var(--route)" strokeWidth={3} />
                <text className={CAMP_LABEL} x={c.at[0] + 13} y={c.at[1] + 22}>
                  {c.label}
                </text>
              </g>
            ))}
            <circle cx={SUMMIT[0]} cy={SUMMIT[1]} r={9} fill="var(--route)" stroke="var(--bg)" strokeWidth={3} />
            <text className={CAMP_LABEL} x={SUMMIT[0] - 16} y={SUMMIT[1] - 12} textAnchor="end">
              T+72
            </text>
          </>
        ) : null}

        <circle cx={BASE[0]} cy={BASE[1]} r={6} fill="var(--ink)" />
      </svg>
      <span
        aria-hidden
        className={cn(
          "t-stamp-s absolute left-3 top-3 border px-2.5 py-1",
          us ? "border-route bg-route text-on-route" : "border-ink bg-bg text-ink",
        )}
      >
        {TAGS[kind]}
      </span>
    </div>
  );
}

/** The frame of a route's column: ink for the long ways round, route red for the direct line. */
const side = (us: boolean) => (us ? "border-x-[3px] border-x-route" : "border-x-2 border-x-ink");
const top = (us: boolean) => (us ? "border-t-[3px] border-t-route" : "border-t-2 border-t-ink");
const bottom = (us: boolean) => (us ? "border-b-[3px] border-b-route" : "border-b-2 border-b-ink");

export function Gap() {
  const us = gap.columns.length - 1;
  const last = gap.rows.length - 1;
  return (
    <Section id="gap" stamp={gap.stamp} sheet="Sheet 02">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
        <div className="lg:col-span-7">
          <h2 data-reveal className="t-display-l">
            {gap.title}
          </h2>
          {/* A margin note in the same red as the route: a hand-drawn arrow up to the headline, then the note. */}
          <div data-reveal style={{ "--reveal-i": 3 } as React.CSSProperties} className="relative mt-1 h-[4.75rem] text-route">
            <svg
              aria-hidden
              viewBox="0 0 120 70"
              fill="none"
              className="absolute top-0 h-[4.25rem] w-[7.5rem] sm:h-[4.5rem] sm:w-[8rem]"
              style={{ left: "clamp(4.5rem, 22vw, 20rem)" }}
            >
              <path className="draw" pathLength={1} d="M106 56 C 68 68, 20 58, 17 14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path className="draw" style={{ "--draw-i": 1 } as React.CSSProperties} pathLength={1} d="M5 27 L17 9 L29 25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p
              className={`${fontHand.className} absolute top-[1.4rem] -rotate-3 whitespace-nowrap text-[clamp(1.75rem,3.2vw,2.5rem)] leading-none`}
              style={{ left: "calc(clamp(4.5rem, 22vw, 20rem) + 6.5rem)" }}
            >
              {gap.note}
            </p>
          </div>
        </div>
        <p data-reveal className="t-body-l text-ink-2 lg:col-span-5">
          <Rich text={gap.body} />
        </p>
      </div>

      <GapPipeline />

      <svg aria-hidden width={0} height={0} className="absolute">
        <defs>
          <g id={RINGS_ID} fill="none" strokeLinejoin="round" strokeLinecap="round">
            {RINGS.map((r, i) => (
              <path
                key={i}
                d={r.d}
                stroke={r.tier === 2 ? "var(--idx)" : "var(--cont)"}
                strokeWidth={r.tier === 2 ? 2.2 : r.tier === 1 ? 1.5 : 1}
                strokeOpacity={r.tier === 2 ? 1 : 0.8}
              />
            ))}
          </g>
        </defs>
      </svg>

      {/* Wide screens: a real table, one framed column per route. */}
      <table
        data-reveal
        className="-mx-6 mt-14 hidden w-[calc(100%+3rem)] table-fixed border-separate border-spacing-x-6 border-spacing-y-0 text-left md:table"
      >
        <caption className="sr-only">Three ways to get an MVP built, compared</caption>
        <colgroup>
          <col className="w-40 lg:w-48" />
          <col />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="p-0">
              <span className="sr-only">Compared on</span>
            </th>
            {gap.columns.map((c, i) => (
              <th
                key={c}
                scope="col"
                className={cn("bg-surface p-0 text-left align-bottom font-normal border-b border-b-rule", side(i === us), top(i === us))}
              >
                <Figure kind={i as 0 | 1 | 2} />
                <span className={cn("t-display-m block border-t-2 px-5 pb-4 pt-4", i === us ? "border-t-route" : "border-t-ink")}>{c}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {gap.rows.map((r, ri) => (
            <tr key={r.label}>
              <th scope="row" className="t-stamp-s border-b border-rule pb-5 pr-4 pt-[1.45rem] text-left align-top font-normal text-ink-3">
                {r.label}
              </th>
              {r.values.map((v, i) => (
                <td
                  key={v + i}
                  className={cn(
                    "t-body px-5 py-5 align-top",
                    i === us ? "bg-tint font-[700] text-ink" : "bg-surface text-ink-2",
                    side(i === us),
                    ri === last ? bottom(i === us) : "border-b border-b-rule",
                  )}
                >
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Phones: one framed card per route, the same five questions as a definition list, side by side in a
          swipeable track with the direct line first. Each slide is about 85% of the screen wide. */}
      <div data-reveal className="mt-10 md:hidden">
        <GapSlides labels={PHONE_ORDER.map((i) => gap.columns[i])} label="Three ways to get an MVP built, compared">
          {PHONE_ORDER.map((i) => {
            const c = gap.columns[i];
            return (
              <article
                key={c}
                aria-label={c}
                className={cn(
                  "w-[calc((100%+2*var(--gutter))*0.85)] shrink-0 snap-start snap-always bg-surface",
                  i === us ? "border-[3px] border-route" : "border-2 border-ink",
                )}
              >
                <Figure kind={i} compact />
                {/* A label, not a heading: these cards stay in the HTML at every width and would add bare h3s to the outline. */}
                <p className={cn("t-display-m border-t-2 px-4 pt-3.5", i === us ? "border-t-route" : "border-t-ink")}>{c}</p>
                <dl className="px-4 pb-2 pt-1.5">
                  {gap.rows.map((r, ri) => (
                    <div key={r.label} className={cn("grid grid-cols-[6.25rem_1fr] gap-3 py-2.5", ri > 0 && "border-t border-rule")}>
                      <dt className="t-stamp-s pt-1 text-ink-3">{r.label}</dt>
                      <dd className={cn("t-body", i === us ? "font-[700] text-ink" : "text-ink-2")}>{r.values[i]}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            );
          })}
        </GapSlides>
      </div>
    </Section>
  );
}
