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

/**
 * PostHog (separate project from Murmur, EU host). Matches /privacy:
 * Do-Not-Track on means nothing loads; profiles only for people who book;
 * no autocapture, no surveys, no recordings, no consent banner (KAN-78).
 */
export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
    if (!key || !host) return;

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
