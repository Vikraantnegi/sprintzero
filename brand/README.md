# SprintZero brand kit (v2.1 · Riso Press · September 2026)

**Riso Press.** A small print shop that ships on a deadline. Two spot inks, fluorescent pink and riso green, printed flat on paper: halftone dots, duotone photos, crooked rubber stamps, zine pages. Type prints in one solid ink. Every sprint is an issue: printed Friday, in your hands Monday.

v2.1 (28 September) replaced the 72-dot oval mark, which didn't read as a zero, with the slashed zero, and dropped the misregistered two-ink type, which was hard on the eyes.

v2.0 replaced v1.0 ("Compressed": chalk, ultramarine, ticks) because it read too close to the operator's portfolio. It must also never look like Murmur (warm paper, orange, particles).

Two editions: **Day print** (white paper, inks multiply; primary) and **Night print** (charcoal paper, inks screen). The site, the templates and every export read the same tokens.

```
brand/
├── tokens.json          the source of truth: colour (both editions), type, space, motion, mark rules
├── geometry.mjs         the mark as geometry: the slashed zero and its tile (the site renders from it too)
├── build-tokens.mjs     tokens.json → shared/tokens.css, shared/marks.js, mark SVGs, src/app/icon.svg
├── shared/
│   ├── tokens.css       generated; imported by src/app/globals.css and by every template
│   ├── marks.js         generated; the mark as SVG strings for the templates
│   ├── mark.svg         the slashed zero, pink
│   ├── mark-tile.svg    the zero on the riso-black tile (avatars, app icons)
│   ├── brand.css        template styles: wordmark, stamp, printed CTA, dot ruler, halftones
│   └── brand.js         template runtime: ?theme, ?w/&h, ?text, marks, wordmark, dot ruler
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

In templates, `data-wordmark` draws the wordmark, `data-mark="zero|tile"` the mark and `data-dots` the 72-hour dot ruler.

## Assets

| File | Size | Use |
|---|---|---|
| `01-avatar-1000x1000` | 1000×1000 | The tile, full bleed. X, LinkedIn, YouTube, GitHub, **Cal.com profile photo**. |
| `02-x-header-1500x500` | 1500×500 | Copy starts at x=520; the profile photo covers the bottom left (a pink halftone sits there). |
| `03-linkedin-banner-1584x396` | 1584×396 | Copy starts at x=560. |
| `04-og-1200x630` | 1200×630 | Light edition is the site's `opengraph-image.png` and `twitter-image.png`. |
| `05-end-card-*` | 1920×1080, 1080×1920 | Last frame of project films: the pink band. CTA "Book a 30-minute call". |
| `06-icon-512`, `06-icon-180` | square | The tile. 180 is `src/app/apple-icon.png`. |
| `07-mark-512` | 512×512 | The tile. `public/brand/sprintzero-mark-512.png` (JSON-LD logo). |
| `sprintzero-brand-foundations-v2.1` | 1440×auto | The reference sheet: mark, colour, type, print, components, motion, voice. |
| `public/og/work-<slug>.png` | 1200×630 | One per case page: a zine page with the case's hero capture as a duotone, from `og-case.html` and `src/data/work.json` (`--site` or `--cases`). |

## Rules

1. **The mark** is the zero from code fonts: a stadium with a slash through it, so it can't be read as the letter O. SprintZero, spelled the way developers write it. One solid ink: pink on paper, pink on the riso-black tile (avatars, icons, favicon), riso black on the pink band. Clear space: half the zero's width. Never outline, rotate, double or offset it, and never put it in a circle.
2. **Inks**: pink is the action (CTA, the mark, the playhead), green is structure (the plate under buttons, bars, highlights), headlines print in ink. Pink and green never set small text; use `pink-text` / `green-text`. One full pink band per page at most.
3. **Print, not effects**: halftone dots instead of gradients; duotone captures (grayscale proof multiplied into a tint, full colour on hover); rubber stamps. Never gradients, glows, glass, blobs, pill buttons, doubled or misregistered type, film grain, blue or emoji.
4. **Type**: Anybody does headlines (width 114–138, weight 820–900, one solid ink), numerals (width 62) and body (width 100). DM Mono does stamps and timestamps only, uppercase. Both load with `display: optional`, so nothing swaps mid-view.
5. **Motion** is print: stamps land with a small thud, pages lift and straighten, numbers drop into their cells. Only transform and opacity animate. `prefers-reduced-motion` lands everything in its final state.
6. **Corners**: 6px on buttons, chips and sheets; zine pages square and a little crooked.
7. **Honesty**: every number is real (build times as reported, capacity, price range). No invented testimonials, logos, metrics or scarcity. The operator is Asuma; never a pretend team.
8. **One CTA label everywhere**: "Book a 30-minute call" (the same words Murmur uses for its SprintZero band).
9. No SprintZero branding on Murmur assets, and no Murmur look on SprintZero ones.

## Cal.com

Upload `export/light/01-avatar-1000x1000.png` as the Cal profile photo, and set the brand colour to `#FF48B0` (light) / `#FF5CBA` (dark). The embed on /book already themes itself from `tokens.json`.
