import { Overprint } from "@/components/brand/Ink";
import { Outbound, underline } from "@/components/site/Links";
import { Section } from "@/components/site/Section";
import { operator } from "@/lib/content";
import { CHANNELS, OPERATOR_HANDLE } from "@/lib/site";

export function Operator() {
  return (
    <Section id="operator" stamp={operator.stamp}>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <h2 data-reveal className="t-display-l">
            <Overprint>{operator.title}</Overprint>
          </h2>
          {operator.body.map((p) => (
            <p key={p} data-reveal className="t-body-l mt-6 max-w-xl text-ink-2">
              {p}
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
        </div>

        <dl className="grid grid-cols-3 self-end border-t-2 border-ink lg:col-span-5 lg:col-start-8">
          {operator.facts.map((f, i) => (
            <div
              key={f.label}
              data-reveal
              style={{ "--reveal-i": i } as React.CSSProperties}
              className="flex flex-col-reverse gap-2 border-rule pr-3 pt-5 [&:not(:last-child)]:border-r [&:not(:first-child)]:pl-4"
            >
              <dt className="t-stamp-s text-ink-3">{f.label}</dt>
              <dd className="t-numeral">
                <Overprint offset="0.04em 0.03em">{f.value}</Overprint>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
