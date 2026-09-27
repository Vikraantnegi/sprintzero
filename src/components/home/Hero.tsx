import { Cta } from "@/components/site/Cta";
import { HeroDial } from "./HeroDial";
import { hero } from "@/lib/content";
import { builds } from "@/lib/work";

export function Hero() {
  return (
    <section id="top" data-section="top" data-label="72 hours" className="relative">
      <div className="frame grid gap-10 pb-10 pt-[clamp(32px,6vw,88px)] lg:grid-cols-12 lg:gap-8 lg:pb-14">
        <div className="flex flex-col lg:col-span-7">
          <p className="t-stamp flex items-center gap-3 text-ink-2">
            <span className="size-1.5 bg-signal" aria-hidden />
            {hero.stamp}
          </p>

          <h1 className="t-display-xl mt-7 text-ink lg:mt-9">
            {hero.lines.map((line, i) => (
              <span key={line} className="block">
                {line}
                {i < hero.lines.length - 1 ? " " : null}
              </span>
            ))}
          </h1>

          <p className="t-body-l mt-7 max-w-[36rem] text-ink-2 lg:mt-9">{hero.body}</p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center lg:mt-10">
            <Cta location="hero" size="lg" full />
            <a
              href={hero.secondary.href}
              className="t-small group inline-flex h-14 items-center justify-center gap-2 px-2 text-ink-2 hover:text-ink sm:justify-start"
            >
              {hero.secondary.label}
              <svg viewBox="0 0 12 12" aria-hidden className="size-3 transition-transform duration-[var(--fast)] ease-snap group-hover:translate-y-[2px]">
                <path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </a>
          </div>

          <ul className="t-stamp-s mt-6 flex flex-wrap gap-x-4 gap-y-2 text-ink-3" aria-label="Terms">
            {hero.terms.map((t) => (
              <li key={t} className="flex items-center gap-4 [&:not(:first-child)]:before:size-1 [&:not(:first-child)]:before:bg-rule-strong [&:not(:first-child)]:before:content-['']">
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-center pt-8 lg:col-span-5 lg:pt-6">
          <HeroDial />
        </div>
      </div>

      {/* Proof on the first screen: real builds and how long each MVP took. */}
      <div className="frame">
        <div className="grid border-y border-rule-strong sm:grid-cols-[auto_1fr]">
          <p className="t-stamp-s flex items-center border-b border-rule py-3 pr-6 text-ink-3 sm:border-b-0 sm:border-r">
            Recent builds
          </p>
          <ul className="grid sm:grid-cols-5">
            {builds.map((b) => (
              <li key={b.id} className="border-rule max-sm:[&:not(:first-child)]:border-t sm:border-r">
                <a
                  href={`#work-${b.id}`}
                  className="group grid h-full grid-cols-[1fr_5rem] items-baseline py-3 transition-colors duration-[var(--fast)] hover:bg-signal-wash sm:grid-cols-1 sm:gap-0.5 sm:px-4"
                >
                  <span className="t-small font-[600] text-ink">{b.name}</span>
                  <span className="t-stamp-s text-ink-3">{b.time}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
