"use client";

import { Overprint } from "@/components/brand/Ink";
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
          <Overprint>{faq.title}</Overprint>
        </h2>
        <div className="border-t-2 border-ink lg:col-span-8">
          {faq.items.map((item) => (
            <details
              key={item.q}
              className="group border-b border-rule"
              onToggle={(e) => {
                if ((e.currentTarget as HTMLDetailsElement).open) track.faqOpened(item.q);
              }}
            >
              <summary className="flex cursor-pointer items-start justify-between gap-6 py-5 transition-colors duration-[var(--fast)] hover:text-pink-text md:px-3">
                <span className="t-h3">{item.q}</span>
                <span aria-hidden className="relative mt-1.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-pink text-on-ink transition-transform duration-[var(--base)] ease-snap group-open:rotate-90">
                  <span className="absolute h-[2px] w-2.5 bg-current" />
                  <span className="absolute h-2.5 w-[2px] bg-current transition-transform duration-[var(--base)] ease-snap group-open:scale-y-0" />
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
