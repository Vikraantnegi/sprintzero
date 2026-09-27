"use client";

import Link from "next/link";
import { Overprint } from "@/components/brand/Ink";
import { RisoImage } from "@/components/brand/RisoImage";
import { Section } from "@/components/site/Section";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { work } from "@/lib/content";
import { buildHref, builds, workImage, type Build } from "@/lib/work";

/** Each issue sits a little crooked on the wall; hover straightens it. */
const TILT = [-1.4, 0.9, -0.7, 1.2, -1];

function Issue({ b, i }: { b: Build; i: number }) {
  const href = buildHref(b) ?? "#";
  const external = !b.case;
  const cover = workImage(b.id, b.cover);
  const ink = i % 2 === 0 ? "pink" : "green";
  const inner = (
    <>
      <div className="flex items-baseline justify-between gap-3 px-5 pt-4">
        <p className="t-stamp text-ink">No. {String(i + 1).padStart(2, "0")}</p>
        <p className="t-stamp-s text-ink-2">{b.kind}</p>
      </div>
      <div className="mx-5 mt-3 border-2 border-ink">
        <RisoImage
          image={cover}
          alt={`${b.name}${b.cover.startsWith("foundation") ? ", from its Murmur foundation run" : ""}`}
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw"
          ink={ink}
          className="aspect-[4/3]"
        />
      </div>
      <div className="relative px-5 pb-6 pt-5">
        <h3 className="t-display-m">
          <Overprint offset="0.035em 0.03em">{b.name}</Overprint>
        </h3>
        <p className="t-small mt-2 max-w-[34ch] text-ink-2">{b.what}</p>
        <div className="mt-5 flex items-end justify-between">
          <span
            className="stamp-land t-stamp inline-block rounded-[var(--radius-print)] border-2 border-pink-text px-2.5 py-1 text-pink-text"
            style={{ "--stamp-rot": `${i % 2 ? 3 : -4}deg` } as React.CSSProperties}
          >
            MVP in {b.time}
          </span>
          <span aria-hidden className="text-ink transition-transform duration-[var(--base)] ease-snap group-hover:translate-x-1">
            <svg viewBox="0 0 16 16" className="size-5">
              <path d={external ? "M4 12L12 4M6 4h6v6" : "M2 8h11M9 4l4 4-4 4"} fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </span>
        </div>
      </div>
    </>
  );
  const cls = cn(
    "group block h-full border-2 border-ink transition-transform duration-[var(--slow)] ease-settle [transform:rotate(var(--tilt))] hover:[transform:translateY(-4px)] focus-visible:[transform:none]",
    ink === "pink" ? "bg-tint-pink" : "bg-tint-green",
  );
  const style = { "--tilt": `${TILT[i % TILT.length]}deg` } as React.CSSProperties;
  return external ? (
    <a href={href} target="_blank" rel="noopener" className={cls} style={style} onClick={() => track.workLinkClicked(b.id, href)}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls} style={style} onClick={() => track.workLinkClicked(b.id, href)}>
      {inner}
    </Link>
  );
}

/**
 * Recent builds as a zine wall: each build is an issue with a riso-duotone
 * cover (full colour on hover), its MVP time as a rubber stamp, and a
 * slight tilt that straightens when you point at it. Transform and opacity only.
 */
export function Work() {
  return (
    <Section id="work" stamp={work.stamp}>
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <h2 data-reveal className="t-display-l lg:col-span-7">
          <Overprint>{work.title}</Overprint>
        </h2>
        <p data-reveal className="t-body-l text-ink-2 lg:col-span-4 lg:col-start-9 lg:self-end">
          {work.body}
        </p>
      </div>

      <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
        {builds.map((b, i) => (
          <li
            key={b.id}
            id={`work-${b.id}`}
            data-reveal
            style={{ "--reveal-i": i % 3 } as React.CSSProperties}
            className="scroll-mt-[calc(var(--header)+24px)]"
          >
            <Issue b={b} i={i} />
          </li>
        ))}
      </ol>
    </Section>
  );
}
