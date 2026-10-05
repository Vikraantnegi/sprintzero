# SEO and answer engines

What the site tells search engines and AI answer engines (ChatGPT, Perplexity, Google AI Overviews), where it lives, and what to update when copy or builds change. Copy rules apply here too: no em dashes, no invented numbers, ratings, reviews or dates, and Murmur is never named as the agentic pipeline.

## Where things live

| What | File |
|---|---|
| Titles, descriptions, canonicals, Open Graph, Twitter | `src/components/seo/metadata.ts` (`pageMetadata()`, `SITE_TITLE`, `SITE_DESCRIPTION`, `workDescription()`), called from each page's `metadata` / `generateMetadata` |
| Site-wide defaults (404, template `%s · SprintZero Studios`, googlebot preview limits) | `src/app/layout.tsx` |
| Structured data (JSON-LD) | `src/components/seo/JsonLd.tsx` |
| Sitemap | `src/app/sitemap.ts` (static; bump `LAST_MODIFIED` when content changes) |
| Robots, incl. named AI crawlers | `src/app/robots.ts` |
| Answer-engine summaries | `public/llms.txt` (short) and `public/llms-full.txt` (full FAQ and every case study) |
| Share cards | `src/app/opengraph-image.png` (site; `twitter-image.png` is the same file), `public/og/work-<id>.png` (case pages, from `brand/social/og-case.html`) |

## Metadata

Next merges metadata shallowly: a page that sets `openGraph` or `twitter` replaces the layout's whole object, images included. So every page goes through `pageMetadata()`, which restates title, description, canonical, `og:url` and a 1200x630 image. The default card is imported (not linked) so its URL carries a content hash and social caches refetch it after a re-render. Descriptions aim at 140 to 160 characters and lead with the offer.

| Page | Title | Share image |
|---|---|---|
| `/` | MVP development in 72 hours · SprintZero Studios | site card |
| `/about` | About the 72-hour MVP studio · SprintZero Studios | site card |
| `/contact` | Contact · SprintZero Studios | site card |
| `/book` | Book a 30-minute call · SprintZero Studios | site card |
| `/privacy` | Privacy Policy · SprintZero Studios | site card |
| `/work/<id>` | `<Name>: MVP in <time>` · SprintZero Studios | `public/og/work-<id>.png` |

## Structured data

All nodes link by `@id`, so page blocks reference the layout's entities instead of repeating them.

| Page | Types |
|---|---|
| Every page (layout) | `Organization` (logo, email, founder, sameAs from `CHANNELS`), `Person` (Asuma, no image), `WebSite` |
| `/` | `Service` (72-hour MVP sprint, `areaServed: Worldwide`, USD and INR `Offer`s with a min/max `PriceSpecification`), `FAQPage` (from `faq.items`, marks stripped with `plain()`) |
| `/about` | `AboutPage` |
| `/contact` | `ContactPage` |
| `/book` | `WebPage` about the sprint `Service` |
| `/work/<id>` | `WebPage`, `BreadcrumbList` (Home, Recent builds, the build), `CreativeWork` |

Each case study is a `CreativeWork` with the software kind in `additionalType` (`WebApplication` or `VideoGame`, from `kind`/`what` in `work.json`). It is not a `SoftwareApplication` `@type` on purpose: Google reads that as a Software App rich result, which requires a price and ratings these builds don't have, and would report every case page as an invalid item. `dateCreated` is left out until `work.json` carries real dates. Never add `AggregateRating` or `Review`.

## When something changes

- **A build is added to `src/data/work.json`**: the sitemap, JSON-LD and case metadata pick it up. Add a `WORK_DESCRIPTIONS` entry in `metadata.ts` (otherwise it falls back to the `what` line), render `public/og/work-<id>.png`, and add it to both `llms` files.
- **Copy, price, FAQ or process changes** (`src/lib/content.ts`, `booking.ts`, `site.ts`): JSON-LD and metadata follow automatically; update `public/llms.txt` and `public/llms-full.txt` by hand (they are static) and bump `LAST_MODIFIED` in the sitemap.
- **The site card is re-rendered**: nothing to do; the hashed URL changes on its own. A re-rendered `public/og/work-*.png` keeps its URL, so use each platform's card debugger to refresh it.

## Checking

With the dev server running: `curl -s localhost:3000/<path>` and read the `<head>`; parse every `application/ld+json` block with `JSON.parse`; confirm one `<h1>` per page. Before a release, run the case pages and home through https://validator.schema.org and https://search.google.com/test/rich-results.
