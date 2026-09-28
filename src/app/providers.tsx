"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { registerFirstTouch, track } from "@/lib/analytics";

function PageViews() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!pathname || !posthog.__loaded) return;
    const search = searchParams?.toString();
    track.pageViewed(`${window.location.origin}${pathname}${search ? `?${search}` : ""}`);
    if (pathname === "/book") track.bookPageViewed({ has_scope: Boolean(searchParams?.get("scope")) });
  }, [pathname, searchParams]);

  return null;
}

/** Do-Not-Track or Global Privacy Control: either one means analytics never start. */
function optedOut(): boolean {
  const nav = navigator as Navigator & { msDoNotTrack?: string; globalPrivacyControl?: boolean };
  const win = window as Window & { doNotTrack?: string };
  const dnt = [nav.doNotTrack, win.doNotTrack, nav.msDoNotTrack].some((v) => v === "1" || v === "yes");
  return dnt || nav.globalPrivacyControl === true;
}

/**
 * PostHog (separate project from Murmur, EU host). Matches /privacy:
 * with Do-Not-Track or Global Privacy Control on, PostHog isn't started at
 * all (no cookie, no request); profiles only for people who book; no
 * autocapture, no surveys, no recordings.
 */
export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
    if (!key || !host || optedOut()) return;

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
