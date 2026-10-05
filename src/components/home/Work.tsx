import { CaptureImage } from "@/components/brand/CaptureImage";
import { Cta } from "@/components/site/Cta";
import { WorkLink } from "@/components/site/Links";
import { Section } from "@/components/site/Section";
import { BuildLink } from "@/components/work/BuildLink";
import { parseDays, Skyline } from "@/components/work/Skyline";
import { STATUS } from "@/components/work/status";
import { cn } from "@/lib/cn";
import { work } from "@/lib/content";
import { buildHref, builds, workImage, type Build } from "@/lib/work";

const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * One build as a card on the sheet: a framed capture, its name and kind, the
 * time its first working version took and where it stands. The whole card
 * opens the case (or, for a build without one, the live product); the
 * build's other links sit above that and stay their own links.
 */
function Ascent({ b, i }: { b: Build; i: number }) {
  const href = buildHref(b) ?? "#";
  const external = !b.case;
  const cover = workImage(b.id, b.cover);
  const live = b.status === "live";
  const label = b.case ? "Open the case" : `Open ${b.links[0]?.label ?? b.name}`;
  const more = b.case ? b.links : b.links.slice(1);

  return (
    <article className="cartouche group/card relative flex h-full flex-col p-[22px] transition-colors duration-[var(--fast)] hover:border-route-text has-[a:focus-visible]:border-route-text">
      <div className="flex items-baseline justify-between gap-3">
        <p className="t-stamp text-ink">Nº {num(i)}</p>
        <p className="t-stamp-s text-right text-ink-3">{b.kind}</p>
      </div>

      <CaptureImage
        image={cover}
        alt={`${b.name}${b.cover.startsWith("foundation") ? ", from its Murmur foundation run" : ""}`}
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 44vw, 92vw"
        className="mt-3 aspect-[16/10]"
        eager={i === 0}
      />

      <h3 className="t-display-m mt-5 transition-colors duration-[var(--fast)] group-hover/card:text-route-text">{b.name}</h3>
      <div className="mt-2 flex-1">
        <p className="t-small max-w-[38ch] text-ink-2">{b.what}</p>
        {more.length ? (
          <ul className="t-small mt-2 flex flex-wrap gap-x-5">
            {more.map((l) => (
              <li key={l.href} className="relative z-10 flex min-h-11 items-center">
                <WorkLink build={b.id} href={l.href}>
                  {l.label}
                </WorkLink>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <dl className="mt-5 grid grid-cols-2 border-t-2 border-ink">
        <div className="border-r border-rule py-3 pr-4">
          <dt className="t-stamp-s text-ink-3">MVP in</dt>
          <dd className="t-h3 mt-1 text-ink">{b.time}</dd>
        </div>
        <div className="py-3 pl-4">
          <dt className="t-stamp-s text-ink-3">Status</dt>
          <dd className="t-stamp mt-2 flex items-center gap-2 text-ink">
            <span aria-hidden className={cn("size-2.5 shrink-0", live ? "bg-route" : "border-2 border-ink-3")} />
            {STATUS[b.status]}
          </dd>
        </div>
      </dl>

      <div className="border-t border-rule">
        <BuildLink
          build={b.id}
          href={href}
          external={external}
          className="inline-flex min-h-11 items-center gap-2 font-display text-[1.0625rem] font-[700] uppercase tracking-[0.1em] text-ink transition-colors duration-[var(--fast)] after:absolute after:inset-0 group-hover/card:text-route-text"
        >
          <span>
            {label}
            <span className="sr-only">: {b.name}</span>
          </span>
          <svg viewBox="0 0 16 12" aria-hidden className="h-3 w-4 shrink-0 transition-transform duration-[var(--fast)] ease-snap group-hover/card:translate-x-[3px]" fill="none">
            <path d={external ? "M3 9L13 3M7 2.5h6V8.5" : "M1 6h13M9.5 1.5L14 6l-4.5 4.5"} stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </BuildLink>
      </div>
    </article>
  );
}

/** The sixth place on the sheet is yours. */
function NextAscent() {
  return (
    <div className="flex h-full flex-col justify-center gap-4 border-2 border-dashed border-ink-2 p-[22px] max-sm:py-10">
      <p className="t-stamp-s text-ink-3">Next ascent</p>
      <h3 className="t-display-m">Yours</h3>
      <p className="t-small max-w-[34ch] text-ink-2">Bring a bare idea or a finished plan. One 30-minute call decides it.</p>
      <div className="mt-2">
        <Cta location="work" size="sm" variant="solid" />
      </div>
    </div>
  );
}

/**
 * Recent builds as a range of peaks, "Past ascents": each build is a peak as
 * high as its first working version took long (the 72-hour sprint is the
 * dashed line), then the builds themselves as framed plates. Hover and focus
 * change colour only. Reveal is opacity and transform; the peaks draw their
 * outlines once.
 */
export function Work() {
  const items = builds.map((b, i) => ({ id: b.id, n: num(i), name: b.name, time: b.time, days: parseDays(b.time) }));
  return (
    <Section id="work" stamp={work.stamp} sheet="Sheet 04">
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <h2 data-reveal className="t-display-l lg:col-span-7">
          {work.title}
        </h2>
        <p data-reveal className="t-body-l text-ink-2 lg:col-span-4 lg:col-start-9 lg:self-end">
          {work.body}
        </p>
      </div>

      <div className="mt-12 lg:mt-16">
        <Skyline items={items} />
      </div>

      <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-8">
        {builds.map((b, i) => (
          <li
            key={b.id}
            id={`work-${b.id}`}
            data-reveal
            style={{ "--reveal-i": i % 3 } as React.CSSProperties}
            className="scroll-mt-[calc(var(--header)+24px)]"
          >
            <Ascent b={b} i={i} />
          </li>
        ))}
        <li data-reveal style={{ "--reveal-i": builds.length % 3 } as React.CSSProperties}>
          <NextAscent />
        </li>
      </ol>
    </Section>
  );
}
