import manifest from "../../public/work/manifest.json";
import data from "@/data/work.json";

export type WorkImage = { src: string; width: number; height: number; source: string };
export type Caption = { image: string; caption: string };

export type Build = {
  id: string;
  name: string;
  kind: string;
  what: string;
  time: string;
  status: "live" | "not-public" | "soon";
  links: { label: string; href: string }[];
  cover: string;
  case: null | {
    summary: string;
    doesTitle: string;
    does: string[];
    stack: string[];
    hero: string;
    note?: string;
    gallery?: Caption[];
    foundation?: {
      memo: string;
      run: string;
      epics: number;
      stories: number;
      murmurExample: string;
      images: Caption[];
    };
    timeSlider?: { caption: string; stops: { image: string; label: string }[] };
    trailer?: { youtube: string; poster: string };
  };
};

export const builds = data.builds as Build[];
export const caseBuilds = builds.filter((b) => b.case);

export function getBuild(id: string) {
  return builds.find((b) => b.id === id);
}

/** A capture from public/work/manifest.json. Throws at build time if a key is missing. */
export function workImage(buildId: string, key: string): WorkImage {
  const img = (manifest as Record<string, Record<string, WorkImage>>)[buildId]?.[key];
  if (!img) throw new Error(`No capture "${buildId}/${key}" in public/work/manifest.json`);
  return img;
}

/** Where a build's row links: its case page, or the live product. */
export function buildHref(b: Build) {
  return b.case ? `/work/${b.id}` : b.links[0]?.href;
}

/**
 * Murmur's public example pages go live with doors-open (1 October 2026).
 * Until then the foundation numbers show without a link. Flip after launch.
 */
export const MURMUR_EXAMPLES_LIVE = false;
