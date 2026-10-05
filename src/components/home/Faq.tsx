"use client";

import { MurmurLink } from "@/components/site/Links";
import { Section } from "@/components/site/Section";
import { track } from "@/lib/analytics";
import { faq } from "@/lib/content";

/**
 * details/summary, so every answer is in the HTML (search, AI crawlers,
 * no-JS). Each question is a ruled row on the sheet with a route-red marker
 * built from two bars: when the row opens the vertical bar turns onto the
 * horizontal one (a minus) and the square fills in. The answer slides open and
 * closed (see .faq-item in globals.css; browsers without ::details-content
 * support just open and close at once).
 */
export function Faq() {
  return (
    <Section id="faq" stamp={faq.stamp} sheet="Sheet 07" tone="sunk">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <h2 data-reveal className="t-display-l lg:sticky lg:top-[calc(var(--header)+32px)]">
            {faq.title}
          </h2>
        </div>
        <div data-reveal className="border-t-2 border-ink lg:col-span-8">
          {faq.items.map((item, i) => (
            <details
              key={item.q}
              className="faq-item group border-b border-rule-strong"
              onToggle={(e) => {
                if ((e.currentTarget as HTMLDetailsElement).open) track.faqOpened(item.q);
              }}
            >
              <summary className="grid min-h-16 cursor-pointer grid-cols-[2rem_1fr_2rem] items-start gap-x-3 py-5 transition-colors duration-[var(--fast)] hover:text-route-text sm:grid-cols-[3rem_1fr_2rem] sm:gap-x-4">
                <span aria-hidden className="t-stamp-s pt-[0.4rem] text-route-text">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="t-h3">{item.q}</span>
                <span
                  aria-hidden
                  className="relative mt-px block size-8 shrink-0 border-2 border-route text-route transition-colors duration-[var(--fast)] group-open:bg-route group-open:text-on-route"
                >
                  <span className="absolute left-1/2 top-1/2 h-[2px] w-3.5 -translate-x-1/2 -translate-y-1/2 bg-current" />
                  <span className="absolute left-1/2 top-1/2 h-3.5 w-[2px] -translate-x-1/2 -translate-y-1/2 bg-current transition-transform duration-[var(--base)] ease-snap group-open:rotate-90" />
                </span>
              </summary>
              <div className="pb-8 pl-[2.75rem] pr-2 sm:pl-[4rem] sm:pr-12">
                <p className="t-body max-w-2xl text-ink-2">{item.a}</p>
                {item.murmur ? (
                  <p className="t-small mt-3 text-ink-2">
                    {item.murmur}{" "}
                    <MurmurLink location="faq">Try Murmur</MurmurLink>
                  </p>
                ) : null}
              </div>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
