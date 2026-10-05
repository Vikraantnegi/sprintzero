import { Section, TickBullet } from "@/components/site/Section";
import { pricing } from "@/lib/content";
import { CLOCK, FLOOR_UP_TO, HOURLY } from "@/lib/scope";
import { inr, PRICE } from "@/lib/site";
import { ScopeBuilder } from "./ScopeBuilder";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/** The four rules behind the number, all from src/lib/scope.ts and site.ts. */
const RULES = [
  { k: `Up to ${FLOOR_UP_TO} hours`, v: `${usd(PRICE.min)} (${inr(PRICE.min)}), with room to spare.` },
  { k: `${FLOOR_UP_TO + 1} to ${CLOCK} hours`, v: `${usd(PRICE.max)} (${inr(PRICE.max)}), a full sprint.` },
  { k: `Past ${CLOCK} hours`, v: `An estimate at about ${usd(HOURLY)} an hour. The call decides: cut it to fit, or plan a second sprint.` },
  {
    k: "Several build types",
    v: "The biggest counts in full, each extra one at two-thirds, because they share the login, data model and deploy pipeline.",
  },
] as const;

/** One ruled list under the scope builder: a heading, then one row per item. */
function Rows({ title, items, bullet, tone }: { title: string; items: readonly string[]; bullet?: string; tone: string }) {
  return (
    <div>
      <h3 className="t-h3 border-t-2 border-ink pt-3 text-ink">{title}</h3>
      <ul className="mt-3 border-t border-rule">
        {items.map((item) => (
          <li key={item} className={`t-body flex gap-3 border-b border-rule py-3 ${tone}`}>
            <TickBullet className={bullet} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Price: the scope builder (choices, the climb, the price and the rules behind it), then what every sprint includes and the terms. */
export function Pricing() {
  return (
    <Section id="pricing" stamp={pricing.stamp} sheet="Sheet 05" tone="sunk">
      <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:gap-8">
        <h2 data-reveal className="t-display-l lg:col-span-5">
          {pricing.title}
        </h2>
        <p data-reveal className="t-body-l text-ink-2 lg:col-span-6 lg:col-start-7 lg:self-end">
          {pricing.body}
        </p>
      </div>

      <ScopeBuilder
        per={pricing.per}
        aside={
          <div className="border-2 border-ink bg-surface">
            <p className="t-stamp-s border-b-2 border-ink px-5 py-3 text-ink">How the price lands</p>
            <dl className="grid gap-[2px] bg-ink sm:grid-cols-2">
              {RULES.map((r) => (
                <div key={r.k} className="bg-surface p-5">
                  <dt className="t-stamp-s text-route-text">{r.k}</dt>
                  <dd className="t-small mt-2 text-ink-2">{r.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        }
      />

      <div className="mt-[clamp(56px,7vw,104px)] grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-6">
          <Rows title="Every sprint includes" items={pricing.included} tone="text-ink" />
        </div>
        <div className="md:col-span-5 md:col-start-8">
          <Rows title="Terms" items={pricing.terms} bullet="!bg-ink" tone="text-ink-2" />
        </div>
      </div>
    </Section>
  );
}
