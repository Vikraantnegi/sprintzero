"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Section } from "@/components/site/Section";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { work } from "@/lib/content";
import { buildHref, builds, workImage, type Build } from "@/lib/work";

const coverCaption = (b: Build) => (b.cover.startsWith("foundation") ? "Foundation · Murmur run" : "Live");

/**
 * Recent builds. Desktop: a ruled list beside a sticky preview frame that swaps
 * to the hovered or focused build (crossfade plus a short slide in the
 * direction you're moving; transform and opacity only). Mobile: each row
 * carries its own image. Rows open the case page, or the live product.
 */
export function Work() {
  const [active, setActive] = useState(0);
  const focus = (i: number) => setActive(i);

  const current = builds[active];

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

      <div className="mt-14 grid gap-8 lg:grid-cols-12">
        <ol className="border-t border-rule-strong lg:col-span-7">
          {builds.map((b, i) => {
            const href = buildHref(b) ?? "#";
            const external = !b.case;
            const cover = workImage(b.id, b.cover);
            const inner = (
              <>
                <div className="relative mb-5 aspect-[16/10] overflow-hidden border border-rule bg-bg-2 lg:hidden">
                  <Image
                    src={cover.src}
                    alt={`${b.name}: ${coverCaption(b).toLowerCase()}`}
                    fill
                    sizes="(max-width: 1024px) 92vw, 1px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-2 sm:grid-cols-[3rem_1fr_7rem_1.5rem]">
                  <p className="t-stamp-s text-ink-3">{String(i + 1).padStart(2, "0")}</p>
                  <div>
                    <h3 className="t-display-m text-ink transition-transform duration-[var(--base)] ease-snap group-hover:translate-x-1">
                      {b.name}
                    </h3>
                    <p className="t-small mt-2 max-w-md text-ink-2">{b.what}</p>
                  </div>
                  <p className="text-right sm:text-left">
                    <span className="t-stamp-s block text-ink-3">MVP in</span>
                    <span className="t-display-m text-ink [font-stretch:80%]">{b.time}</span>
                  </p>
                  <span
                    aria-hidden
                    className="hidden size-6 items-center justify-center self-center text-ink-3 transition-transform duration-[var(--base)] ease-snap group-hover:translate-x-1 group-hover:text-signal-text sm:flex"
                  >
                    <svg viewBox="0 0 16 16" className="size-4">
                      <path
                        d={external ? "M4 12L12 4M6 4h6v6" : "M2 8h11M9 4l4 4-4 4"}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </span>
                </div>
              </>
            );
            const rowClass = cn(
              "group block border-b border-rule py-7 transition-colors duration-[var(--fast)] lg:px-3",
              active === i ? "lg:bg-signal-wash" : "hover:bg-signal-wash",
            );
            return (
              <li
                key={b.id}
                id={`work-${b.id}`}
                data-reveal
                style={{ "--reveal-i": i } as React.CSSProperties}
                className="scroll-mt-[calc(var(--header)+24px)]"
                onPointerEnter={() => focus(i)}
                onFocusCapture={() => focus(i)}
              >
                {external ? (
                  <a href={href} target="_blank" rel="noopener" className={rowClass} onClick={() => track.workLinkClicked(b.id, href)}>
                    {inner}
                  </a>
                ) : (
                  <Link href={href} className={rowClass} onClick={() => track.workLinkClicked(b.id, href)}>
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>

        {/* The preview frame (desktop). All covers stacked; only the active one is opaque. */}
        <div className="hidden lg:col-span-5 lg:block">
          <figure className="sticky top-[calc(var(--header)+40px)] border border-rule-strong bg-surface" aria-hidden>
            <figcaption className="flex items-center justify-between border-b border-rule-strong px-4 py-2.5">
              <span className="t-stamp-s text-ink-2">{current.name}</span>
              <span className="t-stamp-s text-ink-3">{coverCaption(current)}</span>
            </figcaption>
            <div className="relative aspect-[16/11] overflow-hidden bg-bg-2">
              {builds.map((b, i) => {
                const cover = workImage(b.id, b.cover);
                const state = i === active ? "on" : "off";
                return (
                  <div
                    key={b.id}
                    className="absolute inset-0 transition-[opacity,transform] duration-[var(--slow)] ease-snap"
                    style={{
                      opacity: state === "on" ? 1 : 0,
                      // Builds above the active one wait just above, builds below just below:
                      // moving down the list, the new image rises into place; moving up, it drops.
                      transform: state === "on" ? "translateY(0)" : `translateY(${i < active ? -14 : 14}px)`,
                    }}
                  >
                    <Image src={cover.src} alt="" fill sizes="(min-width: 1024px) 34vw, 1px" className="object-cover object-top" />
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="t-stamp-s text-ink-3">{current.kind}</span>
              <span className="t-stamp-s text-ink-2">MVP in {current.time}</span>
            </div>
          </figure>
        </div>
      </div>
    </Section>
  );
}
