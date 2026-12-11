import type { MetadataRoute } from "next";
import { pageUpdated } from "@/components/seo/updated";
import { BOOK_PATH, SITE_URL } from "@/lib/site";
import { caseBuilds, workImage } from "@/lib/work";

/**
 * Static at build time. Avoid `new Date()` here: it's a request-time API and
 * has made this route dynamic before (intermittent 500s on cold starts).
 * Each page's lastmod comes from src/components/seo/updated.ts (bump it there
 * when that page's content changes). Every public route is listed;
 * case pages come from src/data/work.json, with their share card and hero
 * capture as image entries.
 */
export const dynamic = "force-static";

type Entry = MetadataRoute.Sitemap[number];

export default function sitemap(): MetadataRoute.Sitemap {
  // Same form as the canonical links (the home page has no trailing slash).
  const page = (path: string, priority: number, changeFrequency: Entry["changeFrequency"] = "monthly", images: string[] = []): Entry => ({
    url: `${SITE_URL}${path}`,
    lastModified: pageUpdated(path || "/"),
    changeFrequency,
    priority,
    ...(images.length ? { images: images.map((src) => `${SITE_URL}${src}`) } : {}),
  });
  return [
    page("", 1, "weekly", ["/opengraph-image.png"]),
    page(BOOK_PATH, 0.9, "weekly"),
    ...caseBuilds.map((b) =>
      page(`/work/${b.id}`, 0.8, "monthly", [`/og/work-${b.id}.png`, ...(b.case ? [workImage(b.id, b.case.hero).src] : [])]),
    ),
    page("/about", 0.7),
    page("/contact", 0.5),
    page("/privacy", 0.2, "yearly"),
  ];
}
