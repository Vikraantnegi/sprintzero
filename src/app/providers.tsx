"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { flushPending, registerFirstTouch, scopeParamProps, track } from "@/lib/analytics";
import { analyticsAllowed, clearAnalyticsStorage, CONSENT_EVENT } from "@/lib/consent";

function PageViews() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!pathname || !posthog.__loaded) return;
    const search = searchParams?.toString();
    track.pageViewed(`${window.location.origin}${pathname}${search ? `?${search}` : ""}`);
    // Anything that fired before PostHog loaded (the hero's section_viewed) goes out after the page view.
    flushPending();
    if (pathname === "/book") track.bookPageViewed(scopeParamProps(searchParams?.get("scope")));
    const work = pathname.match(/^\/work\/([^/]+)/);
    if (work) track.caseStudyViewed(work[1]);
    if (document.querySelector("[data-not-found]")) track.notFoundViewed(pathname);
  }, [pathname, searchParams]);

  return null;
}

/**
 * PostHog (separate project from Murmur, EU host). Matches /privacy:
 * started only when analyticsAllowed() says so (src/lib/consent.ts): never with
 * Do-Not-Track or Global Privacy Control, only after "Allow" on a European time
 * zone, by default elsewhere. Withdrawing consent stops it and clears what it
 * stored. Profiles only for people who book; no autocapture, surveys or recordings.
 */
export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
    if (!key || !host) return;

    const start = () => {
      if (posthog.__loaded || !analyticsAllowed()) return;
      posthog.init(key, {
        api_host: host,
        respect_dnt: true,
        person_profiles: "identified_only",
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: true,
        capture_dead_clicks: false,
        capture_performance: false,
        disable_surveys: true,
        disable_session_recording: true,
        cross_subdomain_cookie: false,
        loaded: () => {
          registerFirstTouch();
          setReady(true);
        },
      });
    };

    const onConsent = () => {
      if (analyticsAllowed()) return start();
      if (!posthog.__loaded) return;
      // Withdrawn while running: stop, clear what was stored, and reload so nothing lingers.
      posthog.opt_out_capturing();
      clearAnalyticsStorage();
      window.location.reload();
    };

    start();
    window.addEventListener(CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, []);

  return (
    <>
      {ready ? (
        <Suspense fallback={null}>
          <PageViews />
        </Suspense>
      ) : null}
      {children}
    </>
  );
}
