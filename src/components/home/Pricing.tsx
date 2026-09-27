import { Cta } from "@/components/site/Cta";
import { Section, TickBullet } from "@/components/site/Section";
import { pricing } from "@/lib/content";
import { PRICE } from "@/lib/site";

/** Round 1: one honest sheet. The scope builder (price your build) lands in round 2. */
export function Pricing() {
  return (
    <Section id="pricing" stamp={pricing.stamp}>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <h2 data-reveal className="t-display-l">
            {pricing.title}
          </h2>
          <p data-reveal className="t-body-l mt-6 text-ink-2">
            {pricing.body}
          </p>
        </div>

        <div data-reveal className="border border-rule-strong bg-surface lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule-strong px-6 py-4 md:px-8">
            <p className="t-stamp-s text-ink-3">Work order · 72-hour sprint</p>
            <p className="t-stamp-s text-ink-3">Fixed before you pay</p>
          </div>

          <div className="px-6 pb-8 pt-8 md:px-8 md:pt-10">
            <p className="t-numeral text-ink">
              <span className="sr-only">{PRICE.label}</span>
              <span aria-hidden>
                $1,500<span className="text-ink-3">–</span>2,000
              </span>
            </p>
            <p className="t-stamp mt-3 text-ink-2">{pricing.per} · USD or INR</p>

            <div className="mt-10 grid gap-10 border-t border-rule pt-8 md:grid-cols-2 md:gap-8">
              <div>
                <p className="t-stamp-s mb-4 text-ink-3">Included</p>
                <ul className="flex flex-col gap-3">
                  {pricing.included.map((item) => (
                    <li key={item} className="t-body flex gap-3 text-ink">
                      <TickBullet />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="t-stamp-s mb-4 text-ink-3">Terms</p>
                <ul className="flex flex-col gap-3">
                  {pricing.terms.map((item) => (
                    <li key={item} className="t-body flex gap-3 text-ink-2">
                      <TickBullet className="bg-ink-3" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-4 border-t border-rule pt-8 sm:flex-row sm:items-center sm:justify-between">
              <Cta location="pricing" size="lg" full />
              <p className="t-small max-w-xs text-ink-3">The call is free. You&apos;ll leave it knowing whether it fits, and what it costs.</p>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
