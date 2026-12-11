/**
 * When each public page's own content last changed, from git history. One
 * source for the sitemap's <lastmod> and the page's JSON-LD dateModified.
 *
 * Search engines only trust lastmod when it tracks real changes, so bump a
 * page's date when its copy, facts or images change, not on every deploy.
 * Shared parts (header, footer, the closing band) don't count. A page with no
 * entry fails the build, so a new case page can't ship without one.
 */
const PAGE_UPDATED: Record<string, string> = {
  "/": "2026-12-11",
  "/about": "2026-12-11",
  "/book": "2026-10-06",
  "/contact": "2026-10-06",
  "/privacy": "2026-10-06",
  "/work/murmur": "2026-12-11",
  "/work/creature-clash": "2026-10-06",
  "/work/sukhna-lake-3d": "2026-10-06",
  "/work/propel": "2026-12-11",
};

export function pageUpdated(path: string): string {
  const date = PAGE_UPDATED[path];
  if (!date) throw new Error(`No PAGE_UPDATED entry for ${path} in src/components/seo/updated.ts`);
  return date;
}
