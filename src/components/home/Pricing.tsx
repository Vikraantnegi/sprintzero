import { Rich } from "@/components/site/Rich";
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

/** The rules as a ruled grid of cells: open under the climb on desktop, folded on phones. */
function RuleList() {
  return (
    <dl className="grid gap-[2px] bg-ink sm:grid-cols-2">
      {RULES.map((r) => (
        <div key={r.k} className="bg-surface p-5">
          <dt className="t-stamp text-route-text">{r.k}</dt>
          <dd className="mt-2 text-[1.0625rem] font-medium leading-[1.4] text-ink">{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}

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
      <div className="mb-8 grid gap-6 lg:mb-12 lg:grid-cols-12 lg:gap-8">
        <h2 data-reveal className="t-display-l lg:col-span-5">
          {pricing.title}
        </h2>
        <p data-reveal className="t-body-l text-ink-2 lg:col-span-6 lg:col-start-7 lg:self-end">
          <Rich text={pricing.body} />
        </p>
      </div>

      <ScopeBuilder
        per={pricing.per}
        aside={
          <>
            {/* Desktop: the rules sit open under the climb. */}
            <div className="hidden border-2 border-ink bg-surface lg:block">
              <p className="t-h3 border-b-2 border-ink px-5 py-3 text-ink">How the price lands</p>
              <RuleList />
            </div>
            {/* Phones and tablets: the same rules, folded (the slide is .faq-item's, see globals.css). */}
            <details className="faq-item group border-2 border-ink bg-surface lg:hidden">
              <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-4 py-3 transition-colors duration-[var(--fast)] hover:text-route-text sm:px-5">
                <span className="t-h3">How the price lands</span>
                <span
                  aria-hidden
                  className="relative block size-8 shrink-0 border-2 border-route text-route transition-colors duration-[var(--fast)] group-open:bg-route group-open:text-on-route"
                >
                  <span className="absolute left-1/2 top-1/2 h-[2px] w-3.5 -translate-x-1/2 -translate-y-1/2 bg-current" />
                  <span className="absolute left-1/2 top-1/2 h-3.5 w-[2px] -translate-x-1/2 -translate-y-1/2 bg-current transition-transform duration-[var(--base)] ease-snap group-open:rotate-90" />
                </span>
              </summary>
              <div className="border-t-2 border-ink">
                <RuleList />
              </div>
            </details>
          </>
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
