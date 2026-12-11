# Next steps: launch the SprintZero revamp

The revamp lives on `sprintzero-revamp`, with each later round stacked on the one before (`-round-2`, `-round-3`). Production stays on the old site until they merge.

## Round 7: the Sprint as a scope preset (11 December 2026)

- [x] One-tap preset "Launch page with checkout" above the scope builder's checklist and phone chips (`PRESETS` in `src/lib/scope.ts`): landing page + waitlist 12h, accounts 6h, payments 8h, kickoff 2h, ship 8h = 36h, so $1,500 by the existing rules. No price, term or page changes; the $499 offer stays off the site.

## Round 6: stale-facts refresh (11 December 2026, PR #13)

- [x] Murmur's entry, case page, screens and share image match its relaunched site (say or type an idea; Jira and Confluence optional; Cloudflare Workers since 8 December).
- [x] The plan is "a PRD, a brand kit, a tech design and a roadmap of epics and stories" everywhere (was "a Jira board"; Vikrant, 11 December).
- [x] `MURMUR_EXAMPLES_LIVE` deleted: case pages don't link to Murmur's examples (Vikrant, 11 December).
- [x] Propel's case page: its GTM and the entire website, built with Next.js, GSAP and Tailwind CSS (operator, 11 December).
- [x] Aawas 3D removed: it was never built. `/work/aawas-3d` redirects to `/#work`. Four builds now.
- [ ] Terms wait on the final order terms: the late rule (10% per full 24 hours, capped at 50%), payment, support versus the retainer, ownership.

## Round 4: Summit Window (4 October 2026, branch `summit-site`)

Riso Press is retired. The whole site and the brand kit are now **Summit Window** (brand kit v3.0): the 72 hours drawn as a mountain on a survey sheet. Paper, ink, brown contours, one vermilion route; Survey (light) and Night (dark) editions.

- [x] **Brand kit v3.0**: `brand/tokens.json` rewritten (route, cont, idx, survey paper; Barlow Condensed, Barlow, IBM Plex Mono), mark kept (the slashed zero, route red on a survey-ink tile), all eight templates, exports, site share images, icons and case OGs re-rendered (`npm run brand:render -- --site`). Fonts are bundled in `brand/fonts/`; the map data comes from `src/lib/topo.ts` via `brand/build-summit.mjs`.
- [x] **Hero**: contours draw in, then the hero pins under the header and scroll is the climb (GSAP ScrollTrigger + Lenis; phones scrub the map as it passes). Contours live in a static layer so scrolling never repaints them.
- [x] **Sections**: the gap as three routes, the sprint as a sticky survey map with numbered pins, past ascents as a skyline plus cards, the scope builder as an elevation profile, operator ridge, FAQ sheet rows, a route-red closing band.
- [x] Shared chrome (title-strip header, altimeter rail, title-block footer, flat CTA), inner pages, consent banner and the Cal embed theme all on the new tokens.
- [ ] **Launch film is stale**: `motion/` compiles and uses the new kit, but `motion/public/captures` still shows the Riso site and the Hero caption describes the old pile hero. Re-capture (`npm run motion:capture`, selectors in `motion/capture.mjs` are tied to the old structure) and redo the captions before re-rendering.
- [x] **Pricing**: A/B tested, B won (4 Oct): a compact checklist, a waterfall of the picks against the 56h ($1,500 and under) and 72h ($2,000 full sprint) price lines, and a "How the price lands" panel (`Pricing.tsx`, `ScopeBuilder.tsx`, `ScopeBar.tsx`).
- [ ] Optional: `/work` skyline and the "Yours" card add one analytics location (`cta_location: "work"`).

## Round 5: copy, mobile, SEO and analytics (5 and 6 October 2026, branch `summit-site`)

