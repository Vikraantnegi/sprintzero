# SprintZero brand kit (v1.0 · September 2026)

**Compressed.** A build compressed into 72 hours. The brand is a clock and a work order: precise, mechanical, honest about time. Murmur is organic and flowing (particles, warm paper, orange); SprintZero moves in ticks, rulers and stamps, and must never look related to it.

Two editions: **Day shift** (light, primary) and **Night shift** (dark). The site, the templates and every export read the same tokens.

```
brand/
├── tokens.json          the source of truth: colour (both editions), type, space, motion, mark rules
├── geometry.mjs         the mark and the 72-hour ruler as geometry (the site renders from it too)
├── build-tokens.mjs     tokens.json → shared/tokens.css, shared/marks.js, mark SVGs, src/app/icon.svg
├── shared/
│   ├── tokens.css       generated; imported by src/app/globals.css and by every template
│   ├── marks.js         generated; the mark as SVG strings for the templates
│   ├── mark-72.svg      the tick cut (120px and up)
│   ├── mark-ring.svg    the ring cut (below 120px)
│   ├── mark-ring-tile.svg  the ring cut on an ink tile (favicon, app icons)
│   ├── brand.css        template styles: wordmark, stamp, CTA, ruler
│   └── brand.js         template runtime: ?theme, ?w/&h, ?text, marks, ruler
├── social/*.html        one template per asset
├── render.mjs           renders every template to PNG, both editions
└── export/{light,dark}/ the rendered PNGs (commit these)
```

## Commands

```bash
npm run tokens                        # after editing tokens.json or geometry.mjs
npm run tokens:check                  # fails if generated files are stale (part of `npm run check`)
npm run brand:render                  # every asset, both editions
npm run brand:render -- --theme light # one edition
npm run brand:render -- --only og     # names containing "og"
npm run brand:render -- --site        # also install the site's OG/Twitter image, apple icon and logo PNG
```

Chromium for playwright-core, once: `npx playwright-core install chromium`. Fonts load from Google Fonts at render time.

Open any template in a browser to tweak it: `brand/social/og.html?theme=dark&w=1200&h=630`. `?text=` replaces the headline (`<span>` per line).

## Assets

| File | Size | Use |
|---|---|---|
| `01-avatar-1000x1000` | 1000×1000 | Ring cut. X, LinkedIn, YouTube, GitHub, **Cal.com profile photo**. |
| `02-x-header-1500x500` | 1500×500 | Copy starts at x=520; the profile photo covers the bottom left. |
| `03-linkedin-banner-1584x396` | 1584×396 | Copy starts at x=560. |
| `04-og-1200x630` | 1200×630 | Light edition is the site's `opengraph-image.png` and `twitter-image.png`. |
| `05-end-card-*` | 1920×1080, 1080×1920 | Last frame of project films. CTA "Book a 30-minute call". |
| `06-icon-512`, `06-icon-180` | square | Ring cut on the ink tile. 180 is `src/app/apple-icon.png`. |
| `07-mark-512` | 512×512 | Ring cut on the page colour. `public/brand/sprintzero-mark-512.png` (JSON-LD logo). |
| `sprintzero-brand-foundations-v1.0` | 1440×auto | The reference sheet: mark, colour, type, motif, components, motion, voice. |
| `public/og/work-<slug>.png` | 1200×630 | One per case page, from `og-case.html`, `src/data/work.json` and the case's hero capture (`--site` or `--cases`). |

## Rules

1. **The mark** is a zero drawn as the 72-hour clock: 72 ticks, one per hour; tick 0 (top) is the start of the sprint and the only signal; ticks 24 and 48 run longer. Below 120px use the ring cut. Clear space: the height of the start tick. Never rotate, outline or gradient it; the only animation is filling ticks in order.
2. **One signal per view**: the CTA fill, the start tick or the playhead. A full signal band once per page at most. No gradients, glows, glass or blobs.
3. **Type**: Archivo does headlines (width 112–125, weight 700–800), numerals (width 62–75) and body (width 100). Martian Mono does stamps and timestamps only, uppercase.
4. **Motion** moves in steps, not flows: ticks fill one at a time (14ms apart), counters flip digit by digit. Only transform and opacity animate. `prefers-reduced-motion` lands everything in its final state.
5. **Honesty**: every number is real (build times as reported, capacity, price range). No invented testimonials, logos, metrics or scarcity. The operator is Asuma; never a pretend team.
6. **One CTA label everywhere**: "Book a 30-minute call" (the same words Murmur uses for its SprintZero band).
7. No SprintZero branding on Murmur assets, and no Murmur look on SprintZero ones.

## Cal.com

Upload `export/light/01-avatar-1000x1000.png` as the Cal profile photo (it currently shows an orange "A"), and set the brand colour to `#2B3FF2` (light) / `#4A5CFF` (dark). The embed on /book already themes itself from `tokens.json`.
