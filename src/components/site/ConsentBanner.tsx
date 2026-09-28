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

/** Same weight for both answers: neither is the "real" button. */
const choiceClass =
  "t-small h-11 flex-1 whitespace-nowrap rounded-[var(--radius-print)] border-2 border-ink bg-bg px-2 font-[700] text-ink transition-colors duration-[var(--fast)] hover:bg-tint-pink";

/**
 * The analytics choice. Asks on its own only on a European time zone, before
 * anything is stored (src/lib/consent.ts); anyone can reopen it from the
 * footer's "Cookie settings". A fixed card over the page, so it moves nothing.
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
      className="fixed inset-x-3 bottom-3 z-[60] animate-[rise_var(--base)_var(--ease-snap)_both] rounded-[var(--radius-print)] border-2 border-ink bg-bg p-5 shadow-[6px_6px_0_0_var(--tint-pink)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[26rem]"
    >
      <p className="t-stamp-s flex items-center gap-2.5 text-ink">
        <span className="size-2 rounded-full bg-pink" aria-hidden />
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
        <button type="button" className={choiceClass} onClick={() => choose("granted")}>
          Allow analytics
        </button>
        <button type="button" className={choiceClass} onClick={() => choose("denied")}>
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
