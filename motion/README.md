# Motion

SprintZero's films, built in [Remotion](https://www.remotion.dev) from **real captures of the site**. The first is the launch film: the revamped site, scene by scene, with captions, arrows and stamps on top, ending on the end card.

| Format | Size | For |
|---|---|---|
| `Launch-16x9` | 1920×1080 | X, LinkedIn, YouTube |
| `Launch-9x16` | 1080×1920 | Reels, Shorts, phones (its own layout, from phone captures) |

45 s: 90 beats at 120 BPM (`timing.json`). The music bed is generated from the same file, so every cut lands on a beat.

## Rules

1. **Real captures only.** Never redraw the site in code. Scenes show captures from `capture.mjs`: frame-by-frame recordings of interactions (the pile fanning, chips repricing the order slip) and section stills. Arrows, highlights, stamps, captions and the cursor are drawn on top; the site underneath is always a capture.
2. **Every claim is on the site.** Captions say what the site does and nothing it doesn't.
3. **No analytics from captures.** Capture against a local production build (the local PostHog key is empty); requests to PostHog are also blocked.

## Commands

```bash
# 1. a production build of the site, served locally
NEXT_DIST_DIR=.next-verify npx next build && NEXT_DIST_DIR=.next-verify npx next start -p 3200

# 2. capture it (both formats; --only desktop|mobile; --base <url>)
npm run motion:capture
node motion/contact-sheet.mjs          # review every capture by eye

# 3. the music bed (license-free placeholder, from timing.json)
npm run motion:bed

# 4. preview and render
npm run motion:studio                   # Remotion Studio: scrub, tweak
npm run motion:render                   # both formats → motion/out/sprintzero-launch-*.mp4
npm run motion:render -- --only 9x16    # one format
npm run motion:render -- --stills       # a PNG from each scene, to review
npm run motion:render -- --no-music     # silent
```

Captures, the bed, brand copies and renders are generated and gitignored. Rendering uses the Chromium that `playwright-core` installed.

## Layout

```
motion/
├── timing.json          scene lengths in beats (the bed reads it too)
├── capture.mjs          real captures → public/captures/ (+ index.json)
├── contact-sheet.mjs    every capture on one sheet
├── make-bed.mjs         the music bed → public/audio/bed.mp3
├── prepare.mjs          copies the share card and avatar from brand/export/
├── render.mjs           renders the compositions
└── src/
    ├── kit/             reusable: theme (from brand/tokens.json), fonts, timing,
    │                    Screen, ClipView (frames + cursor), StillView, Arrow,
    │                    Highlight, Caption, Stamp, Zero, Wordmark, Paper
    └── launch/          the launch film's scenes
```

The kit is for the next films too (case films ending on `brand/export/*/05-end-card-*`): add a folder next to `launch/`, reuse the kit.

## Swapping the music

Drop a licensed track at `motion/public/audio/bed.mp3` (45 s, or trim in the composition) and render again. A voiceover can go in the same way.

## Licence

Remotion is free for individuals and companies of up to three people; SprintZero qualifies. Check [remotion.dev/license](https://www.remotion.dev/license) if that changes.
