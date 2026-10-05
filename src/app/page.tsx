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
import { SITE_DESCRIPTION, SITE_TITLE, pageMetadata } from "@/components/seo/metadata";

export const metadata: Metadata = pageMetadata({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: "/", absolute: true });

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
