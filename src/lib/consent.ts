/**
 * Analytics consent.
 *
 * - Do-Not-Track or Global Privacy Control: analytics never start and no banner shows.
 * - Devices on a European time zone (the EU and EEA, the UK and Switzerland, plus a few
 *   neighbours: over-inclusive on purpose) choose in a banner before analytics start.
 * - Everyone else gets analytics by default.
 * - Anyone can change their mind from "Cookie settings" in the footer.
 *
 * The choice lives in localStorage (sz-consent). Detection is the browser's time zone,
 * so there's no server lookup, no extra request and no extra cookie.
 */

export type Consent = "granted" | "denied";

const KEY = "sz-consent";
/** Fired on window when the choice changes; providers.tsx starts or stops analytics. */
export const CONSENT_EVENT = "sz:consent";
/** Fired on window to reopen the choice (the footer's "Cookie settings"). */
export const CONSENT_OPEN_EVENT = "sz:consent-open";

/** EU/EEA time zones outside "Europe/…": islands, outermost regions, Cyprus. */
const EU_OUTSIDE_EUROPE_TZ = new Set([
  "Atlantic/Canary",
  "Atlantic/Madeira",
  "Atlantic/Azores",
  "Atlantic/Reykjavik",
  "Atlantic/Faroe",
  "Africa/Ceuta",
  "Asia/Nicosia",
  "Asia/Famagusta",
  "America/Guadeloupe",
  "America/Martinique",
  "America/Cayenne",
  "America/St_Barthelemy",
  "America/Marigot",
  "Indian/Reunion",
  "Indian/Mayotte",
]);

export function inEurope(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    return tz.startsWith("Europe/") || EU_OUTSIDE_EUROPE_TZ.has(tz);
  } catch {
    return false;
  }
}

/** Do-Not-Track or Global Privacy Control. */
export function browserOptOut(): boolean {
  const nav = navigator as Navigator & { msDoNotTrack?: string; globalPrivacyControl?: boolean };
  const win = window as Window & { doNotTrack?: string };
  const dnt = [nav.doNotTrack, win.doNotTrack, nav.msDoNotTrack].some((v) => v === "1" || v === "yes");
  return dnt || nav.globalPrivacyControl === true;
}

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function writeConsent(c: Consent): void {
  try {
    localStorage.setItem(KEY, c);
  } catch {
    // storage blocked: the choice lasts for this page only
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

/** May analytics run right now? */
export function analyticsAllowed(): boolean {
  if (browserOptOut()) return false;
  const c = readConsent();
  if (c) return c === "granted";
  return !inEurope();
}

/** Should the banner ask? */
export function needsChoice(): boolean {
  return !browserOptOut() && readConsent() === null && inEurope();
}

export function openConsentSettings(): void {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

/** Remove everything analytics stored: PostHog's cookie and storage, and the first-touch cookie. */
export function clearAnalyticsStorage(): void {
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0]?.trim();
    if (name && (name.startsWith("ph_") || name === "sz_ft")) {
      document.cookie = `${name}=; path=/; max-age=0`;
    }
  }
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith("ph_") || k.startsWith("__ph")) localStorage.removeItem(k);
    for (const k of Object.keys(sessionStorage)) if (k.startsWith("ph_") || k.startsWith("__ph")) sessionStorage.removeItem(k);
  } catch {
    // storage blocked: nothing was stored there
  }
}
