# Next steps: launch the SprintZero revamp

The revamp lives on `sprintzero-revamp`, with each later round stacked on the one before (`-round-2`, `-round-3`). Production stays on the old site until they merge.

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
- [ ] Flip `MURMUR_EXAMPLES_LIVE` in `src/lib/work.ts` once Murmur's `/examples/*` pages are live (doors-open, 1 October), so the case pages link to each run.
- [ ] Recapture Murmur's site after doors-open (`npm run capture:work -- --only murmur`); its hero changes.
- [ ] Creature Clash: a walkthrough recording (device capture) for its case page. Aawas 3D: the live link, then `capture:work` for it.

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
