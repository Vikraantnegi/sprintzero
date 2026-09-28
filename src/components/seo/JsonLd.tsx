import { faq, pricing } from "@/lib/content";
import {
  BOOK_PATH,
  CHANNELS,
  CONTACT_EMAIL,
  OPERATOR_LEGAL_NAME,
  PRICE,
  PRICE_INR,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

/** Facts only: no ratings, reviews, phone numbers or invented addresses. */

const ORG_ID = `${SITE_URL}/#organization`;

function Script({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here: no user input reaches this data.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function OrganizationJsonLd() {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE_NAME,
        legalName: OPERATOR_LEGAL_NAME,
        url: SITE_URL,
        email: CONTACT_EMAIL,
        logo: `${SITE_URL}/brand/sprintzero-mark-512.png`,
        sameAs: CHANNELS.map((c) => c.href),
        address: { "@type": "PostalAddress", addressLocality: "Chandigarh", addressCountry: "IN" },
      }}
    />
  );
}

export function ServiceJsonLd() {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": `${SITE_URL}/#sprint`,
        name: "72-hour MVP sprint",
        serviceType: "MVP development",
        description:
          "One operator builds and deploys a working MVP in a fixed 72-hour sprint, from a bare idea or an existing plan. The code, infrastructure and keys are handed over, with 30 days of support.",
        provider: { "@id": ORG_ID },
        areaServed: { "@type": "Place", name: "Worldwide" },
        offers: [PRICE, PRICE_INR].map((p) => ({
          "@type": "Offer",
          url: `${SITE_URL}${BOOK_PATH}`,
          priceCurrency: p.currency,
          price: p.min,
          priceSpecification: {
            "@type": "PriceSpecification",
            priceCurrency: p.currency,
            minPrice: p.min,
            maxPrice: p.max,
          },
          availability: "https://schema.org/InStock",
          itemOffered: { "@type": "Service", name: "72-hour MVP sprint" },
          description: pricing.included.join("; "),
        })),
      }}
    />
  );
}

export function FaqJsonLd() {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faq.items.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      }}
    />
  );
}
