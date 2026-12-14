import posthog from "posthog-js";
import { analyticsAllowed } from "@/lib/consent";
import { decodeScope, matchPreset, quote, type Scope } from "@/lib/scope";

/**
 * Explicit events only: autocapture, surveys and recordings are off (see
 * providers.tsx). Never put an email, a name or free text a visitor typed into
 * a property.
 *
 * Every event, its properties and the funnels built on them: docs/analytics.md.
 *
 * Main funnel: $pageview → book_cta_clicked (cta_location) → book_page_viewed
 *   → scheduler_loaded → discovery_call_booked.
 * Scope funnel: scope_builder_started → scope_preset_picked (optional) → scope_builder_completed
 *   → book_page_viewed → discovery_call_booked, all four after the builder carrying from_preset.
 * Everything else adds context: section_viewed, scroll_depth, link_clicked,
 * button_clicked (both from one delegated listener in Observers), hero_camp_reached,
 * scope_option_toggled, scope_preset_picked, scope_builder_started / _completed, case_study_viewed,
 * time_slider_used, trailer_played, faq_opened, nav_menu_opened, theme_changed,
 * work_link_clicked, email_clicked, not_found_viewed, scheduler_failed.
 */

type Props = Record<string, string | number | boolean | null | undefined>;

export type CtaLocation =
  | "header"
  | "header_mobile"
  | "hero"
  | "sprint"
  | "pricing"
  | "closing"
  | "footer"
  | "sticky_mobile"
  | "about"
  | "contact"
  | "not_found"
  | (string & {});

/**
 * Loaded, and not opted out. With Do-Not-Track on, respect_dnt opts PostHog out
 * but it still reports itself loaded, so check both: nothing is captured and
 * no first-touch cookie is set for those visitors.
 */
function ready(): boolean {
  return typeof window !== "undefined" && posthog.__loaded === true && !posthog.has_opted_out_capturing();
}

/**
 * Events from the first moments of a visit (the hero's section_viewed fires on mount)
 * can come before PostHog has loaded. When analytics are allowed they wait here and go
 * out once it's ready (flushPending, from providers.tsx). Nothing is held for a visitor
 * who hasn't allowed analytics, so nothing from before a choice is ever sent.
 */
const pending: { event: string; properties?: Props }[] = [];
const MAX_PENDING = 50;

export function capture(event: string, properties?: Props): void {
  if (ready()) {
    posthog.capture(event, properties);
    return;
  }
  if (typeof window === "undefined" || posthog.__loaded || !analyticsAllowed()) return;
  if (pending.length < MAX_PENDING) pending.push({ event, properties });
}

/** Sends what waited for PostHog to load, in order. Called after each page view; a no-op once the queue is empty. */
export function flushPending(): void {
  if (!ready()) {
    pending.length = 0;
    return;
  }
  for (const e of pending.splice(0)) posthog.capture(e.event, e.properties);
}

/** Only after explicit identity (a completed booking). */
export function identify(distinctId: string, properties?: Props): void {
  if (!ready()) return;
  posthog.identify(distinctId, properties);
}

/**
 * What a scope looks like in an event: how big it is and whether it is exactly a preset's picks.
 * from_preset is the funnel flag (a preset tapped and then edited counts as false: it is a custom scope by then).
 * Ids and numbers only, never the visitor's own words.
 */
export function scopeProps(scope: Scope | null): Props {
  if (!scope) return { has_scope: false, from_preset: false, preset: "none" };
  const q = quote(scope);
  const preset = matchPreset(scope);
  return {
    has_scope: true,
    from_preset: Boolean(preset),
    preset: preset?.id ?? "none",
    scope_hours: q.hours,
    scope_price: q.price,
    scope_verdict: q.verdict,
  };
}

/** The same, from the ?scope= value the builder puts on /book. */
export const scopeParamProps = (raw: string | null | undefined): Props => scopeProps(decodeScope(raw));

