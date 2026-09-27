import type { Metadata } from "next";
import { Cta } from "@/components/site/Cta";
import { MurmurLink, Outbound, underline, WorkLink } from "@/components/site/Links";
import { Block, PageHead } from "@/components/site/PageHead";
import { work } from "@/lib/content";
import { CAPACITY, CHANNELS, OPERATOR_HANDLE, OPERATOR_LOCATION, SITE_NAME } from "@/lib/site";

const TITLE = "About";
const DESCRIPTION =
  "SprintZero Studios is one operator, Asuma, in Chandigarh: fixed-scope MVPs built and deployed in 72-hour sprints, with the code, infra and keys handed over.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/about" },
  openGraph: { type: "website", siteName: SITE_NAME, url: "/about", title: `${TITLE} · ${SITE_NAME}`, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: `${TITLE} · ${SITE_NAME}`, description: DESCRIPTION },
};

export default function AboutPage() {
  return (
    <section data-section="about" data-label="About" className="frame pb-24 pt-10 md:pt-14">
      <PageHead
        stamp="About"
        title="One operator. No agency theatre."
        intro={`SprintZero Studios is Asuma, working alone from ${OPERATOR_LOCATION}. The person who scopes your MVP on the call is the person who builds it, deploys it and hands you the keys.`}
      />

      <div className="mt-16 flex flex-col gap-14">
        <Block title="Why 72 hours">
          <p className="t-body-l text-ink-2">
            A hard clock and a fixed scope beat an open-ended retainer. The scope is agreed in writing before anything starts, so the 72
            hours go to building rather than meetings. When something doesn&apos;t fit, it&apos;s cut or moved on the call, not
            discovered on day three.
          </p>
        </Block>

        <Block title="Where the plan comes from">
          <p className="t-body-l text-ink-2">
            Bring a bare idea and the call becomes the plan: Murmur, the studio&apos;s own product, turns it into a PRD, a brand kit, a
            tech design and a Jira board at the start of the sprint. Bring your own documents and the build starts from those.
          </p>
          <MurmurLink location="about" className="t-small mt-4">
            See what Murmur makes
          </MurmurLink>
        </Block>

        <Block title="What exists already">
          <ul className="border-t border-rule">
            {work.builds.map((b) => (
              <li key={b.id} className="grid gap-1 border-b border-rule py-4 sm:grid-cols-[1fr_auto] sm:gap-6">
                <div>
                  <p className="t-h3 text-ink">
                    {b.name} <span className="t-stamp-s ml-2 text-ink-3">MVP in {b.time}</span>
                  </p>
                  <p className="t-small mt-1 text-ink-2">{b.what}</p>
                </div>
                <div className="t-small flex flex-col gap-1 sm:items-end">
                  {b.links.map((l) => (
                    <WorkLink key={l.href} build={b.id} href={l.href}>
                      {l.label}
                    </WorkLink>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Capacity">
          <p className="t-body-l text-ink-2">
            One person means small capacity: {CAPACITY}. Most sprints run Friday to Sunday; urgent ones can run midweek.
          </p>
        </Block>

        <Block title={`Built in public as ${OPERATOR_HANDLE}`}>
          <p className="t-body text-ink-2">Work, process and shipping notes, under one handle everywhere.</p>
          <div className="t-small mt-4 flex flex-wrap gap-6">
            {CHANNELS.map((c) => (
              <a key={c.href} href={c.href} target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 text-ink-2 hover:text-ink">
                <span className={underline}>{c.label}</span>
                <Outbound />
              </a>
            ))}
          </div>
        </Block>

        <div className="border-t border-rule-strong pt-10">
          <Cta location="about" size="lg" full />
        </div>
      </div>
    </section>
  );
}
