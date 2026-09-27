import type { Metadata } from "next";
import { Closing } from "@/components/home/Closing";
import { Faq } from "@/components/home/Faq";
import { Gap } from "@/components/home/Gap";
import { Hero } from "@/components/home/Hero";
import { Operator } from "@/components/home/Operator";
import { Pricing } from "@/components/home/Pricing";
import { Sprint } from "@/components/home/Sprint";
import { Work } from "@/components/home/Work";
import { FaqJsonLd, ServiceJsonLd } from "@/components/seo/JsonLd";
import { SITE_NAME } from "@/lib/site";

const TITLE = `${SITE_NAME} · MVP development in 72 hours`;
const DESCRIPTION =
  "A one-operator studio that builds and deploys your MVP in a fixed 72-hour sprint. Bring a bare idea or a finished plan. Fixed scope, $1,500 to $2,000, and you own the code, infra and keys.";

// Nested openGraph/twitter objects replace the layout's, so restate them in full.
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, url: "/", title: TITLE, description: DESCRIPTION, locale: "en_IN" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function Home() {
  return (
    <>
      <ServiceJsonLd />
      <FaqJsonLd />
      <Hero />
      <Gap />
      <Sprint />
      <Work />
      <Pricing />
      <Operator />
      <Faq />
      <Closing />
    </>
  );
}