- [x] **Positioning**: "one point of contact" (Asuma, from the first call to the handover) replaces "one operator"; an agentic pipeline makes the plan within half an hour, before booking (Murmur is not named as the pipeline; it stays a portfolio build). Contact email is asuma.codes@gmail.com. The 50/50 split appears only in the pricing Terms. Emphasis in copy (`**bold**`, `__underline__`, `==highlight==`) via `src/components/site/Rich.tsx`.
- [x] **Mobile**: the hero shows the headline and CTA first, then the map holds (CSS sticky) while the climber goes up; the Gap comparison and Work are swipe sliders (Work is a slider on every width, steered by the skyline); the price builder opens with a live result card and compact chips; the header uses the menu button below 1180px; the altimeter rail is gone.
- [x] **SEO/AEO**: per-page titles, descriptions, canonicals and share images (`src/components/seo/metadata.ts`), JSON-LD for the studio, service and price, FAQ, breadcrumbs and case studies, `llms.txt` and `llms-full.txt`. See `docs/seo.md`.
- [x] **Analytics**: every link and button click, scroll depth, hero camps, scope toggles, case-study views, the time slider, the trailer, scheduler failures. Event list and funnels: `docs/analytics.md`.
- [ ] **PostHog**: build the six funnels and the dashboard from `docs/analytics.md` in the project (install the PostHog plugin and sign in).
- [x] **Propel case page**: added 11 December 2026 (PR #13).
- [ ] **72h product a week until December**: pick the slate (audience, paid or free, domains).

## Where things stand (round 1, 27 September 2026)

- [x] Brand kit v1.0 in `brand/`: tokens (Day shift and Night shift), the 72-tick mark, templates, renders, foundations sheet
- [x] Site rebuilt on those tokens: home, /book, /about, /contact, /privacy, 404
- [x] One CTA label, a sticky mobile CTA, explicit PostHog events (autocapture off), first-touch UTMs
- [x] SEO: per-page metadata, sitemap, robots naming AI crawlers, llms.txt, JSON-LD (Organization, Service with Offer, FAQPage), static OG images
- [x] Zero layout shift on every page except /book (Cal's own iframe: 0.0001 desktop, 0.001 mobile)
- [x] Murmur → SprintZero UTMs: [asumacodes/murmur#5](https://github.com/asumacodes/murmur/pull/5) (targets `fix/pre-launch`)

## Round 2 (27 September 2026, branch `sprintzero-revamp-round-2`)

- [x] **Scope builder**, "Fill the 72 hours" (Price section): choices lay out on the 72-hour clock, split-flap hours and price, over-budget hatching, a sticky readout on phones. The result rides to /book (`?scope=`) and pre-fills Cal's "What do you want shipped?" and title fields.
- [x] **Interactive hero dial**: scrub the clock (mouse, tap or arrow keys); the centre names the sprint stage.
- [x] **Work captures**: `npm run capture:work` (live sites with a privacy gate, plus Murmur run screens and Sukhna renders). Every image was reviewed by eye before commit.
- [x] **Work section**: a ruled list with a sticky preview frame (desktop), images inline (mobile).
- [x] **Case pages** `/work/murmur`, `/work/creature-clash`, `/work/sukhna-lake-3d`, `/work/aawas-3d`, with per-case OG images, JSON-LD, sitemap and llms.txt entries. Sukhna has a time-of-day slider and a click-to-load trailer.

## Round 3 (28 September 2026, branch `sprintzero-revamp-round-3`)

Round 2 read too close to the operator's portfolio (same palette, same components). Round 3 is a new identity, **Riso Press**, picked from four directions.

- [x] **Brand kit v2.0**: two spot inks (fluorescent pink, riso green) that overprint, Day print (white paper, multiply) and Night print (charcoal, screen). Anybody + DM Mono replace Archivo + Martian Mono. The mark is 72 halftone dots, one per hour, in two plates out of register; the ring cut below 96px.
- [x] **Templates re-cut**: OG, case OGs (zine pages with duotone captures), avatar, icons, X and LinkedIn headers, end cards (the pink band), foundations sheet v2.0. All re-rendered and installed (`--site`).
- [x] **Site re-skinned on the new tokens**: headlines printed in two plates (`<Overprint>`), numbers that re-register when they change (`<InkNumber>`, replacing the split-flaps), printed CTAs on a green plate, the hero dial as dots, the work section as a zine wall with riso duotone captures and landing stamps, the scope builder as an order slip, a pink closing band, a colophon footer.
- [x] Still zero layout shift on every page (Cal's iframe on /book: 0.0001 desktop, 0.001 mobile), both editions, 1440 and 390.

## Round 3 follow-up (28 September 2026)

- [x] The misregistered two-ink type is gone everywhere (it was hard on the eyes). Headlines and numbers print in one solid ink; riso stays in the flat inks, halftones, tinted zine pages, duotone captures and stamps.
- [x] The hero dial (the oval clock) is replaced by a pile of the last three issues (real captures); pointing at it fans it out.
- [x] **New mark: the slashed zero** (option B of four; the 72-dot oval didn't read as a zero). Pink on paper, pink on a riso-black tile for avatars, icons and the favicon. Brand kit v2.1: every template and export re-rendered on it, site icons and share images installed.

## Round 2: to confirm

- [x] **Scope rules** (`src/lib/scope.ts`) confirmed as drafted (28 September): the hours per choice, the 8-hour ship block, $1,500 up to 56 hours, $2,000 up to 72, over 72 = "more than one sprint" (cut or two sprints, decided on the call).
- [x] **Creature Clash and Aawas** were built from their Murmur runs (confirmed 28 September).
- [x] **Aawas 3D** one-liner, from the operator (em dash removed, per the copy rules).
- [x] **INR** = USD × 90: ₹1,35,000 / ₹1,80,000. Shown under the price in the scope builder, in the Price copy, the FAQ, llms.txt and a second JSON-LD Offer.
- [x] **Overrun policy** (the operator left it to Claude; change it if it's wrong): if the agreed scope isn't live at T+72 and the scope hasn't changed, work continues at no extra cost and the delivery invoice drops 5% of the sprint price per day late, capped at 25%. Scope changes mid-sprint are quoted in writing first and move the deadline. In the FAQ, the Price terms and llms.txt.
- [x] ~~Flip `MURMUR_EXAMPLES_LIVE`~~: deleted on 11 December 2026; case pages don't link to Murmur's examples.
- [x] Recapture Murmur's site: done 11 December 2026 after its relaunch.
- [ ] Creature Clash: a walkthrough recording (device capture) for its case page. (Aawas 3D was removed on 11 December 2026: never built.)

## Before launch

- [x] **Cal.com**: upload `brand/export/light/01-avatar-1000x1000.png` (the slashed zero) as the profile photo and set brand colour `#FF48B0` (dark `#FF5CBA`). Location: Google Meet is added; remove Cal Video from the discovery call's locations so bookers aren't asked to choose (and set Meet as the default conferencing app). The site says "video call" either way.
- [x] **PostHog** (project 245914 "Default project" in the SprintZero org, EU; the live site's key matches it): keys set on Vercel (confirmed 28 September; the local `.env.local` key is empty, so analytics never start in local dev).
- [x] **PostHog funnels** (28 September): dashboard "SprintZero site" (https://eu.posthog.com/project/245914/dashboard/979752) with "Site → booked call" ($pageview → book_cta_clicked → book_page_viewed → scheduler_loaded → discovery_call_booked) and "Scope builder → booked call" (scope_builder_started → scope_builder_completed → book_page_viewed with has_scope → discovery_call_booked), 14-day window. The starter dashboard's "Visit to interaction" funnel used autocapture, which is off now.
- [x] **Privacy page** rewritten to match the code (28 September): explicit events only, Do-Not-Track and Global Privacy Control switch analytics off entirely (now enforced: PostHog isn't started and `sz_ft` isn't set), each cookie and storage key listed, Cal.com, Google (Meet, YouTube trailer on play), Resend. Not legal advice.
- [x] **Cookie banner** (28 September): devices on a European time zone choose before analytics start (nothing stored or sent until "Allow analytics"); "Cookie settings" in every footer reopens the choice, and turning analytics off deletes their cookies. Rules in `src/lib/consent.ts`; check it with `npm run verify -- --tz Europe/Berlin`.
- [x] **Search Console**: the property exists; after this deploys, resubmit `https://sprint0.trymurmur.studio/sitemap.xml` (it now lists the case pages) and request indexing for `/` and `/book`.
- [x] Merge the Murmur UTM PR with doors-open. (Merged.)
- [ ] Profiles: upload the avatar, X header and LinkedIn banner from `brand/export/light/`.

## Launch day

- [x] Merge `sprintzero-revamp`, check the Vercel production deploy.
- [x] `npm run verify -- --base https://sprint0.trymurmur.studio` (every page × 1440/390 × both editions; exits 1 on any shift, overflow or console error).
- [x] Share-card check: X showed the card it cached from the old site (old title, no image). The live tags and image are correct (Twitterbot gets a 200 PNG); X refreshes its cache within about a week, or post the URL with a query string (`?v=2`) to get a fresh card now. LinkedIn: re-scrape at linkedin.com/post-inspector. LinkedIn shows the new card (28 September).
- [x] Book a test call end to end and confirm `discovery_call_booked` lands in PostHog with first-touch properties. Done 28 September: book_page_viewed → scheduler_loaded → discovery_call_booked, with ft_utm_source=test and the booking's ID and slot.

## Decisions and later

- Domain: staying on `sprint0.trymurmur.studio` for now. Moving means updating `SITE_URL` (`src/lib/site.ts`), redirects, Cal, Murmur's links and Search Console.
- Testimonials: none yet. Add only with written consent, quoted exactly.
- [x] **Launch film** (28 September): `motion/` (Remotion). 45 s, 16:9 and 9:16, from real captures of the site with arrows, stamps and captions, a license-free placeholder beat, ending on the pink band. Swap in a licensed track at `motion/public/audio/bed.mp3` when there is one.
- Project films: a case film per build on the same kit (`motion/src/kit`), ending on `05-end-card-*`.
- VibeGraph will take over brand kits for client work; until then the client brand kit comes from Murmur.

## Environment

| Variable | Where | Notes |
|---|---|---|
| `NEXT_PUBLIC_POSTHOG_KEY` | Vercel (Production, Preview) | Project 245914 (key starts `phc_qXSs`) |
| `NEXT_PUBLIC_POSTHOG_HOST` | Vercel (Production, Preview) | `https://eu.i.posthog.com` |
