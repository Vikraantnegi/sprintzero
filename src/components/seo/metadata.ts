import type { Metadata } from "next";
import defaultCard from "@/app/opengraph-image.png";
import { OPERATOR_HANDLE, PRICE, SITE_NAME } from "@/lib/site";
import type { Build } from "@/lib/work";

/**
 * Shared metadata for every page. Next merges metadata shallowly: a page that
 * sets `openGraph` or `twitter` replaces the layout's whole object (images
 * included), so pageMetadata() always restates title, description, url and image.
 * Descriptions are aimed at 140 to 160 characters and lead with the offer.
 */

export const SITE_TITLE = `MVP development in 72 hours · ${SITE_NAME}`;
export const SITE_DESCRIPTION = `MVP development in 72 hours. ${SITE_NAME} builds and deploys your MVP in one fixed sprint, with one point of contact. ${PRICE.label}. You own the code.`;

const LOCALE = "en_IN";

/**
 * The site's share card (src/app/opengraph-image.png; twitter-image.png is the
 * same file). Imported rather than linked so its URL carries a content hash:
 * when the card is re-rendered, the URL changes and social caches refetch it.
 */
const DEFAULT_IMAGE = {
  url: defaultCard.src,
  alt: `${SITE_NAME}, the 72-hour MVP studio. Base camp Friday. Summit Monday.`,
};

type PageMeta = {
  /** The page's own title; the layout template adds " · SprintZero Studios". */
  title: string;
  description: string;
  /** Path from the site root, e.g. "/about". Becomes the canonical and og:url. */
  path: string;
  type?: "website" | "article";
  /** A 1200x630 share image; defaults to the site's own. */
  image?: { url: string; alt: string };
  /** Use the title as-is, with no template (the home page). */
  absolute?: boolean;
};

export function pageMetadata({ title, description, path, type = "website", image, absolute }: PageMeta): Metadata {
  const full = absolute ? title : `${title} · ${SITE_NAME}`;
  const card = { ...(image ?? DEFAULT_IMAGE), width: 1200, height: 630 };
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: LOCALE,
      url: path,
      title: full,
      description,
      images: [card],
    },
    twitter: {
      card: "summary_large_image",
      site: OPERATOR_HANDLE,
      creator: OPERATOR_HANDLE,
      title: full,
      description,
      images: [card],
    },
  };
}

/** Case pages: "Murmur: MVP in 3 days". */
export const workTitle = (b: Build) => `${b.name}: MVP in ${b.time}`;

/**
 * One specific sentence per case page, built from src/data/work.json facts. A new
 * build falls back to its `what` line; give it its own entry here when it's added.
 */
const WORK_DESCRIPTIONS: Record<string, (b: Build) => string> = {
  murmur: (b) =>
    `${b.name}, an MVP built in ${b.time} by ${SITE_NAME}: turn a spoken or typed idea into a plan a coding agent can build from. A live web app.`,
  "creature-clash": (b) =>
    `${b.name}, a phone game MVP built in React Native in ${b.time}: duel on stats and creature types, then take a team of three into a gym. No public build yet.`,
  "sukhna-lake-3d": (b) =>
    `${b.name}, an MVP built in ${b.time} with three.js: a winter-morning jog around Chandigarh's Sukhna Lake in the browser, modelled on map and elevation data.`,
  propel: (b) =>
    `${b.name}, built in ${b.time} by ${SITE_NAME}: the go-to-market and the whole website for an AI growth team that works with DTC digital health brands.`,
  "aawas-3d": (b) =>
    `${b.name}, an MVP built in ${b.time}: a browser app where an Indian family speaks their plot and household into a walkable 3D house model they can argue with.`,
};

export function workDescription(b: Build) {
  return WORK_DESCRIPTIONS[b.id]?.(b) ?? `${b.name}, an MVP built in ${b.time} by ${SITE_NAME}. ${b.what}`;
}
