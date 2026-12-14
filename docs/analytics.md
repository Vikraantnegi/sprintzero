# Analytics: events and funnels

PostHog Cloud (EU). Explicit events only: no autocapture, session recordings or surveys (see `src/app/providers.tsx` and `/privacy`). Events live in `src/lib/analytics.ts`; the delegated click listener, scroll depth and page-type events are in `src/components/site/Observers.tsx`.

Analytics need `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` (`https://eu.i.posthog.com`) in the environment. With no key, nothing starts (that's the case locally unless `.env.local` has one). Visitors with Do-Not-Track or Global Privacy Control are never tracked; visitors on a European time zone are tracked only after "Allow" in the cookie banner.

## Super properties (on every event)

From the first visit (`sz_ft` cookie, 90 days): `ft_utm_source`, `ft_utm_medium`, `ft_utm_campaign`, `ft_utm_content`, `ft_utm_term`, `ft_referrer`, `ft_landing_path`, `came_from_murmur`.

## Events

| Event | When | Properties |
|---|---|---|
| `$pageview` | Every route (also client-side navigation) | `$current_url` |
| `$pageleave` | Leaving a page (PostHog built-in) | |
| `section_viewed` | A section crosses the middle of the screen, once per page view | `section` (`top`, `gap`, `sprint`, `work`, `pricing`, `operator`, `faq`, `closing`, `about`, `contact`, `book`) |
| `scroll_depth` | 25, 50, 75, 100% of the page, once each per page view | `percent` |
| `link_clicked` | Any link | `href` (path for internal, origin+path for external, `mailto`), `kind` (`anchor`, `internal`, `external`, `mailto`), `label` (the link's own text), `section` (`header`, `footer`, `sticky_cta` or the section id) |
| `button_clicked` | Any button or FAQ question | `label`, `section` |
| `book_cta_clicked` | The "Book a 30-minute call" button anywhere | `cta_location` (`header`, `header_mobile`, `hero`, `sprint`, `work`, `scope`, `closing`, `footer`, `sticky_mobile`, `about`, `contact`, `not_found`) |
| `email_clicked` | The email address | `section` |
| `nav_menu_opened` | The phone menu | |
| `theme_changed` | Survey / Night toggle | `theme` |
| `hero_camp_reached` | The hero climb passes a camp, first time per page view | `camp` (`t24`, `t60`, `t72`) |
| `scope_builder_started` | First change in the scope builder | `kinds` |
| `scope_option_toggled` | Every change in the scope builder | `group` (`kind`, `feature`, `plan`), `option`, `on`, `hours` (total after the change) |
| `scope_preset_picked` | A scope preset ("Launch page with checkout") tapped; it fills every pick at once and sends no `scope_option_toggled` (the tap also sends `button_clicked` with `label` `Preset: Launch page with checkout`) | `preset` (`launch`), `hours`, `price`, `was_on` (it was already the scope, so this tap turned the preset off: it gives back the picks from before the preset, or, if the visitor built the preset's picks by hand, keeps their build type and start and clears the preset's features; `hours` and `price` are then the picks after the tap). Before PR 17 deployed, `was_on` = true was a re-tap that changed nothing, so keep insights on `was_on` to dates after that deploy |
| `scope_builder_completed` | The scope builder's booking button | `kinds`, `kind_count`, `features`, `feature_count`, `plan`, `hours`, `price`, `estimate`, `verdict`, `from_preset`, `preset`, `preset_tapped` |
| `faq_opened` | A question opened | `question` |
| `work_link_clicked` | A build's own site, from a card or case page | `build`, `href` |
| `case_study_viewed` | `/work/<build>` | `build` |
| `time_slider_used` | The Sukhna time-of-day slider reaches a stop, first time each | `build`, `stop` |
| `trailer_played` | A case-study trailer | `build` |
| `book_page_viewed` | `/book` | Scope properties (below) |
| `scheduler_loaded` | The Cal.com booker is ready | |
| `scheduler_failed` | The Cal.com booker failed to load | |
| `discovery_call_booked` | A booking went through (Cal `bookingSuccessfulV2`); the visitor is identified by the booking uid | `booking_uid`, `start_time`, `end_time`, `event_type_id`, `status`, and the scope properties (below) |
| `not_found_viewed` | The 404 page | `path` |

### Scope properties

From `scopeProps()` in `src/lib/analytics.ts`, read from the `?scope=` the builder puts on `/book`:

| Property | Value |
|---|---|
| `has_scope` | `/book` has a `?scope=` that decodes to a valid scope (before this PR, any non-empty `?scope=`; a broken or outdated link now counts as false) |
| `from_preset` | The scope is exactly a preset's picks (matched by picks, so a scope built by hand to the same picks counts too; `scope_preset_picked` and `preset_tapped` are the record of an actual tap). A preset tapped and then edited is `false`: by then it is a custom scope (`scope_builder_completed` keeps `preset_tapped` for that case) |
| `preset` | The preset's id (`launch`), or `none` |
| `scope_hours`, `scope_price`, `scope_verdict` | The quote, as the builder showed it (`scope_price` is empty past 72 hours) |

PostHog's bot filter drops events from headless browsers, so `npm run verify` and other Playwright runs send nothing even with a key set.

The CTA button sends both `book_cta_clicked` (use this one in funnels) and `link_clicked`.

## Funnels

Build each as a Funnel insight, conversion window 14 days, ordered steps, counted by unique users.

1. **Main: landed to booked** (the one that matters)
   `$pageview` → `book_cta_clicked` → `discovery_call_booked`
   Breakdown by `ft_utm_source` (then `cta_location` on step 2) to see which channel and which button bring bookings.
2. **Booking page drop-off**
   `book_page_viewed` → `scheduler_loaded` → `discovery_call_booked`
   Shows whether people leave at the page, the calendar, or after picking a slot. Watch `scheduler_failed` next to it.
3. **Scope builder to booking**
   `scope_builder_started` → `scope_builder_completed` → `book_page_viewed` (`has_scope` = true) → `scheduler_loaded` → `discovery_call_booked` (`has_scope` = true)
   Breakdown by `verdict` (`room`, `full`, `over`): does seeing the price help or scare. Then by `from_preset`: presets against custom scopes. Set breakdown attribution to step 2 (`scope_builder_completed`): step 1 carries neither property.
4. **Home page read-through**
   `$pageview` (URL = `/`) → `section_viewed` (gap) → `section_viewed` (sprint) → `section_viewed` (pricing) → `section_viewed` (faq) → `book_cta_clicked`
   Where people stop reading.
5. **Hero climb to action**
   `$pageview` (URL = `/`) → `hero_camp_reached` (t72) → `book_cta_clicked`
   Is the scroll-to-climb hero earning its place.
6. **Proof to booking**
   `case_study_viewed` → `book_cta_clicked` → `discovery_call_booked`
   Breakdown by `build`: which case studies convert.
7. **Launch preset to booking** (the Round 4 Sprint)
   `scope_preset_picked` (`preset` = launch, `was_on` = false) → `scope_builder_completed` (`from_preset` = true) → `book_page_viewed` (`from_preset` = true) → `discovery_call_booked` (`from_preset` = true)
   How many who tap the preset book it as is. Compare with funnel 3 filtered to `from_preset` = false.

## Dashboard

One dashboard, "SprintZero site":

- The seven funnels above.
- Trends: unique visitors per day (`$pageview`), bookings per week (`discovery_call_booked`).
- `book_cta_clicked` by `cta_location` (bar).
- `section_viewed` by `section` (bar, unique users): how far the home page gets read.
- `scroll_depth` by `percent`, filtered to `/`.
- `faq_opened` by `question`.
- `link_clicked` where `kind` = `external`, by `href`: which builds people go and look at.
- `scope_builder_completed` by `verdict`, and the median of `hours`.
- `discovery_call_booked` by `preset` (bar): bookings from the launch preset, from a custom scope (`none` with `has_scope`), and with no scope.
