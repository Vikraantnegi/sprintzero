"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { underline } from "@/components/site/Links";
import { analyticsAllowed, CONSENT_EVENT, CONSENT_OPEN_EVENT, needsChoice, writeConsent, type Consent } from "@/lib/consent";

const subscribe = (cb: () => void) => {
  window.addEventListener(CONSENT_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CONSENT_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

/** Both answers look the same: same size, place and weight, so neither reads as the real button. Flat, square, caps like the CTA. */
const choiceBase =
  "h-11 flex-1 whitespace-nowrap border-2 border-ink bg-surface px-2 font-display text-[1rem] font-[700] uppercase tracking-[0.08em] text-ink transition-colors duration-[var(--fast)] hover:bg-ink hover:text-bg";
const allowClass = choiceBase;
const declineClass = choiceBase;

/**
 * The analytics choice. Asks on its own only on a European time zone, before
 * anything is stored (src/lib/consent.ts); anyone can reopen it from the
 * footer's "Cookie settings". A fixed cartouche over the page, so it moves nothing.
 */
export function ConsentBanner() {
  const pending = useSyncExternalStore(subscribe, needsChoice, () => false);
  const [settings, setSettings] = useState<null | "on" | "off">(null);

  useEffect(() => {
    const open = () => setSettings(analyticsAllowed() ? "on" : "off");
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open);
  }, []);

  useEffect(() => {
    if (!settings) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSettings(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settings]);

  if (!pending && !settings) return null;

  const choose = (c: Consent) => {
    setSettings(null);
    writeConsent(c);
  };

  return (
    <section
      role="region"
      aria-label="Cookie choice"
      className="fixed inset-x-3 bottom-3 z-[60] animate-[rise_var(--base)_var(--ease-snap)_both] border-2 border-ink bg-surface p-5 [outline-offset:-9px] [outline:1px_solid_var(--ink)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[26rem]"
    >
      <p className="t-stamp-s flex items-center gap-2.5 text-ink">
        <span className="tri" aria-hidden />
        Cookies · your choice
        {settings ? <span className="ml-auto text-ink-3">Analytics now {settings}</span> : null}
      </p>
      <p className="t-small mt-3 text-ink-2">
        Can we use analytics cookies? PostHog, on EU servers, would record which pages and buttons you use, so we can see what
        helps. No ads, no tracking across sites, nothing you type.{" "}
        <Link href="/privacy" className={`text-ink ${underline}`}>
          Privacy policy
        </Link>
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" className={allowClass} onClick={() => choose("granted")}>
          Allow analytics
        </button>
        <button type="button" className={declineClass} onClick={() => choose("denied")}>
          No thanks
        </button>
      </div>
    </section>
  );
}

/** The footer's way back to the choice. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
    >
      Cookie settings
    </button>
  );
}
