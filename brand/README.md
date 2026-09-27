# SprintZero brand kit (v2.0 · Riso Press · September 2026)

**Riso Press.** A small print shop that ships on a deadline. Two spot inks, fluorescent pink and riso green, printed on paper; where they overlap they overprint a third colour. Registration is never perfect, the dots show, the stamps are crooked. Every sprint is an issue: printed Friday, in your hands Monday.

v2.0 replaced v1.0 ("Compressed": chalk, ultramarine, ticks) because it read too close to the operator's portfolio. It must also never look like Murmur (warm paper, orange, particles).

Two editions: **Day print** (white paper, inks multiply; primary) and **Night print** (charcoal paper, inks screen). The site, the templates and every export read the same tokens.

```
brand/
├── tokens.json          the source of truth: colour (both editions), type, space, motion, mark rules
├── geometry.mjs         the mark as geometry: 72 dots on a halftone ramp (the site renders from it too)
├── build-tokens.mjs     tokens.json → shared/tokens.css, shared/marks.js, mark SVGs, src/app/icon.svg
├── shared/
│   ├── tokens.css       generated; imported by src/app/globals.css and by every template
│   ├── marks.js         generated; the mark as SVG strings for the templates
│   ├── mark-dots.svg    the dot cut (96px and up)
│   ├── mark-ring.svg    the ring cut (below 96px)
│   ├── mark-ring-tile.svg  the ring cut on a paper tile (favicon)
│   ├── brand.css        template styles: plates, wordmark, stamp, printed CTA, dot ruler, halftones
│   └── brand.js         template runtime: ?theme, ?w/&h, ?text, marks, plates, dot ruler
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
npm run brand:render -- --site        # also install the site's OG/Twitter image, apple icon, logo PNG and case OGs
```

Chromium for playwright-core, once: `npx playwright-core install chromium`. Fonts (Anybody, DM Mono) load from Google Fonts at render time.

Open any template in a browser to tweak it: `brand/social/og.html?theme=dark&w=1200&h=630`. `?text=` replaces the headline (`<span class="line">` per line).

In templates, `data-op` prints text in two plates, `data-wordmark` draws the wordmark, `data-mark="dots|ring"` the mark and `data-dots` the 72-hour dot ruler.

## Assets

| File | Size | Use |
|---|---|---|
| `01-avatar-1000x1000` | 1000×1000 | Dot cut. X, LinkedIn, YouTube, GitHub, **Cal.com profile photo**. |
| `02-x-header-1500x500` | 1500×500 | Copy starts at x=520; the profile photo covers the bottom left (a pink halftone sits there). |
| `03-linkedin-banner-1584x396` | 1584×396 | Copy starts at x=560. |
| `04-og-1200x630` | 1200×630 | Light edition is the site's `opengraph-image.png` and `twitter-image.png`. |
| `05-end-card-*` | 1920×1080, 1080×1920 | Last frame of project films: the pink band. CTA "Book a 30-minute call". |
| `06-icon-512`, `06-icon-180` | square | Ring cut on paper. 180 is `src/app/apple-icon.png`. |
| `07-mark-512` | 512×512 | Dot cut on paper. `public/brand/sprintzero-mark-512.png` (JSON-LD logo). |
| `sprintzero-brand-foundations-v2.0` | 1440×auto | The reference sheet: mark, colour, type, print, components, motion, voice. |
| `public/og/work-<slug>.png` | 1200×630 | One per case page: a zine page with the case's hero capture as a duotone, from `og-case.html` and `src/data/work.json` (`--site` or `--cases`). |

## Rules

1. **The mark** is a zero printed as the 72-hour clock: 72 dots, one per hour, clockwise from the top, on a halftone ramp (small just after T+00, full at T+72). Dot 0, the start, is the largest. Two plates: green in register, pink out. Below 96px use the ring cut. Never recolour it, outline it or fix its registration.
2. **Inks**: pink is the action (CTA, playhead, start dot), green is structure (plates, bars, highlights), the overprint sets headlines. Pink and green never set small text; use `pink-text` / `green-text`. One full pink band per page at most.
3. **Print, not effects**: halftone dots instead of gradients; duotone captures (grayscale proof multiplied into a tint, full colour on hover). Never gradients, glows, glass, blobs, pill buttons, film grain, crop marks, blue or emoji.
4. **Type**: Anybody does headlines (width 114–138, weight 820–900, printed in two plates), numerals (width 62) and body (width 100). DM Mono does stamps and timestamps only, uppercase.
5. **Motion** is print: plates slide into (almost) register, stamps land with a small thud, the mark's dots print in one at a time (14ms apart). Only transform and opacity animate. `prefers-reduced-motion` lands everything in its final state.
6. **Corners**: 6px on buttons, chips and sheets; zine pages square and a little crooked.
7. **Honesty**: every number is real (build times as reported, capacity, price range). No invented testimonials, logos, metrics or scarcity. The operator is Asuma; never a pretend team.
8. **One CTA label everywhere**: "Book a 30-minute call" (the same words Murmur uses for its SprintZero band).
9. No SprintZero branding on Murmur assets, and no Murmur look on SprintZero ones.

## Cal.com

Upload `export/light/01-avatar-1000x1000.png` as the Cal profile photo, and set the brand colour to `#FF48B0` (light) / `#FF5CBA` (dark). The embed on /book already themes itself from `tokens.json`.
