import type { Metadata } from "next";
import { SchedulerPanel } from "@/components/book/SchedulerPanel";
import { Overprint } from "@/components/brand/Ink";
import { MurmurLink } from "@/components/site/Links";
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
      <div className="grid gap-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-10">
        <div className="lg:col-span-4 lg:row-start-1">
          <p className="t-stamp flex items-center gap-3 text-ink">
            <span className="size-2.5 rounded-full bg-pink" aria-hidden />
            {booking.stamp}
          </p>
          {/* Non-breaking hyphen: never split "30-minute" across lines. */}
          <h1 className="t-display-l mt-6">
            <Overprint>{booking.title.replace("30-minute", "30‑minute")}</Overprint>
          </h1>
          <p className="t-body-l mt-5 text-ink-2">{booking.body}</p>
        </div>

        <div className="lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1">
          <SchedulerPanel />
        </div>

        <div className="flex flex-col gap-9 lg:col-span-4 lg:row-start-2">
          <div>
            <p className="t-stamp-s mb-3 border-t-2 border-ink pt-4 text-ink-3">On the call</p>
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
            <p className="t-stamp-s mb-3 border-t-2 border-ink pt-4 text-ink-3">What to bring</p>
            <p className="t-body text-ink-2">{booking.bring}</p>
            <p className="t-small mt-3 text-ink-2">
              Want a plan before the call?{" "}
              <MurmurLink location="book">Murmur makes one from a voice memo</MurmurLink>
            </p>
          </div>
          <div>
            <p className="t-stamp-s mb-3 border-t-2 border-ink pt-4 text-ink-3">After the call</p>
            <ol className="flex flex-col gap-2.5">
              {booking.after.map((a, i) => (
                <li key={a} className="t-body flex gap-3 text-ink-2">
                  <span className="t-stamp-s mt-[0.3em] w-5 shrink-0 text-ink-3">0{i + 1}</span>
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
