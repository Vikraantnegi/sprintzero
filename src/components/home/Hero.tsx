import { Overprint } from "@/components/brand/Ink";
import { Cta } from "@/components/site/Cta";
import { hero } from "@/lib/content";
import { builds } from "@/lib/work";
import { HeroDial } from "./HeroDial";

export function Hero() {
  return (
    <section id="top" data-section="top" data-label="72 hours" className="relative">
      <div className="frame grid gap-10 pb-10 pt-[clamp(32px,6vw,80px)] lg:grid-cols-12 lg:gap-8 lg:pb-14">
        <div className="flex flex-col lg:col-span-7">
          <p className="t-stamp flex items-center gap-3 text-ink">
            <span className="size-2.5 rounded-full bg-pink" aria-hidden />
            {hero.stamp}
          </p>

          {/* Two ink plates; the green one carries the text. Explicit lines: a font swap can't reflow it. */}
          <h1 className="t-display-xl mt-7 lg:mt-9">
            <Overprint settle>
              {hero.lines.map((line, i) => (
                <span key={line} className="block">
                  {line}
                  {i < hero.lines.length - 1 ? " " : null}
                </span>
              ))}
            </Overprint>
          </h1>

          <p className="t-body-l mt-7 max-w-[36rem] text-ink-2 lg:mt-9">{hero.body}</p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center lg:mt-10">
            <Cta location="hero" size="lg" full />
            <a
              href={hero.secondary.href}
              className="t-small group inline-flex h-14 items-center justify-center gap-2 px-2 font-[600] text-ink hover:text-pink-text sm:justify-start"
            >
              {hero.secondary.label}
              <svg viewBox="0 0 12 12" aria-hidden className="size-3 transition-transform duration-[var(--fast)] ease-snap group-hover:translate-y-[2px]">
                <path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </a>
          </div>

          <ul className="t-stamp-s mt-6 flex flex-wrap gap-x-4 gap-y-2 text-ink-2" aria-label="Terms">
            {hero.terms.map((t) => (
              <li
                key={t}
                className="flex items-center gap-4 [&:not(:first-child)]:before:size-1.5 [&:not(:first-child)]:before:rounded-full [&:not(:first-child)]:before:bg-green [&:not(:first-child)]:before:content-['']"
              >
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-center pt-8 lg:col-span-5 lg:pt-6">
          <HeroDial />
        </div>
      </div>

      {/* The index: every issue so far, and how long each MVP took. */}
      <div className="frame">
        <div className="grid border-y-2 border-ink sm:grid-cols-[auto_1fr]">
          <p className="t-stamp-s flex items-center border-b border-rule py-3 pr-6 text-ink sm:border-b-0 sm:border-r-2 sm:border-r-ink">
            The index
          </p>
          <ul className="grid sm:grid-cols-5">
            {builds.map((b, i) => (
              <li key={b.id} className="border-rule max-sm:[&:not(:first-child)]:border-t sm:border-r">
                <a
                  href={`#work-${b.id}`}
                  className="group grid h-full grid-cols-[2.25rem_1fr_5rem] items-baseline py-3 transition-colors duration-[var(--fast)] hover:bg-tint-pink sm:grid-cols-[2rem_1fr] sm:gap-y-0.5 sm:px-3"
                >
                  <span className="t-stamp-s text-pink-text sm:row-span-2">{String(i + 1).padStart(2, "0")}</span>
                  <span className="t-small font-[700] text-ink">{b.name}</span>
                  <span className="t-stamp-s text-ink-3 sm:col-start-2">{b.time}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
