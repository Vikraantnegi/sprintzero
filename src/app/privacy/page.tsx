/*
 * Plain-language description of what this site actually does with data. It has to match the code:
 * src/lib/consent.ts (the cookie choice), src/app/providers.tsx (PostHog), src/lib/analytics.ts (events, sz_ft),
 * src/components/book/* (Cal.com), src/components/work/Trailer.tsx (YouTube). Update both together.
 */
import type { Metadata } from "next";
import { PageHead } from "@/components/site/PageHead";
import { PageJsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/components/seo/metadata";
import { CONTACT_EMAIL, OPERATOR_LEGAL_NAME, OPERATOR_LOCATION, SITE_NAME } from "@/lib/site";
import { underline } from "@/lib/ui";

const TITLE = "Privacy Policy";
const DESCRIPTION = `How ${SITE_NAME} handles your data: what this site collects for bookings and analytics, the cookies it sets, who processes it and how to reach us.`;

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/privacy" });

const LAST_UPDATED = "28 September 2026";

const Mail = () => (
  <a href={`mailto:${CONTACT_EMAIL}`} className={`text-ink ${underline}`}>
    {CONTACT_EMAIL}
  </a>
);

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t-2 border-ink pt-5">
      <h2 className="t-h3 flex items-center gap-3 text-ink">
        <span className="tri" aria-hidden />
        {title}
      </h2>
      <div className="t-body flex flex-col gap-4 text-ink-2 [&>p]:max-w-[66ch]">{children}</div>
    </section>
  );
}

function Item({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-1 border-b border-rule py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
      <span className="t-stamp-s pt-1.5 text-ink-3">{term}</span>
      <span>{children}</span>
    </li>
  );
}

