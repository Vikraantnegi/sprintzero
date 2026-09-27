import { markGeometry } from "@brand/geometry.mjs";
import { Cta } from "@/components/site/Cta";
import { hero, work } from "@/lib/content";

/**
 * The hero dial: the mark at full size. Its 72 ticks fill one at a time on
 * load (pure CSS, see .dial-tick) while the centre counts 00 → 72.
 * Absolutely positioned labels, so nothing here can shift the layout.
 */
function Dial() {
  const g = markGeometry({ ticks: 72 });
  const pct = (x: number, y: number) => ({ left: `${(x / g.width) * 100}%`, top: `${(y / g.height) * 100}%` });
  const d24 = g.ticks[24];
  const d48 = g.ticks[48];
  return (
    <div className="relative mx-auto aspect-[100/128] h-[248px] text-ink sm:h-[320px] lg:h-[min(520px,62svh)]">
      <svg viewBox={`0 0 ${g.width} ${g.height}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
        {g.ticks.map((t) => (
          <line
            key={t.i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            className="dial-tick"
            stroke={t.kind === "start" ? "var(--signal)" : "currentColor"}
            strokeWidth={t.kind === "start" ? g.stroke * 1.5 : g.stroke}
            style={{ "--i": t.i } as React.CSSProperties}
          />
        ))}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
        <p className="t-numeral dial-count w-[0.9em] text-left text-ink" aria-hidden />
        <p className="t-stamp-s text-ink-3">
          <span className="sr-only">72 </span>hours on the clock
        </p>
      </div>

      <p className="t-stamp-s absolute -translate-x-1/2 -translate-y-[170%] whitespace-nowrap text-signal-text" style={pct(50, 0)}>
        T+00 · start
      </p>
      <p className="t-stamp-s absolute translate-x-3 -translate-y-1/2 whitespace-nowrap text-ink-2" style={pct(d24.x2, d24.y2)}>
        T+24
      </p>
      <p
        className="t-stamp-s absolute -translate-x-[calc(100%+12px)] -translate-y-1/2 whitespace-nowrap text-ink-2"
        style={pct(d48.x2, d48.y2)}
      >
        T+48
      </p>
    </div>
  );
}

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
          <Dial />
        </div>
      </div>

      {/* Proof on the first screen: real builds and how long each MVP took. */}
      <div className="frame">
        <div className="grid border-y border-rule-strong sm:grid-cols-[auto_1fr]">
          <p className="t-stamp-s flex items-center border-b border-rule py-3 pr-6 text-ink-3 sm:border-b-0 sm:border-r">
            Recent builds
          </p>
          <ul className="grid sm:grid-cols-5">
            {work.builds.map((b) => (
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
