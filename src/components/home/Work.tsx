import { WorkLink } from "@/components/site/Links";
import { Section } from "@/components/site/Section";
import { work } from "@/lib/content";

/**
 * Round 1: a ruled log of real builds with honest MVP times and live links.
 * Captures, films and case pages land in round 2 (NEXT_STEPS.md).
 */
export function Work() {
  return (
    <Section id="work" stamp={work.stamp}>
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <h2 data-reveal className="t-display-l lg:col-span-7">
          {work.title}
        </h2>
        <p data-reveal className="t-body-l text-ink-2 lg:col-span-4 lg:col-start-9 lg:self-end">
          {work.body}
        </p>
      </div>

      <ol className="mt-14 border-t border-rule-strong">
        {work.builds.map((b, i) => (
          <li
            key={b.id}
            id={`work-${b.id}`}
            data-reveal
            style={{ "--reveal-i": i } as React.CSSProperties}
            className="group relative grid scroll-mt-[calc(var(--header)+24px)] gap-3 border-b border-rule py-7 transition-colors duration-[var(--fast)] hover:bg-signal-wash md:grid-cols-12 md:items-baseline md:gap-8 md:px-3"
          >
            <p className="t-stamp-s text-ink-3 md:col-span-1">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="t-display-m text-ink transition-transform duration-[var(--base)] ease-snap group-hover:translate-x-1 md:col-span-3">
              {b.name}
            </h3>
            <p className="t-body text-ink-2 md:col-span-3">{b.what}</p>
            <p className="md:col-span-2">
              <span className="t-stamp-s block text-ink-3">MVP in</span>
              <span className="t-display-m text-ink [font-stretch:80%]">{b.time}</span>
            </p>
            <div className="t-small flex flex-col gap-1.5 md:col-span-3 md:items-end">
              {b.links.length ? (
                b.links.map((l) => (
                  <WorkLink key={l.href} build={b.id} href={l.href}>
                    {l.label}
                  </WorkLink>
                ))
              ) : (
                <span className="t-stamp-s text-ink-3">{b.id === "aawas-3d" ? "Link soon" : "App build"}</span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
