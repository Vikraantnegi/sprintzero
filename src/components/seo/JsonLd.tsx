import { plain } from "@/components/site/Rich";
import { STATUS } from "@/components/work/status";
import { faq, pricing } from "@/lib/content";
import {
  BOOK_PATH,
  CHANNELS,
  CONTACT_EMAIL,
  OPERATOR,
  OPERATOR_HANDLE,
  OPERATOR_LEGAL_NAME,
  PRICE,
  PRICE_INR,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";
import { type Build, workImage } from "@/lib/work";
import { SITE_DESCRIPTION, workDescription, workTitle } from "./metadata";
import { pageUpdated } from "./updated";

/**
 * Structured data (schema.org JSON-LD). Facts only, all from src/lib and
 * src/data: no ratings, reviews, phone numbers, invented dates or addresses.
 * Nodes link by @id, so the layout's Organization, Person and WebSite are
 * referenced (not repeated) by the page-level blocks.
 */

const ORG_ID = `${SITE_URL}/#organization`;
const FOUNDER_ID = `${SITE_URL}/#asuma`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const SERVICE_ID = `${SITE_URL}/#sprint`;
const HOME = `${SITE_URL}/`;
const abs = (path: string) => (path === "/" ? HOME : `${SITE_URL}${path}`);

function Script({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here: no user input reaches this data, and "<" is escaped.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Every page (root layout): the studio, its founder and the site. */
export function SiteJsonLd() {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": ORG_ID,
            name: SITE_NAME,
            legalName: OPERATOR_LEGAL_NAME,
            url: HOME,
            description: SITE_DESCRIPTION,
            email: CONTACT_EMAIL,
            logo: {
              "@type": "ImageObject",
              url: `${SITE_URL}/brand/sprintzero-mark-512.png`,
              width: 512,
              height: 512,
            },
            founder: { "@id": FOUNDER_ID },
            address: { "@type": "PostalAddress", addressLocality: "Chandigarh", addressCountry: "IN" },
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "sales",
              email: CONTACT_EMAIL,
              url: abs(BOOK_PATH),
            },
            sameAs: CHANNELS.map((c) => c.href),
          },
          {
            "@type": "Person",
            "@id": FOUNDER_ID,
            name: OPERATOR,
            alternateName: OPERATOR_HANDLE,
            url: abs("/about"),
            worksFor: { "@id": ORG_ID },
            // The @AsumaCodes channels are Asuma's own, so they identify the person as well as the studio.
            sameAs: CHANNELS.map((c) => c.href),
          },
          {
            "@type": "WebSite",
            "@id": WEBSITE_ID,
            url: HOME,
            name: SITE_NAME,
            // The short name the site's own copy uses; helps Google pick the site name.
            alternateName: "SprintZero",
            description: SITE_DESCRIPTION,
            inLanguage: "en",
            publisher: { "@id": ORG_ID },
          },
        ],
      }}
    />
  );
}

const SERVICE_DESCRIPTION = `A working MVP, built and deployed in one fixed 72-hour sprint for ${PRICE.label} (${PRICE_INR.label}), with one point of contact, ${OPERATOR}, from the first call to the handover. Within half an hour of sharing the idea, an agentic pipeline turns it into a product foundation (a PRD, a brand kit, a tech design and a roadmap of epics and stories), enough to judge the plan before booking. The repo, infrastructure and keys transfer to the client, with 30 days of support on what shipped.`;

/** Home: the one thing the studio sells, with its price range. */
export function ServiceJsonLd() {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": SERVICE_ID,
        name: "72-hour MVP sprint",
        serviceType: "MVP development",
        description: SERVICE_DESCRIPTION,
        url: HOME,
        provider: { "@id": ORG_ID },
        areaServed: "Worldwide",
        offers: [PRICE, PRICE_INR].map((p) => ({
          "@type": "Offer",
          url: abs(BOOK_PATH),
          priceCurrency: p.currency,
          priceSpecification: {
            "@type": "PriceSpecification",
            priceCurrency: p.currency,
            minPrice: p.min,
            maxPrice: p.max,
          },
          itemOffered: { "@id": SERVICE_ID },
          description: pricing.included.map(plain).join("; "),
        })),
      }}
    />
  );
}

