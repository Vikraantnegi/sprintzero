# SEO and answer engines

What the site tells search engines and AI answer engines (ChatGPT, Perplexity, Google AI Overviews), where it lives, and what to update when copy or builds change. Copy rules apply here too: no em dashes, no invented numbers, ratings, reviews or dates, and Murmur is never named as the agentic pipeline.

## Where things live

| What | File |
|---|---|
| Titles, descriptions, canonicals, Open Graph, Twitter | `src/components/seo/metadata.ts` (`pageMetadata()`, `SITE_TITLE`, `SITE_DESCRIPTION`, `workDescription()`), called from each page's `metadata` / `generateMetadata` |
| Site-wide defaults (404, template `%s · SprintZero Studios`, googlebot preview limits) | `src/app/layout.tsx` |
| Structured data (JSON-LD) | `src/components/seo/JsonLd.tsx` |
| Sitemap | `src/app/sitemap.ts` (static) |
| When each page last changed (sitemap `lastmod` and JSON-LD `dateModified`) | `src/components/seo/updated.ts` |
| Robots, incl. named AI crawlers | `src/app/robots.ts` |
| IndexNow key (Bing, which feeds ChatGPT search and Copilot) | `public/<key>.txt`, sent by `npm run indexnow` |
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

All nodes link by `@id`, so page blocks reference the layout's entities instead of repeating them. Every page node (and the home `FAQPage`) carries `dateModified` from `src/components/seo/updated.ts`, the same date as the sitemap's `lastmod`.

| Page | Types |
|---|---|
| Every page (layout) | `Organization` (logo, email, founder, sameAs from `CHANNELS`), `Person` (Asuma, alternateName @AsumaCodes, sameAs from `CHANNELS`, no image), `WebSite` (alternateName "SprintZero") |
| `/` | `Service` (72-hour MVP sprint, `areaServed: Worldwide`, USD and INR `Offer`s with a min/max `PriceSpecification`), `FAQPage` (from `faq.items`, marks stripped with `plain()`) |
| `/about` | `AboutPage` |
| `/contact` | `ContactPage` |
| `/book` | `WebPage` about the sprint `Service` |
| `/privacy` | `WebPage` |
| `/work/<id>` | `WebPage`, `BreadcrumbList` (Home, Recent builds, the build), `CreativeWork` |

Each case study is a `CreativeWork` with the software kind in `additionalType` (`WebApplication` or `VideoGame`, from `kind`/`what` in `work.json`). It is not a `SoftwareApplication` `@type` on purpose: Google reads that as a Software App rich result, which requires a price and ratings these builds don't have, and would report every case page as an invalid item. `dateCreated` is left out until `work.json` carries real dates. Never add `AggregateRating` or `Review`.

## When something changes

- **A build is added to `src/data/work.json`**: the sitemap, JSON-LD and case metadata pick it up. Add its date to `src/components/seo/updated.ts` (the build fails without one), a `WORK_DESCRIPTIONS` entry in `metadata.ts` (otherwise it falls back to the `what` line), render `public/og/work-<id>.png`, and add it to both `llms` files.
- **Copy, price, FAQ or process changes** (`src/lib/content.ts`, `booking.ts`, `site.ts`): JSON-LD and metadata follow automatically; update `public/llms.txt` and `public/llms-full.txt` by hand (they are static) and bump that page's date in `src/components/seo/updated.ts`. Only the pages whose own content changed get a new date: search engines stop trusting `lastmod` that moves on every deploy.
- **After the production deploy**: `npm run indexnow -- --send --since <the date you bumped to>` tells Bing (and through it ChatGPT search and Copilot) which pages changed. Google reads the sitemap instead.
- **The site card is re-rendered**: nothing to do; the hashed URL changes on its own. A re-rendered `public/og/work-*.png` keeps its URL, so use each platform's card debugger to refresh it.

## Checking

`npm run seo:check` against a running build (`npm run build && npx next start -p 3100`, or `-- --base https://sprint0.trymurmur.studio` for the live site). For every page in the sitemap it checks the status, one `<h1>`, canonical and `og:url`, a share image that loads, title and description, JSON-LD that parses and a `dateModified` equal to the sitemap's `lastmod`. It also fails when `llms-full.txt` drifts from the site's FAQ (word for word, with "on this page" read as "on the home page"), when either `llms` file lacks the price range from the `Service` JSON-LD, or when a case page is missing from either file. Before a release, run the case pages and home through https://validator.schema.org and https://search.google.com/test/rich-results.