export default function PrivacyPage() {
  return (
    <article className="frame pb-24 pt-10 md:pt-14">
      <PageJsonLd type="WebPage" path="/privacy" name={`${TITLE} · ${SITE_NAME}`} description={DESCRIPTION} />
      <div className="mx-auto max-w-3xl">
        <PageHead stamp="Legal" title="Privacy Policy" />
        <p className="t-stamp-s mt-4 text-ink-3">Last updated · {LAST_UPDATED}</p>
        <p className="t-body-l mt-8 max-w-[62ch] text-ink-2">
          This page explains what personal data {SITE_NAME} collects when you use this website, why, who processes it, and how
          to reach us. It describes what the site actually does, in plain language. It is not a certification of any particular
          compliance regime.
        </p>

        <div className="mt-14 flex flex-col gap-12">
          <Part title="Who we are">
            <p>
              This site is operated by {OPERATOR_LEGAL_NAME}, based in {OPERATOR_LOCATION}. For privacy questions, requests or
              complaints, email <Mail />.
            </p>
          </Part>

          <Part title="What we collect">
            <ul className="border-t border-rule">
              <Item term="Booking">
                When you book a call, Cal.com collects your name, email, time zone and your answers on the booking form. If you
                used the scope builder, its summary (the kind of build, the features you picked and the estimate) is filled into the
                form for you, and you can edit it before booking. We receive the booking so we can run the call. The call itself
                runs on the video service shown when you book (Google Meet or Cal Video), which processes the call&apos;s audio and
                video.
              </Item>
              <Item term="Analytics">
                We use PostHog Cloud (EU region) to see how the site is used. It records only events we define: pages viewed and
                when you leave them, which sections you reached and how far down you scrolled, which buttons and links you used, the choices you made in the
                scope builder, and whether a booking went through. With each event it records your referring site or campaign
                link, your browser and device type, and an approximate location derived from your IP address. It does not record
                what you type, your mouse movements or your screen: click tracking, session recordings and surveys are all off.
                Visits stay anonymous; only when you complete a booking is that visit tied to the booking&apos;s ID. Your name
                and email are never sent to analytics.
              </Item>
              <Item term="Your choice">
                If your device is set to a European time zone, analytics stay off until you choose in the cookie banner, and
                nothing is stored or sent before that. Elsewhere, analytics run unless you turn them off. Anyone can change the
                choice at any time from &ldquo;Cookie settings&rdquo; at the bottom of every page; turning analytics off also
                deletes the analytics cookies.
              </Item>
              <Item term="Do-Not-Track">
                If your browser sends Do-Not-Track or Global Privacy Control, analytics never start and no banner is shown:
                PostHog is not switched on, no analytics cookie is set and nothing is sent.
              </Item>
              <Item term="Hosting & CDN">
                Every visit reaches our host and CDN. Vercel and Cloudflare process standard request data (for example IP address,
                user agent and the page requested) in their logs as part of delivering the site. Fonts and images are served from
                our own host.
              </Item>
              <Item term="Video">
                The Sukhna Lake 3D page has a YouTube trailer. Nothing from YouTube loads until you press play; then the video
                loads from youtube-nocookie.com, and YouTube (Google) processes that viewing under its own policy.
              </Item>
              <Item term="Email">
                If we send messages related to a booking or project (confirmations, handover notes, invoices), they are delivered
                via Resend and contain only what the message requires.
              </Item>
              <Item term="Contact">
                If you email us, we process whatever you include so we can reply. There is no newsletter or marketing signup on
                this site.
              </Item>
            </ul>
          </Part>

          <Part title="Why we process it">
            <p>
              To schedule and run calls, to scope and deliver the sprint work you ask for, to answer your messages, to send
              messages tied to that work, and to understand which parts of this site help people decide, so we can improve it. We
              do not use your data for advertising.
            </p>
          </Part>

          <Part title="Who processes it">
            <ul className="border-t border-rule">
              <Item term="Vercel">Website hosting; request logs for every visit</Item>
              <Item term="Cloudflare">DNS and CDN; proxies requests to the site</Item>
              <Item term="Cal.com">Scheduling and the booking form</Item>
              <Item term="Google">Google Meet and Calendar for calls; YouTube for the trailer, only if you play it</Item>
              <Item term="PostHog Cloud EU">Product analytics, only as described above</Item>
              <Item term="Resend">Transactional email</Item>
            </ul>
            <p>
              Each provider processes data under its own terms. The booking form runs inside a frame from Cal.com, so what you
              enter there is also subject to Cal.com&apos;s practices.
            </p>
          </Part>

          <Part title="Cookies and local storage">
            <ul className="border-t border-rule">
              <Item term="sz_ft">
                Our own cookie, kept for 90 days. It notes how you first arrived: the campaign tags on the link (utm_ parameters)
                or the site that referred you, and the page you landed on. It is set only when analytics run and you came from a
                campaign link or another site.
              </Item>
              <Item term="ph_…_posthog">
                PostHog&apos;s cookie and local storage entry, kept for up to a year: a random ID that tells visits apart. Set only
                when analytics run.
              </Item>
              <Item term="sz-consent">Your cookie choice (allow or not), in your browser&apos;s local storage. It is never sent anywhere.</Item>
              <Item term="sz-theme">Your day or night choice, in your browser&apos;s local storage. It is never sent anywhere.</Item>
              <Item term="Cal.com">The booking frame may set Cal.com&apos;s own cookies, under Cal.com&apos;s policy.</Item>
            </ul>
            <p>
              We don&apos;t use advertising or cross-site tracking cookies. To switch analytics off, use &ldquo;Cookie
              settings&rdquo; at the bottom of any page, turn on Do-Not-Track or Global Privacy Control, or block cookies in your
              browser settings.
            </p>
          </Part>

          <Part title="Retention">
            <p>
              We keep booking and project correspondence for as long as the engagement and its follow-ups need, then delete or
              archive it when it is no longer needed for those purposes or for business records. Analytics events are kept
              according to our PostHog project settings. The first-touch cookie expires after 90 days. Host and CDN logs follow
              Vercel&apos;s and Cloudflare&apos;s retention, and email logs last only as long as delivery and troubleshooting
              require.
            </p>
          </Part>

          <Part title="Your rights and choices">
            <p>
              You can ask what personal data we hold about you, ask us to correct it, or ask us to delete data we control, by
              emailing <Mail />. We will respond within a reasonable time. For data held by a provider (for example a Cal.com
              booking), we will help you route the request.
            </p>
            <p>We do not sell your personal data.</p>
          </Part>

          <Part title="Changes">
            <p>
              If we change how we handle data in a meaningful way, we will update this page and the date at the top.
            </p>
          </Part>
        </div>
      </div>
    </article>
  );
}
