import { Section, TickBullet } from "@/components/site/Section";
import { pricing } from "@/lib/content";
import { ScopeBuilder } from "./ScopeBuilder";

/** Price: the scope builder, then what every sprint includes and the terms. */
export function Pricing() {
  return (
    <Section id="pricing" stamp={pricing.stamp}>
      <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:gap-8">
        <h2 data-reveal className="t-display-l lg:col-span-5">
          {pricing.title}
        </h2>
        <p data-reveal className="t-body-l text-ink-2 lg:col-span-6 lg:col-start-7 lg:self-end">
          {pricing.body}
        </p>
      </div>

      <ScopeBuilder />

      <div className="mt-14 grid gap-10 border-t border-rule-strong pt-8 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-6">
          <p className="t-stamp-s mb-4 text-ink-3">Every sprint includes</p>
          <ul className="flex flex-col gap-3">
            {pricing.included.map((item) => (
              <li key={item} className="t-body flex gap-3 text-ink">
                <TickBullet />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-5 md:col-start-8">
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
    </Section>
  );
}
