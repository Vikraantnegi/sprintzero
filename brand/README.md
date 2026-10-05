# SprintZero brand kit (v3.0 · Summit Window · October 2026)

**Summit Window.** The 72 hours drawn as a mountain. A survey sheet with 72 contour lines, one per hour, and a route from base camp on Friday to the summit on Monday. Exact, calm and cartographic: paper, ink, brown contours, one red route. Every sprint is a climb with four camps (T+0, T+24, T+60, T+72) and a handover at the top.

v3.0 replaced v2.1 "Riso Press" (pink and green spot inks, halftone, offset prints, wide Anybody type, rounded corners), which the operator disliked. The mark is unchanged in shape (the slashed zero from v2.1) but now prints in route red.

Two editions: **Survey** (warm survey paper; the primary edition, `light`) and **Night** (the same sheet at night: deep teal-black, chalk ink, pale-teal contours, a coral route; `dark`). The site, the templates and every export read the same tokens.

```
brand/
├── tokens.json          the source of truth: colour (both editions), type, space, motion, mark and usage rules
├── geometry.mjs         the mark as geometry: the slashed zero and its tile (the site renders from it too)
├── build-tokens.mjs     tokens.json → shared/tokens.css, shared/marks.js, mark SVGs, src/app/icon.svg
├── build-summit.mjs     src/lib/topo.ts → shared/summit.js and motion/src/kit/summit.json (the map)
├── fonts/               Barlow Condensed, Barlow, IBM Plex Mono as WOFF2 (OFL), so renders need no network
├── shared/
│   ├── tokens.css       generated; imported by src/app/globals.css and by every template
│   ├── marks.js         generated; the mark as SVG strings for the templates
│   ├── summit.js        generated; the 72 contours, the route and its camps as data
│   ├── mark.svg         the slashed zero, route red
│   ├── mark-tile.svg    the zero on the survey-ink tile (avatars, app icons)
│   ├── brand.css        template styles: survey sheet, cartouche, plate, neatline, wordmark, CTA, ruler
│   └── brand.js         template runtime: ?theme, ?w/&h, ?text, marks, wordmark, map, ruler, compass
├── social/*.html        one template per asset
├── render.mjs           renders every template to PNG, both editions
└── export/{light,dark}/ the rendered PNGs (commit these)
```

## Commands

```bash
npm run tokens                        # after editing tokens.json or geometry.mjs
npm run tokens:check                  # fails if generated files are stale (part of `npm run check`)
node brand/build-summit.mjs           # after src/lib/topo.ts changes (add --check to verify)
npm run brand:render                  # every asset, both editions
npm run brand:render -- --theme light # one edition
npm run brand:render -- --only og     # names containing "og"
npm run brand:render -- --site        # also install the site's OG/Twitter image, apple icon, logo PNG and case OGs
npm run brand:render -- --only none --cases   # just the case pages' share images
```

Chromium for playwright-core, once: `npx playwright-core install chromium` (render.mjs falls back to Google Chrome, or `CHROME_PATH`). Fonts load from `brand/fonts`, the map from `shared/summit.js`: nothing is fetched at render time.

Open any template in a browser to tweak it: `brand/social/og.html?theme=dark&w=1200&h=630`. `?text=` replaces the headline (`<span class="line">` per line).

In templates: `data-wordmark` draws the lockup, `data-mark="zero|tile"` the mark, `data-summit` the map (`data-scale`, `data-focus`, `data-at`, `data-camps`, `data-sub`; see the header of `shared/brand.js`), `data-ruler` the 72-hour ruler, `data-compass` the north arrow and coordinate, `data-scalebar` the "1 contour = 1 hour" bar, `data-fit` shrinks a headline until it fits.

## Assets

| File | Size | Use |
|---|---|---|
| `01-avatar-1000x1000` | 1000×1000 | The tile, full bleed. X, LinkedIn, YouTube, GitHub, **Cal.com profile photo**. |
| `02-x-header-1500x500` | 1500×500 | The profile photo covers the bottom left, so the cartouche starts at x=520 and the map runs behind it. |
| `03-linkedin-banner-1584x396` | 1584×396 | The cartouche starts at x=560. |
| `04-og-1200x630` | 1200×630 | Light edition is the site's `opengraph-image.png` and `twitter-image.png`. |
| `05-end-card-*` | 1920×1080, 1080×1920 | Last frame of project films: the map, a cartouche with the offer, one route-red CTA "Book a 30-minute call". |
| `06-icon-512`, `06-icon-180` | square | The tile. 180 is `src/app/apple-icon.png`. |
| `07-mark-512` | 512×512 | The tile. `public/brand/sprintzero-mark-512.png` (JSON-LD logo). |
| `sprintzero-brand-foundations-v3.0` | 1440×auto | The reference sheet: map, mark, colour, type, sheet furniture, components, motion, voice. |
| `public/og/work-<slug>.png` | 1200×630 | One per case page: the build's name and time on a cartouche, its real hero capture in a plate, from `og-case.html` and `src/data/work.json` (`--site` or `--cases`). |

## Colour

All values are in `tokens.json`; contrast ratios are against the edition's paper (`bg`).

