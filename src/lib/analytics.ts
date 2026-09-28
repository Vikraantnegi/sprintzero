import posthog from "posthog-js";

/**
 * Explicit events only: autocapture, surveys and recordings are off (see
 * providers.tsx). Never put an email, a name or free text a visitor typed into
 * a property.
 *
 * Funnel, in order:
 *   $pageview → section_viewed → book_cta_clicked (cta_location)
 *   → book_page_viewed → scheduler_loaded → discovery_call_booked
 * Scope builder: scope_builder_started → scope_builder_completed (on its CTA,
 *   with kinds, features, hours, price, estimate, verdict) → the same booking steps.
 * Side paths: murmur_link_clicked, work_link_clicked, faq_opened, theme_changed.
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

export function capture(event: string, properties?: Props): void {
  if (!ready()) return;
  posthog.capture(event, properties);
}

/** Only after explicit identity (a completed booking). */
export function identify(distinctId: string, properties?: Props): void {
  if (!ready()) return;
  posthog.identify(distinctId, properties);
}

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
