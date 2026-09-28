import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { caseBuilds } from "@/lib/work";

/**
 * Static at build time. Avoid `new Date()` here: it's a request-time API and
 * has made this route dynamic before (intermittent 500s on cold starts).
 * Bump LAST_MODIFIED when page content changes.
 */
export const dynamic = "force-static";

const LAST_MODIFIED = "2026-09-27";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" = "monthly") => ({
    url: `${SITE_URL}${path}`,
    lastModified: LAST_MODIFIED,
    changeFrequency,
    priority,
  });
  return [
    page("", 1, "weekly"),
    page("/book", 0.9, "weekly"),
    ...caseBuilds.map((b) => page(`/work/${b.id}`, 0.7)),
    page("/about", 0.7),
    page("/contact", 0.5),
    page("/privacy", 0.3),
  ];
}
