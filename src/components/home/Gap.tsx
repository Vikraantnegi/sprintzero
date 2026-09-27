import { Section } from "@/components/site/Section";
import { gap } from "@/lib/content";

export function Gap() {
  const us = gap.columns.length - 1;
  return (
    <Section id="gap" stamp={gap.stamp}>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <h2 data-reveal className="t-display-l lg:col-span-6">
          {gap.title}
        </h2>
        <p data-reveal className="t-body-l text-ink-2 lg:col-span-5 lg:col-start-8 lg:pt-3">
          {gap.body}
        </p>
      </div>

      {/* Desktop: a real table. */}
      <table data-reveal className="mt-16 hidden w-full border-collapse text-left md:table">
        <caption className="sr-only">Three ways to get an MVP built, compared</caption>
        <thead>
          <tr className="border-b border-rule-strong">
            <th scope="col" className="w-[18%]" />
            {gap.columns.map((c, i) => (
              <th
                key={c}
                scope="col"
                className={
                  i === us
                    ? "t-stamp bg-signal px-5 py-4 text-signal-ink"
                    : "t-stamp px-5 py-4 font-[500] text-ink-3"
                }
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {gap.rows.map((r) => (
            <tr key={r.label} className="group border-b border-rule">
              <th scope="row" className="t-stamp-s py-5 pr-4 align-top font-[500] text-ink-3">
                {r.label}
              </th>
              {r.values.map((v, i) => (
                <td
                  key={v + i}
                  className={
                    i === us
                      ? "t-body bg-signal-wash px-5 py-5 align-top font-[600] text-ink"
                      : "t-body px-5 py-5 align-top text-ink-2"
                  }
                >
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile: one row per question, SprintZero's answer first. */}
      <dl className="mt-12 border-t border-rule-strong md:hidden">
        {gap.rows.map((r, idx) => (
          <div key={r.label} data-reveal style={{ "--reveal-i": idx } as React.CSSProperties} className="border-b border-rule py-5">
            <dt className="t-stamp-s text-ink-3">{r.label}</dt>
            <dd className="mt-2">
              <p className="t-body-l font-[600] text-ink">
                <span className="mr-2 inline-block size-1.5 -translate-y-[3px] bg-signal" aria-hidden />
                {r.values[us]}
              </p>
              <p className="t-small mt-2 text-ink-3">
                {gap.columns[0]}: {r.values[0]}. {gap.columns[1]}: {r.values[1]}.
              </p>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