/** Home: the FAQ section, word for word (marks stripped). */
export function FaqJsonLd() {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        url: HOME,
        inLanguage: "en",
        dateModified: pageUpdated("/"),
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: faq.items.map((item) => ({
          "@type": "Question",
          name: plain(item.q),
          acceptedAnswer: { "@type": "Answer", text: plain(item.a) },
        })),
      }}
    />
  );
}

/** A typed page node for inner pages (AboutPage, ContactPage, WebPage). */
export function PageJsonLd({
  type,
  path,
  name,
  description,
  about = "studio",
}: {
  type: "WebPage" | "AboutPage" | "ContactPage";
  path: string;
  name: string;
  description: string;
  /** What the page is about: the studio itself, or the 72-hour sprint it sells. */
  about?: "studio" | "sprint";
}) {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": type,
        "@id": abs(path),
        url: abs(path),
        name,
        description,
        inLanguage: "en",
        dateModified: pageUpdated(path),
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": about === "sprint" ? SERVICE_ID : ORG_ID },
      }}
    />
  );
}

/**
 * Which kind of software a build is, from its `kind` and `what` in work.json.
 * Sent as additionalType on a CreativeWork rather than as the @type: Google
 * treats a SoftwareApplication @type as a Software App rich result, which
 * requires a price and ratings these case studies don't have.
 */
function softwareType(b: Build) {
  const text = `${b.kind} ${b.what}`.toLowerCase();
  if (text.includes("game")) return "https://schema.org/VideoGame";
  if (text.includes("web app") || text.includes("browser")) return "https://schema.org/WebApplication";
  return undefined;
}

/** A case page: the page, its breadcrumb trail and the build itself. */
export function WorkJsonLd({ build: b }: { build: Build }) {
  if (!b.case) return null;
  const c = b.case;
  const url = abs(`/work/${b.id}`);
  const hero = workImage(b.id, c.hero);
  const image = { "@type": "ImageObject", url: `${SITE_URL}${hero.src}`, width: hero.width, height: hero.height };
  const live = b.status === "live" && b.links.length > 0;
  const additionalType = softwareType(b);

  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            "@id": url,
            url,
            name: workTitle(b),
            description: workDescription(b),
            inLanguage: "en",
            dateModified: pageUpdated(`/work/${b.id}`),
            isPartOf: { "@id": WEBSITE_ID },
            breadcrumb: { "@id": `${url}#breadcrumb` },
            mainEntity: { "@id": `${url}#build` },
            primaryImageOfPage: image,
          },
          {
            "@type": "BreadcrumbList",
            "@id": `${url}#breadcrumb`,
            itemListElement: [
              { "@type": "ListItem", position: 1, name: SITE_NAME, item: HOME },
              { "@type": "ListItem", position: 2, name: "Recent builds", item: `${SITE_URL}/#work` },
              { "@type": "ListItem", position: 3, name: b.name, item: url },
            ],
          },
          {
            "@type": "CreativeWork",
            ...(additionalType ? { additionalType } : {}),
            "@id": `${url}#build`,
            name: b.name,
            description: plain(c.summary),
            abstract: plain(b.what),
            genre: b.kind,
            url: live ? b.links[0].href : url,
            mainEntityOfPage: { "@id": url },
            image,
            creator: { "@id": ORG_ID },
            creativeWorkStatus: STATUS[b.status],
            ...(c.stack.length ? { keywords: c.stack.join(", ") } : {}),
            ...(b.links.length ? { sameAs: b.links.map((l) => l.href) } : {}),
          },
        ],
      }}
    />
  );
}
