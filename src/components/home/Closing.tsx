import { Cta } from "@/components/site/Cta";
import { contourRings } from "./gapSprintArt";
import { closing } from "@/lib/content";

/**
 * The last sheet: a full route-red band. The summit's contour lines run behind
 * the type, drawn once in the band's own ink (light on the Survey edition,
 * dark on Night), six paths, no motion.
 */
const W = 1440;
const H = 600;
const LINES = contourRings({ cx: 1130, cy: 270, r0: 90, r1: 760, count: 6, rx: 1.3, lean: [-0.06, 0.12], seed: 23, box: [0, 0, W, H] });

export function Closing() {
  return (
    <section
      id="closing"
      data-section="closing"
      data-label="Book"
      className="relative isolate overflow-hidden border-t-2 border-ink bg-route text-on-route"
    >
      <svg aria-hidden viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 -z-10 size-full">
        {LINES.map((l, i) => (
          <path key={i} d={l.d} fill="none" stroke="var(--on-route)" strokeOpacity={0.3} strokeWidth={i % 3 === 2 ? 2.4 : 1.4} strokeLinejoin="round" strokeLinecap="round" />
        ))}
      </svg>
      <div className="frame relative py-[clamp(80px,10vw,152px)]">
        <h2 data-reveal className="t-display-xl">
          {closing.title.map((l, i) => (
            <span key={l} className="block lg:whitespace-nowrap">
              {l}
              {i < closing.title.length - 1 ? " " : null}
            </span>
          ))}
        </h2>
        <p data-reveal className="t-body-l mt-8 max-w-lg font-[500]">
          {closing.body}
        </p>
        <div data-reveal className="mt-10">
          <Cta location="closing" variant="inverse" size="lg" full />
        </div>
      </div>
    </section>
  );
}
