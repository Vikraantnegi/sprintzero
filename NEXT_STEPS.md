# Next steps: launch the SprintZero revamp

The revamp lives on `sprintzero-revamp`. Production stays on the old site until this merges.

## Where things stand (round 1, 27 September 2026)

- [x] Brand kit v1.0 in `brand/`: tokens (Day shift and Night shift), the 72-tick mark, templates, renders, foundations sheet
- [x] Site rebuilt on those tokens: home, /book, /about, /contact, /privacy, 404
- [x] One CTA label, a sticky mobile CTA, explicit PostHog events (autocapture off), first-touch UTMs
- [x] SEO: per-page metadata, sitemap, robots naming AI crawlers, llms.txt, JSON-LD (Organization, Service with Offer, FAQPage), static OG images
- [x] Zero layout shift on every page except /book (Cal's own iframe: 0.0001 desktop, 0.001 mobile)
- [x] Murmur → SprintZero UTMs: [asumacodes/murmur#5](https://github.com/asumacodes/murmur/pull/5) (targets `fix/pre-launch`)

## Round 2 (next)

- [ ] **Scope builder**, "Fill the 72 hours": pick what must ship, watch it fill the 72-hour ruler, get a price. Needs the pricing rules: what lands at $1,500, what at $2,000, what spills into a second sprint, and INR prices.
- [ ] Pre-fill the Cal booking with the builder's result. Needs the identifier of the "What do you want shipped?" booking question in Cal.
- [ ] **Work captures**: `scripts/capture-work.mjs` (Playwright, with a privacy gate like Murmur's `capture-runs.mjs`) for Murmur (site and app), Sukhna Lake 3D and Propel. Creature Clash needs a screen recording from a device or the Claude Design file. Aawas 3D once its link is live.
- [ ] Case pages `/work/[slug]` with their own OG images, and add them to the sitemap.
- [ ] Decide the overrun policy (the idea on the table: 5% off per late day if the scope didn't change) before it goes in the FAQ.
- [ ] One-line description of Aawas 3D (the site says "Architecture in 3D, in the browser" for now).

## Before launch

- [ ] **Cal.com**: upload `brand/export/light/01-avatar-1000x1000.png` as the profile photo, set brand colour `#2B3FF2`, and check the event's location. The booker shows **Cal Video**; if calls should be Google Meet, change the event's location. The site says "video call" either way.
- [ ] **PostHog** (project 243020, EU): confirm `NEXT_PUBLIC_POSTHOG_KEY` / `NEXT_PUBLIC_POSTHOG_HOST` are set for Production on Vercel. Build the funnel: `$pageview` → `book_cta_clicked` → `book_page_viewed` → `scheduler_loaded` → `discovery_call_booked`. The old event `cta_clicked` is now `book_cta_clicked`; update any saved insights.
- [ ] **Legal**: /privacy is still the August draft (KAN-78). It now also discloses the first-touch cookie (`sz_ft`) and the theme preference.
- [ ] **Search Console**: submit `https://sprint0.trymurmur.studio/sitemap.xml` after deploy; request indexing for `/` and `/book`.
- [ ] Merge the Murmur UTM PR with doors-open.
- [ ] Profiles: upload the avatar, X header and LinkedIn banner from `brand/export/light/`.

## Launch day

- [ ] Merge `sprintzero-revamp`, check the Vercel production deploy.
- [ ] `npm run verify -- --base https://sprint0.trymurmur.studio` (every page × 1440/390 × both editions; exits 1 on any shift, overflow or console error).
- [ ] Share-card check: paste the URL into X and LinkedIn previews.
- [ ] Book a test call end to end and confirm `discovery_call_booked` lands in PostHog with first-touch properties.

## Decisions and later

- Domain: staying on `sprint0.trymurmur.studio` for now. Moving means updating `SITE_URL` (`src/lib/site.ts`), redirects, Cal, Murmur's links and Search Console.
- Testimonials: none yet. Add only with written consent, quoted exactly.
- Project films: a Remotion motion kit patterned on Murmur's (`src/motion/kit`), themed from `brand/tokens.json`, ending on `05-end-card-*`.
- VibeGraph will take over brand kits for client work; until then the client brand kit comes from Murmur.

## Environment

| Variable | Where | Notes |
|---|---|---|
| `NEXT_PUBLIC_POSTHOG_KEY` | Vercel (Production, Preview) | Project 243020 |
| `NEXT_PUBLIC_POSTHOG_HOST` | Vercel (Production, Preview) | `https://eu.i.posthog.com` |
