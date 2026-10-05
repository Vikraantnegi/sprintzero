import type { Metadata } from "next";
import { SchedulerPanel } from "@/components/book/SchedulerPanel";
import { MurmurLink } from "@/components/site/Links";
import { PageHead } from "@/components/site/PageHead";
import { TickBullet } from "@/components/site/Section";
import { booking } from "@/lib/booking";
import { SITE_NAME } from "@/lib/site";

const TITLE = "Book a 30-minute call";
const DESCRIPTION =
  "Book a 30-minute call with SprintZero Studios. Talk through what you want shipped, whether it fits a 72-hour sprint, and what it would cost.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/book" },
  openGraph: { type: "website", siteName: SITE_NAME, url: "/book", title: `${TITLE} · ${SITE_NAME}`, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: `${TITLE} · ${SITE_NAME}`, description: DESCRIPTION },
};

export default function BookPage() {
  return (
    <section data-section="book" data-label="Book" className="frame pb-24 pt-10 md:pt-14">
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
            <p className="t-stamp-s mb-3 flex items-center gap-2.5 border-t-2 border-ink pt-4 text-ink">
              <span className="tri" aria-hidden />
              On the call
            </p>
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
            <p className="t-stamp-s mb-3 flex items-center gap-2.5 border-t-2 border-ink pt-4 text-ink">
              <span className="tri" aria-hidden />
              What to bring
            </p>
            <p className="t-body text-ink-2">{booking.bring}</p>
            <p className="t-small mt-3 text-ink-2">Want a plan before the call? Murmur makes one from a voice memo.</p>
            <MurmurLink location="book" className="t-small mt-1.5">
              Try Murmur
            </MurmurLink>
          </div>
          <div>
            <p className="t-stamp-s mb-3 flex items-center gap-2.5 border-t-2 border-ink pt-4 text-ink">
              <span className="tri" aria-hidden />
              After the call
            </p>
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