export const track = {
  pageViewed: (url: string) => capture("$pageview", { $current_url: url }),
  sectionViewed: (section: string) => capture("section_viewed", { section }),
  bookCtaClicked: (location: CtaLocation) => capture("book_cta_clicked", { cta_location: location }),
  murmurLinkClicked: (location: CtaLocation) => capture("murmur_link_clicked", { cta_location: location }),
  workLinkClicked: (build: string, href: string) => capture("work_link_clicked", { build, href }),
  faqOpened: (question: string) => capture("faq_opened", { question }),
  themeChanged: (theme: "light" | "dark") => capture("theme_changed", { theme }),
  scopeStarted: (kinds: string) => capture("scope_builder_started", { kinds }),
  scopeCompleted: (props: Props) => capture("scope_builder_completed", props),
  bookPageViewed: (props?: Props) => capture("book_page_viewed", props),
  schedulerLoaded: () => capture("scheduler_loaded"),
  callBooked: (props: Props) => capture("discovery_call_booked", props),
  schedulerFailed: () => capture("scheduler_failed"),

  /** Any link or button, from the delegated listener in Observers. label is the control's own visible text. */
  linkClicked: (props: { href: string; kind: "anchor" | "internal" | "external" | "mailto"; label: string; section: string }) =>
    capture("link_clicked", props),
  buttonClicked: (props: { label: string; section: string }) => capture("button_clicked", props),
  emailClicked: (section: string) => capture("email_clicked", { section }),
  scrollDepth: (percent: 25 | 50 | 75 | 100) => capture("scroll_depth", { percent }),
  notFoundViewed: (path: string) => capture("not_found_viewed", { path }),
  caseStudyViewed: (build: string) => capture("case_study_viewed", { build }),

  /** The hero climb: the first time a visitor scrolls the climber past each camp on this page view. */
  heroCampReached: (camp: "t24" | "t60" | "t72") => capture("hero_camp_reached", { camp }),
  /** A preset tapped: it fills (or, with was_on, gives back) every pick at once, so it sends this instead of scope_option_toggled. */
  scopePresetPicked: (props: { preset: string; hours: number; price: number | null; was_on: boolean }) =>
    capture("scope_preset_picked", props),
  scopeOptionToggled: (props: { group: "kind" | "feature" | "plan"; option: string; on: boolean; hours: number }) =>
    capture("scope_option_toggled", props),
  timeSliderUsed: (build: string, stop: string) => capture("time_slider_used", { build, stop }),
  trailerPlayed: (build: string) => capture("trailer_played", { build }),
  navMenuOpened: () => capture("nav_menu_opened"),
};

/* ---------- First touch ----------
 * Set-once, host-only cookie (sz_ft) with the UTMs or the external referrer
 * that first brought someone here. Registered as super properties so every
 * event carries it, including discovery_call_booked.
 */
const FT_COOKIE = "sz_ft";
const FT_MAX_AGE = 60 * 60 * 24 * 90;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

type FirstTouch = Partial<Record<(typeof UTM_KEYS)[number] | "referrer" | "landing_path", string>>;

function readFirstTouch(): FirstTouch | null {
  const m = document.cookie.match(new RegExp(`${FT_COOKIE}=([^;]+)`));
  if (!m) return null;
  try {
    return JSON.parse(decodeURIComponent(m[1])) as FirstTouch;
  } catch {
    return null;
  }
}

export function registerFirstTouch(): void {
  if (!ready()) return;
  let ft = readFirstTouch();
  if (!ft) {
    const params = new URLSearchParams(window.location.search);
    const referrer =
      document.referrer && !new URL(document.referrer).hostname.endsWith("sprint0.trymurmur.studio")
        ? document.referrer
        : "";
    const next: FirstTouch = {};
    for (const k of UTM_KEYS) {
      const v = params.get(k);
      if (v) next[k] = v.slice(0, 120);
    }
    if (referrer) next.referrer = referrer.slice(0, 200);
    if (Object.keys(next).length === 0) return;
    next.landing_path = window.location.pathname;
    ft = next;
    document.cookie = `${FT_COOKIE}=${encodeURIComponent(JSON.stringify(ft))}; path=/; max-age=${FT_MAX_AGE}; SameSite=Lax; Secure`;
  }
  const props: Props = {};
  for (const [k, v] of Object.entries(ft)) props[`ft_${k}`] = v;
  props.came_from_murmur =
    ft.utm_source === "murmur" || Boolean(ft.referrer && /(^|\.)trymurmur\.studio/.test(new URL(ft.referrer).hostname));
  posthog.register(props);
}

export { posthog };
