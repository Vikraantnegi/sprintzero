/* DRAFT: requires legal review before public launch (KAN-78). Wording unchanged from the August draft apart from layout, the studio's name and punctuation. */
import type { Metadata } from "next";
import { underline } from "@/components/site/Links";
import { PageHead } from "@/components/site/PageHead";
import { CONTACT_EMAIL, OPERATOR_LEGAL_NAME, OPERATOR_LOCATION, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_NAME} handles your data.`,
  alternates: { canonical: "/privacy" },
};

/** Draft date: bump when counsel finalises (KAN-78). */
const LAST_UPDATED = "11 August 2026";

const Mail = () => (
  <a href={`mailto:${CONTACT_EMAIL}`} className={`text-ink ${underline}`}>
    {CONTACT_EMAIL}
  </a>
);

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-rule-strong pt-6">
      <h2 className="t-h3 text-ink">{title}</h2>
      <div className="t-body flex flex-col gap-4 text-ink-2">{children}</div>
    </section>
  );
}

function Item({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-1 border-b border-rule py-3 sm:grid-cols-[9rem_1fr] sm:gap-6">
      <span className="t-stamp-s pt-1 text-ink-3">{term}</span>
      <span>{children}</span>
    </li>
  );
}

export default function PrivacyPage() {
  return (
    <article className="frame pb-24 pt-10 md:pt-14">
      <div className="mx-auto max-w-3xl">
        <PageHead stamp="Legal" title="Privacy Policy" />
        <p className="t-stamp-s mt-4 text-ink-3">Draft date · {LAST_UPDATED}</p>
        <p className="t-body-l mt-8 text-ink-2">
          This page explains what personal data {SITE_NAME} collects when you use this website, why we collect it, who processes it,
          and how you can reach us. It describes our practices in plain language. It is not a certification of any particular
          compliance regime.
        </p>

        <div className="mt-14 flex flex-col gap-12">
          <Part title="Who we are">
            <p>
              This site is operated by {OPERATOR_LEGAL_NAME}, based in {OPERATOR_LOCATION}. For privacy questions or requests, email{" "}
              <Mail />.
            </p>
          </Part>

          <Part title="What we collect">
            <p>Depending on how you use the site, we may process:</p>
            <ul className="border-t border-rule">
              <Item term="Booking">
                Information you submit when scheduling a call through Cal.com (for example name, email, timezone, and any notes you
                provide on the booking form). Cal.com controls that booking interface; we receive the booking details needed to run
                the call.
              </Item>
              <Item term="Analytics">
                We use PostHog Cloud (EU region) to understand how the site is used. We honor your browser&apos;s Do-Not-Track
                setting: if it&apos;s on, we don&apos;t load analytics or capture anything for your visit. For visitors without
                Do-Not-Track, PostHog collects usage data such as pages viewed, referrer, device and browser information, and
                approximate location derived from IP. We only build a persistent profile for people who identify themselves to us
                (for example by booking a call); anonymous browsing stays anonymous. We use this to improve the site, not to sell
                profiles.
              </Item>
              <Item term="Hosting & CDN">
                Every visit hits our host and CDN. Vercel and Cloudflare process standard request data (for example IP address,
                user agent, and request URL) in server and edge logs as part of delivering the site.
              </Item>
              <Item term="Email">
                If we send transactional messages related to a booking or project (confirmations, handoff notes, invoices), those
                are delivered via Resend. Content is limited to what the message requires.
              </Item>
              <Item term="Contact">
                If you email us directly, we process whatever you include in that message so we can reply. We do not run a separate
                marketing signup form on this site today.
              </Item>
            </ul>
          </Part>

          <Part title="Why we process it">
            <p>
              We use this information to schedule and run calls, scope and deliver sprint work you request, respond to inquiries,
              send transactional messages tied to that work, and improve the reliability and clarity of this website.
            </p>
          </Part>

          <Part title="Where it is processed">
            <p>We rely on the following processors for the functions above:</p>
            <ul className="border-t border-rule">
              <Item term="Vercel">Website hosting; processes request logs (IP, request metadata) for every visit</Item>
              <Item term="Cloudflare">DNS, CDN, and email-address protection; proxies requests to the site</Item>
              <Item term="Cal.com">Scheduling and booking forms</Item>
              <Item term="PostHog Cloud EU">Product analytics (Do-Not-Track respected; identified-only profiles)</Item>
              <Item term="Resend">Transactional email delivery</Item>
            </ul>
            <p>
              Each provider processes data under their own terms and infrastructure. We do not control the full UI or backend of
              Cal.com&apos;s booking flow; fields you enter there are subject to Cal.com&apos;s practices as well as ours once we
              receive the booking.
            </p>
          </Part>

          <Part title="Cookies and Do-Not-Track">
            <p>
              When analytics run, PostHog may set cookies or use local storage to tell sessions apart, and we keep a small cookie
              recording how you first arrived (for example a campaign link). We honor the Do-Not-Track signal your browser can send:
              with it on, analytics don&apos;t load. You can also clear or block cookies through your browser settings. We don&apos;t
              currently show a cookie consent banner; a fuller consent flow is under review before we take on paying clients
              (KAN-78). Your day or night theme choice is stored in your browser only.
            </p>
          </Part>

          <Part title="Retention">
            <p>
              We keep booking and project-related correspondence for as long as needed to deliver the engagement and handle
              follow-ups, then delete or archive it when it is no longer required for those purposes or for legitimate business
              records. Analytics events are retained according to our PostHog project settings (with no capture when Do-Not-Track
              is on). Host and CDN logs follow Vercel and Cloudflare retention defaults. Email logs exist only as long as delivery and
              troubleshooting require.
            </p>
          </Part>

          <Part title="Your rights and choices">
            <p>
              You can ask us what personal data we hold about you, request a correction, or ask us to delete data we control, by
              emailing <Mail />. We will respond in a reasonable time. Some data lives with processors (for example a Cal.com
              booking); we will help you route those requests where we can.
            </p>
            <p>We do not sell your personal data.</p>
          </Part>

          <Part title="Changes">
            <p>
              If we change how we handle data in a material way, we will update this page and the draft or last-updated date above.
              Continued use of the site after an update means you have seen the revised description of our practices.
            </p>
          </Part>

          <p className="t-stamp-s border-t border-rule pt-6 text-ink-3">Draft for legal review · KAN-78 · not final counsel</p>
        </div>
      </div>
    </article>
  );
}
