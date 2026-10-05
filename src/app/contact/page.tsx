import type { Metadata } from "next";
import { Cta } from "@/components/site/Cta";
import { Block, PageHead } from "@/components/site/PageHead";
import { Rich } from "@/components/site/Rich";
import { TickBullet } from "@/components/site/Section";
import { PageJsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/components/seo/metadata";
import { CONTACT_EMAIL, OPERATOR, SITE_NAME } from "@/lib/site";
import { underline } from "@/lib/ui";

const TITLE = "Contact";
const DESCRIPTION = `Contact ${SITE_NAME}, the 72-hour MVP studio: email ${OPERATOR}, your one point of contact, at ${CONTACT_EMAIL}, or book a 30-minute call.`;

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/contact" });

const SUPPORT = [
  "**Thirty days after handover:** bug fixes and questions on what shipped",
  "**After that,** support is billed",
  "**New features** are a new scope and a new quote, not an open retainer",
];

export default function ContactPage() {
  return (
    <section data-section="contact" data-label="Contact" className="frame pb-24 pt-10 md:pt-14">
      <PageJsonLd type="ContactPage" path="/contact" name={`${TITLE} · ${SITE_NAME}`} description={DESCRIPTION} />
      <PageHead
        stamp="Contact"
        title="Reach your point of contact, not a ticket queue."
        intro="Email goes straight to **Asuma**, the person who would run your sprint."
      />

      <div className="mt-14 flex flex-col gap-14 md:mt-16">
        <Block title="Email">
          <div data-reveal className="cartouche p-6 sm:p-8">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className={`t-display-m inline-block break-all !normal-case !tracking-normal text-ink hover:text-route-text ${underline}`}
            >
              {CONTACT_EMAIL}
            </a>
          </div>
        </Block>

        <Block title="Support">
          <ul className="flex flex-col gap-3">
            {SUPPORT.map((s) => (
              <li key={s} className="t-body-l flex gap-3 text-ink-2">
                <TickBullet />
                <span>
                  <Rich text={s} />
                </span>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Scoping a sprint?">
          <div data-reveal className="cartouche p-6 sm:p-8">
            <p className="t-body-l text-ink-2">
              <Rich text="**A 30-minute call is faster than email for that.** You'll leave knowing whether it fits 72 hours and what it costs." />
            </p>
            <div className="mt-6">
              <Cta location="contact" size="lg" full />
            </div>
          </div>
        </Block>
      </div>
    </section>
  );
}
