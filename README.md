# SprintZero Studios

The site for SprintZero Studios, a one-operator studio that builds and deploys an MVP in a fixed 72-hour sprint. Live at [sprint0.trymurmur.studio](https://sprint0.trymurmur.studio).

Next.js 16 (App Router), React 19, Tailwind CSS v4, TypeScript. GSAP (ScrollTrigger) and Lenis drive the hero's scroll climb; CSS and small observers do the rest of the motion. Cal.com for booking, PostHog (EU) for analytics.

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

## Scripts

| Command | What it does |
|---|---|
| `npm run check` | Generated tokens up to date, `tsc`, `eslint`. Run before every commit. |
| `npm run build` | Production build. |
| `npm run tokens` | `brand/tokens.json` → `brand/shared/tokens.css`, the mark SVGs and the favicon. |
| `npm run fonts` | Against `next start`: writes `src/app/font-fallbacks.css`, a fallback face per weight the site renders, sized to Barlow Condensed, Barlow and IBM Plex Mono so the fonts can swap in without moving anything. Re-run after adding a new weight; check with `verify -- --slow`. |
| `npm run brand:render` | Renders the brand templates to PNG (`brand/export/`). `-- --site` also installs the share images, icons and the case pages' OG images (`public/og/`). |
| `npm run motion:capture`, `motion:bed`, `motion:studio`, `motion:render` | The launch film (Remotion, from real captures of the site). See `motion/README.md`. |
| `npm run capture:work` | Real screens of the work: live sites through a privacy gate, plus screens from other repos. Writes `public/work/` and its manifest. Look at every new image before committing it. |
| `npm run verify` | Playwright: every page × 1440/390 × day/night print. Layout shift, LCP, console errors, overflow, full-page screenshots in `.verify/`. `-- --base <url>`, `-- --slow` for throttled font-swap checks. |

## Where things live

```
brand/                 brand kit and its tokens (see brand/README.md)
src/app/               routes, metadata, robots, sitemap, share images
src/components/home/   the home page sections
src/components/site/   header, footer, CTA, sticky CTA, rail, observers
src/components/book/   the Cal.com scheduler
src/lib/content.ts     all page copy (every claim is one the operator confirmed)
src/data/work.json     the builds: times, links, case-page content, which captures to show
src/lib/scope.ts       the scope builder's rules (hours per choice, where the price lands)
src/lib/site.ts        identity, price, CTA label, Murmur links with UTMs
src/lib/analytics.ts   explicit PostHog events and first-touch attribution
scripts/verify.mjs     the Playwright verification
motion/                the launch film and the motion kit (Remotion)
NEXT_STEPS.md          what's left before and after launch
```
