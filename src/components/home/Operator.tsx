import { Outbound } from "@/components/site/Links";
import { Rich } from "@/components/site/Rich";
import { Section } from "@/components/site/Section";
import { operator } from "@/lib/content";
import { CHANNELS, OPERATOR_HANDLE } from "@/lib/site";
import { underline } from "@/lib/ui";

/** One ridge, one person on the rope: the figure beside "Who you work with". */
const RIDGE = "M0 340L70 262L130 296L210 178L262 210L336 92L388 156L440 126L520 250";
const HALO = "[paint-order:stroke] stroke-bg [stroke-linejoin:round] stroke-[5px]";

function Ridge() {
  return (
    <svg viewBox="0 0 520 380" aria-hidden className="block h-auto w-full">
      <defs>
        <path id="op-ridge" d={RIDGE} />
      </defs>
      <path d={`${RIDGE}V380H0Z`} fill="var(--cont)" fillOpacity={0.18} />
      {/* Contour echoes under the ridge line. */}
      {[22, 44, 66].map((y, i) => (
        <use key={y} href="#op-ridge" y={y} fill="none" stroke="var(--cont)" strokeWidth={1.5} opacity={[0.7, 0.5, 0.35][i]} />
      ))}
      <path className="draw" pathLength={1} d={RIDGE} fill="none" stroke="var(--ink)" strokeWidth={2.5} strokeLinejoin="round" />
      {/* One route up to the summit, and the flag on it. */}
      <path d="M56 352L130 300L210 178L262 214L336 92" fill="none" stroke="var(--route)" strokeWidth={3.5} strokeLinecap="round" strokeDasharray="1 9" />
      <path d="M336 92V56" stroke="var(--ink)" strokeWidth={2.5} />
      <path d="M336 56L366 66L336 78Z" fill="var(--route)" />
      <circle cx={210} cy={178} r={9} fill="var(--route)" stroke="var(--bg)" strokeWidth={3} />
      <text x={192} y={156} textAnchor="end" className={`font-display text-[22px] font-[700] tracking-[0.08em] fill-ink ${HALO}`}>
        ASUMA
      </text>
      <text x={192} y={176} textAnchor="end" className={`font-mono text-[15px] uppercase tracking-[0.04em] fill-ink-2 ${HALO}`}>
        Start to finish
      </text>
    </svg>
  );
}

export function Operator() {
  return (
    <Section id="operator" stamp={operator.stamp} sheet="Sheet 06">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-8">
        <div className="lg:col-span-7">
          <h2 data-reveal className="t-display-l">
            {operator.title}
          </h2>
          {operator.body.map((p) => (
            <p key={p} data-reveal className="t-body-l mt-6 max-w-xl text-ink-2">
              <Rich text={p} />
            </p>
          ))}
          <p data-reveal className="t-small mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-ink-2">
            <span className="t-stamp-s text-ink-3">Built in public as {OPERATOR_HANDLE}</span>
            {CHANNELS.map((c) => (
              <a key={c.href} href={c.href} target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 hover:text-ink">
                <span className={underline}>{c.label}</span>
                <Outbound />
              </a>
            ))}
          </p>

          <dl className="mt-12 grid max-w-xl grid-cols-3 gap-x-4 sm:gap-x-6">
            {operator.facts.map((f, i) => (
              <div
                key={f.label}
                data-reveal
                style={{ "--reveal-i": i } as React.CSSProperties}
                className="flex flex-col-reverse justify-end gap-2 border-t-2 border-ink pt-4"
              >
                <dt className="t-stamp-s text-ink-2">{f.label}</dt>
                <dd className={i === operator.facts.length - 1 ? "t-numeral text-route" : "t-numeral"}>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div data-reveal className="lg:col-span-5">
          <div className="border-2 border-ink bg-bg-2">
            <Ridge />
          </div>
        </div>
      </div>
    </Section>
  );
}
