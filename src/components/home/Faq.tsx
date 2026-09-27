"use client";

import { MurmurLink } from "@/components/site/Links";
import { Section } from "@/components/site/Section";
import { track } from "@/lib/analytics";
import { faq } from "@/lib/content";

/**
 * details/summary, so every answer is in the HTML (search, AI crawlers,
 * no-JS). The plus loses its vertical stroke when open (transform only).
 */
export function Faq() {
  return (
    <Section id="faq" stamp={faq.stamp}>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <h2 data-reveal className="t-display-l lg:col-span-4">
          {faq.title}
        </h2>
        <div className="border-t border-rule-strong lg:col-span-8">
          {faq.items.map((item) => (
            <details
              key={item.q}
              className="group border-b border-rule"
              onToggle={(e) => {
                if ((e.currentTarget as HTMLDetailsElement).open) track.faqOpened(item.q);
              }}
            >
              <summary className="flex cursor-pointer items-start justify-between gap-6 py-5 transition-colors duration-[var(--fast)] hover:text-signal-text md:px-3">
                <span className="t-h3">{item.q}</span>
                <span aria-hidden className="relative mt-2 size-3.5 shrink-0">
                  <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 bg-current" />
                  <span className="absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 bg-current transition-transform duration-[var(--base)] ease-snap group-open:scale-y-0" />
                </span>
              </summary>
              <div className="pb-7 md:px-3">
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