| Token | Survey | Ratio | Night | Ratio | Use |
|---|---|---|---|---|---|
| `bg` | `#EEE8D8` | | `#0D1417` | | Paper |
| `bg-2` | `#E6DFCB` | | `#121C20` | | Sunken paper: alternate sheets, wells, panels |
| `surface` | `#F6F1E4` | | `#0D1417` | | Cards (with an ink border) |
| `tint` | `#EBD3C2` | | `#2A1E1D` | | Route at 12%: hover, highlight |
| `ink` | `#1B1A17` | 14.2 | `#E7EFEC` | 15.9 | Body text, headlines |
| `ink-2` | `#4B463C` | 7.7 | `#A9BDB7` | 9.4 | Secondary text |
| `ink-3` | `#645F54` | 5.2 | `#86A09A` | 6.7 | Labels and meta; never below 12px |
| `route` | `#D23B1D` | 3.9 | `#FF6B4A` | 6.6 | Fills, CTA, markers, display type 24px and up |
| `route-text` | `#A82A10` | 5.7 | `#FF8A6E` | 8.1 | The route as small text and links (4.9 on a tint) |
| `cont` | `#8A5B34` | 4.7 | `#5C9585` | 5.4 | Contour lines. Decorative; not for text |
| `idx` | `#5A3515` | 8.8 | `#B7E3D6` | 13.3 | Index contours (every 24th line) |
| `on-route` | `#FFFFFF` | 4.8 (on route) | `#0D1417` | 6.6 (on route) | Text on a route fill |
| `grid` | 7% ink | | 6% ink | | The 120px survey grid |

Two to watch: `ink-3` on a Survey `tint` is 4.4:1, so use `ink-2` there; survey ink on a route-red band is 3.6:1, which is fine for the mark and display type, not for small text. On the Night band the ink is `#0D1417` (6.6:1).

## Type

| Face | Weights | Use |
|---|---|---|
| Barlow Condensed | 500 to 800 | Headlines, numerals, card titles, buttons, map labels. Always uppercase, weight 700 to 800, tight leading. |
| Barlow | 400 to 600 | Reading text. Sentence case. |
| IBM Plex Mono | 400, 500 | Sheet labels, coordinates, hours, stamps. Uppercase, tracked +0.1em, 12px minimum. |

Scale (fluid, from `tokens.json`): `display-xl` clamp(3rem, 1.1rem + 6.1vw, 6.25rem) at 0.9; `display-l` up to 5.5rem at 0.92; `display-m` up to 2.75rem; `numeral` up to 7rem at 0.88; `h3` 1.625rem at 700; `body-l` 1.125 to 1.3125rem; `body` 1.0625rem at 1.6; `small` 0.9375rem; `stamp` 0.8125rem; `stamp-s` 0.75rem. On the site the three faces load with `display: optional`, so nothing swaps mid-view.

## Rules

1. **The mark** is the zero from code fonts: a stadium with a slash through it, so it can't be read as the letter O. SprintZero, spelled the way developers write it. One solid ink: route red on the paper (both editions); route red on the survey-ink tile (`#1B1A17`) for avatars, app icons and the favicon; survey ink on a route-red band.
   - **Lockup**: the zero, then SPRINTZERO in Barlow Condensed 800 tracked +0.14em, then STUDIOS in IBM Plex Mono. The zero is 1.15× the cap height.
   - **Clear space**: half the zero's width on every side.
   - **Never**: recolour it outside those inks, outline, rotate or skew it, double or offset it, put it in a circle.
2. **Inks**: red is the route and the action (CTAs, markers, the climber's trail, the mark). Brown is the land (contours, rules on maps). Headlines print in ink. Red as small text only in its `route-text` variant; `route` never sets text under 24px on paper.
3. **The sheet**: paper with the 120px hairline grid; 72 contour lines (every 6th a little heavier, every 24th an index contour); one red route through four camps; a neatline, north arrow, the coordinates of Chandigarh and a "1 contour = 1 hour" scale bar. The map is generated from `src/lib/topo.ts`, so the share images show the same mountain as the hero.
4. **Corners are square.** Cards are bordered sheets with a double rule (a cartouche: 2px ink border and a hairline inside it). Captures sit in a plate (2px ink border on sunken paper) with a label tab.
5. **Never**: gradients, glows, glass, blobs, pill buttons, drop shadows, film grain, blue, purple, emoji, stock icons, invented numbers, doubled or misregistered type.
6. **Motion** is survey, not flow: lines draw, markers appear, the climber moves with the scroll. Only transform, opacity and stroke-dashoffset animate. `prefers-reduced-motion` lands everything in its final state.
7. **Honesty**: every number is real (build times as reported, capacity, price range). No invented testimonials, logos, metrics or scarcity. The operator is Asuma; never a pretend team.
8. **One CTA label everywhere**: "Book a 30-minute call" (the same words Murmur uses for its SprintZero band).
9. No SprintZero branding on Murmur assets, and no Murmur look on SprintZero ones.

## Cal.com

Upload `export/light/01-avatar-1000x1000.png` as the Cal profile photo, and set the brand colour to `#D23B1D` (light) / `#FF6B4A` (dark), the `route` token. The embed on /book already themes itself from `tokens.json`.
