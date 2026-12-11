"use client";

import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect, useRef, useState } from "react";
import tokens from "@brand/tokens.json";
import { identify, scopeProps, track } from "@/lib/analytics";
import { CAL_LINK } from "@/lib/booking";
import { cn } from "@/lib/cn";
import { describe, kindsLabel } from "@/lib/scope";
import { useScopeParam } from "./useScopeParam";

const NAMESPACE = "book";
type Theme = "light" | "dark";

/** Cal's CSS variables from our tokens, per edition. */
function calVars(edition: Theme) {
  const c = tokens.color[edition];
  return {
    "cal-brand": c.route.$value,
    "cal-brand-emphasis": c["route-text"].$value,
    "cal-brand-text": c["on-route"].$value,
    "cal-bg": c.surface.$value,
    "cal-bg-emphasis": c["bg-2"].$value,
    "cal-bg-subtle": c.bg.$value,
    "cal-bg-muted": c.bg.$value,
    "cal-text": c.ink.$value,
    "cal-text-emphasis": c.ink.$value,
    "cal-text-subtle": c["ink-2"].$value,
    "cal-text-muted": c["ink-3"].$value,
    "cal-border": c["rule-strong"].$value,
    "cal-border-subtle": c.rule.$value,
    "cal-border-booker": "transparent",
    "cal-border-booker-width": "0px",
    "cal-radius": "0px",
    "cal-radius-md": "0px",
  };
}

const currentTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** Cal booking-question identifiers (read from the live form). */
const FIELD_SHIPPED = "What-do-you-want-shipped";
const FIELD_TITLE = "title";

/**
 * The heavy part of /book, loaded only after SchedulerPanel's gate.
 * Follows the page's day/night theme, pre-fills the booking form from the
 * scope builder, and reports scheduler_loaded and discovery_call_booked.
 * Cal stays hidden until it says it's ready: its own spinner moves as the
 * iframe settles, so ours holds the place instead (same spot as the gate's).
 */
export function CalSchedulerEmbed() {
  const [theme, setTheme] = useState<Theme>(currentTheme);
  const [ready, setReady] = useState(false);
  // Cal can say "ready" more than once per visit; the funnel step counts once.
  const loadedTracked = useRef(false);
  const scope = useScopeParam();
  // Read by the booking callback, which is registered once per theme and must not hold a stale scope.
  const scopeRef = useRef(scopeProps(null));
  useEffect(() => {
    scopeRef.current = scopeProps(scope);
  }, [scope]);
  // Prefill the booking form with the scope builder's result, if one came along.
  const prefill: Record<string, string> = scope
    ? {
        [FIELD_SHIPPED]: describe(scope),
        [FIELD_TITLE]: `72-hour sprint: ${kindsLabel(scope)}`,
      }
    : {};

  // If Cal never says it's ready, show whatever it has after 20s (the Cal.com link is up top too).
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 20000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const mo = new MutationObserver(() => setTheme(currentTheme()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let off: (() => void) | undefined;

    (async () => {
      const cal = await getCalApi({ namespace: NAMESPACE });
      if (cancelled) return;

      cal("ui", {
        theme,
        hideEventTypeDetails: false,
        styles: { branding: { brandColor: tokens.color[theme].route.$value } },
        cssVarsPerTheme: { light: calVars("light"), dark: calVars("dark") },
      });

      const onReady = () => {
        setReady(true);
        if (loadedTracked.current) return;
        loadedTracked.current = true;
        track.schedulerLoaded();
      };
      const onBooked = (e: {
        detail: { data: { uid?: string; startTime?: string; endTime?: string; eventTypeId?: number | null; status?: string } };
      }) => {
        const d = e.detail.data;
        if (d.uid) identify(d.uid);
        track.callBooked({
          booking_uid: d.uid,
          start_time: d.startTime,
          end_time: d.endTime,
          event_type_id: d.eventTypeId ?? undefined,
          status: d.status,
          // Which scope (if any) this booking came with, so the funnel can split presets from custom scopes.
          ...scopeRef.current,
        });
      };

      const onFailed = () => track.schedulerFailed();

      cal("on", { action: "linkReady", callback: onReady });
      cal("on", { action: "linkFailed", callback: onFailed });
      cal("on", { action: "bookingSuccessfulV2", callback: onBooked });
      off = () => {
        cal("off", { action: "linkReady", callback: onReady });
        cal("off", { action: "linkFailed", callback: onFailed });
        cal("off", { action: "bookingSuccessfulV2", callback: onBooked });
      };
    })();

    return () => {
      cancelled = true;
      off?.();
    };
  }, [theme]);

  // Reserved height: Cal's month view is ~536px tall from lg up; its stacked phone layout is taller.
  return (
    <div className="relative min-h-[600px] lg:min-h-[536px]">
      {/* A fixed box at the top, like the gate's: Cal growing underneath can't move the label. */}
      {ready ? null : (
        <div className="absolute inset-x-0 top-0 flex h-[600px] items-center justify-center lg:h-[536px]" aria-busy="true">
          <p className="t-stamp-s text-ink-3">Loading the calendar</p>
        </div>
      )}
      <div className={cn("transition-opacity duration-[var(--base)]", ready ? "opacity-100" : "invisible opacity-0")}>
        <Cal
          namespace={NAMESPACE}
          calLink={CAL_LINK}
          config={{ theme, layout: "month_view", ...prefill }}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
}
