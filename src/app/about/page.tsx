import type { Metadata } from "next";
import { Cta } from "@/components/site/Cta";
import { Outbound, WorkLink } from "@/components/site/Links";
import { Block, PageHead } from "@/components/site/PageHead";
import { Rich } from "@/components/site/Rich";
import { PageJsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/components/seo/metadata";
import { operator } from "@/lib/content";
import { builds } from "@/lib/work";
import { CAPACITY, CHANNELS, OPERATOR, OPERATOR_HANDLE, SITE_NAME } from "@/lib/site";
import { underline } from "@/lib/ui";

const TITLE = "About the 72-hour MVP studio";
const DESCRIPTION = `${SITE_NAME} builds MVPs in fixed 72-hour sprints, with ${OPERATOR} as one point of contact from first call to handover. ${builds.length} MVPs built, each in a week or less.`;

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/about" });

/** One figure on the ridge: three contours and the route marker. Static, decorative. */
function Ridge() {
  return (
    <svg viewBox="0 0 240 150" aria-hidden className="block h-auto w-full" fill="none">
      <path d="M12 128C40 112 62 118 92 100S150 64 176 74s46 26 54 54" className="stroke-cont" strokeWidth="1" />
      <path d="M44 128C66 110 84 112 108 96S150 80 172 90s32 18 38 38" className="stroke-cont" strokeWidth="1" />
      <path d="M86 128C100 112 112 108 128 100s34-8 42 4 12 14 16 24" className="stroke-idx" strokeWidth="1.5" />
      <path d="M126 128C134 118 142 114 152 112s18 2 22 16" className="stroke-cont" strokeWidth="1" />
      <path d="M12 140H230" className="stroke-ink" strokeWidth="2" />
      <path d="M146 112l7-14 7 14z" className="fill-route stroke-none" />
    </svg>
  );
}

export default function AboutPage() {
  return (
    <section data-section="about" data-label="About" className="frame pb-24 pt-10 md:pt-14">
      <PageJsonLd type="AboutPage" path="/about" name={`${TITLE} · ${SITE_NAME}`} description={DESCRIPTION} />
      <PageHead
        stamp="About"
        title="A studio with one point of contact."
        intro="SprintZero Studios builds MVPs in fixed 72-hour sprints. You deal with **one person, Asuma**, from the first call to the handover: the person who scopes your MVP is the person who builds it, deploys it and hands you the keys."
      />

      <div className="mt-14 flex flex-col gap-14 md:mt-16">
        <div data-reveal className="cartouche grid gap-8 p-6 sm:p-8 md:grid-cols-12 md:gap-10 md:p-10">
          <div className="md:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <p className="t-stamp flex items-center gap-3 whitespace-nowrap text-ink">
                <span className="tri" aria-hidden />
                {operator.stamp}
              </p>
            </div>
            <h2 className="t-display-m mt-5">{OPERATOR}</h2>
            <p className="t-body-l mt-2 text-ink-2">{operator.title}</p>
            <ul className="mt-8 grid grid-cols-3 border-t border-rule">
              {operator.facts.map((f) => (
                <li key={f.label} className="flex flex-col gap-2 border-r border-rule py-4 pl-3 pr-2 first:pl-0 last:border-r-0">
                  <span className="t-numeral !text-[clamp(2rem,1.4rem+2.6vw,3.25rem)] !leading-none text-ink">{f.value}</span>
                  <span className="t-stamp-s text-ink-3">{f.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="hidden items-end md:col-span-5 md:flex">
            <Ridge />
          </div>
        </div>

        <Block title="Why 72 hours">
          <p data-reveal className="t-body-l text-ink-2">
            <Rich text="**A hard clock and a fixed scope beat an open-ended retainer.** The scope is agreed in writing before anything starts, so the 72 hours go to __building, not meetings__. When something doesn't fit, it's cut or moved on the call, not discovered on day three." />
          </p>
        </Block>

        <Block title="Where the plan comes from">
          <p data-reveal className="t-body-l text-ink-2">
            <Rich text="Share a bare idea on the call and our __agentic pipeline__ turns it into a product foundation **within half an hour**: a PRD, a brand kit, a tech design and a roadmap of epics and stories, ==enough to judge the plan before you book==. Bring your own documents and the build starts from those." />
          </p>
        </Block>

        <Block title="Track record">
          <p className="t-body-l mb-6 text-ink-2">
            <Rich text={`**${builds.length} MVPs, each built in a week or less.** Every time below is how long the first working version took.`} />
          </p>
          <ul className="border-t border-rule">
            {builds.map((b) => (
              <li key={b.id} className="grid gap-1 border-b border-rule py-5 sm:grid-cols-[1fr_auto] sm:gap-6">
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

        <Block title="Availability">
          <p data-reveal className="t-body-l text-ink-2">
            <Rich text={`**By design, SprintZero takes on ${CAPACITY}**, so every build gets full attention. Most sprints run Friday to Sunday; urgent ones can run midweek.`} />
          </p>
        </Block>

        <Block title={`Built in public as ${OPERATOR_HANDLE}`}>
          <p className="t-body text-ink-2">
            <Rich text="**Work, process and shipping notes**, under one handle everywhere." />
          </p>
          <div className="t-small mt-4 flex flex-wrap gap-6">
            {CHANNELS.map((c) => (
              <a key={c.href} href={c.href} target="_blank" rel="noopener" className="group inline-flex items-center gap-1.5 text-ink-2 hover:text-ink">
                <span className={underline}>{c.label}</span>
                <Outbound />
              </a>
            ))}
          </div>
        </Block>

        <div className="border-t-2 border-ink pt-10">
          <Cta location="about" size="lg" full />
        </div>
      </div>
    </section>
  );
}
