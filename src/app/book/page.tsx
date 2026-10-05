import type { Metadata } from "next";
import { SchedulerPanel } from "@/components/book/SchedulerPanel";
import { PageHead } from "@/components/site/PageHead";
import { Scribble } from "@/components/site/Scribble";
import { TickBullet } from "@/components/site/Section";
import { PageJsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/components/seo/metadata";
import { booking } from "@/lib/booking";
import { BOOK_PATH, CTA_LABEL, PRICE, SITE_NAME } from "@/lib/site";

const TITLE = CTA_LABEL;
const DESCRIPTION = `${CTA_LABEL} about your MVP. Leave knowing whether it fits a 72-hour sprint, what's in scope and what it costs: ${PRICE.label}, fixed in writing.`;

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: BOOK_PATH });

export default function BookPage() {
  return (
    <section data-section="book" data-label="Book" className="frame pb-24 pt-10 md:pt-14">
      <PageJsonLd type="WebPage" path={BOOK_PATH} name={`${TITLE} · ${SITE_NAME}`} description={DESCRIPTION} about="sprint" />
      {/* Non-breaking hyphen: never split "30-minute" across lines. */}
      <PageHead stamp={booking.stamp} title={booking.title.replace("30-minute", "30‑minute")} intro={booking.body} />

      {/*
        Cal switches to its stacked phone layout below ~790px of width, so the booker gets
        nine of twelve columns from xl (1280) and the full width below that; the notes sit
        beside it on xl and under it otherwise.
      */}
      <div className="mt-10 grid gap-10 md:mt-12 xl:grid-cols-12 xl:gap-x-10">
        <div className="xl:col-span-9 xl:col-start-4 xl:row-start-1">
          <SchedulerPanel />
        </div>

        <div className="grid content-start gap-9 md:grid-cols-3 md:gap-8 xl:col-span-3 xl:col-start-1 xl:row-start-1 xl:grid-cols-1 xl:gap-9">
          <div>
            <h2 className="t-stamp-s mb-3 flex items-center gap-2.5 border-t-2 border-ink pt-4 text-ink">
              <span className="tri" aria-hidden />
              On the call
            </h2>
            <ul className="flex flex-col gap-2.5">
              {booking.covers.map((c) => (
                <li key={c} className="t-body flex gap-3 text-ink">
                  <TickBullet />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="t-stamp-s mb-3 flex items-center gap-2.5 border-t-2 border-ink pt-4 text-ink">
              <span className="tri" aria-hidden />
              What to bring
            </h2>
            <p data-reveal className="t-body text-ink-2">
              <strong className="font-semibold text-ink">{booking.bring.lead}</strong>
              {booking.bring.before}
              <Scribble>{booking.bring.emphasis}</Scribble>
              {booking.bring.after}
            </p>
          </div>
          <div>
            <h2 className="t-stamp-s mb-3 flex items-center gap-2.5 border-t-2 border-ink pt-4 text-ink">
              <span className="tri" aria-hidden />
              After the call
            </h2>
            <ol className="flex flex-col gap-2.5">
              {booking.after.map((a, i) => (
                <li key={a} className="t-body flex gap-3 text-ink-2">
                  <span className="t-stamp-s mt-[0.3em] w-5 shrink-0 text-route-text">0{i + 1}</span>
                  {a}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
