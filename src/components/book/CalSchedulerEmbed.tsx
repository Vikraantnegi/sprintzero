"use client";

import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect, useState } from "react";
import tokens from "@brand/tokens.json";
import { identify, track } from "@/lib/analytics";
import { CAL_LINK } from "@/lib/booking";
import { describe, KINDS } from "@/lib/scope";
import { useScopeParam } from "./useScopeParam";

const NAMESPACE = "book";
type Theme = "light" | "dark";

/** Cal's CSS variables from our tokens, per edition. */
function calVars(edition: Theme) {
  const c = tokens.color[edition];
  return {
    "cal-brand": c.signal.$value,
    "cal-brand-emphasis": c.ink.$value,
    "cal-brand-text": c["signal-ink"].$value,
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
    "cal-radius-md": "2px",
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
 */
export function CalSchedulerEmbed() {
  const [theme, setTheme] = useState<Theme>(currentTheme);
  const scope = useScopeParam();
  // Prefill the booking form with the scope builder's result, if one came along.
  const prefill: Record<string, string> = scope
    ? {
        [FIELD_SHIPPED]: describe(scope),
        [FIELD_TITLE]: `72-hour sprint: ${KINDS.find((k) => k.id === scope.kind)?.label ?? "MVP"}`,
      }
    : {};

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
        styles: { branding: { brandColor: tokens.color[theme].signal.$value } },
        cssVarsPerTheme: { light: calVars("light"), dark: calVars("dark") },
      });

      const onReady = () => track.schedulerLoaded();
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
        });
      };

      cal("on", { action: "linkReady", callback: onReady });
      cal("on", { action: "bookingSuccessfulV2", callback: onBooked });
      off = () => {
        cal("off", { action: "linkReady", callback: onReady });
        cal("off", { action: "bookingSuccessfulV2", callback: onBooked });
      };
    })();

    return () => {
      cancelled = true;
      off?.();
    };
  }, [theme]);

  return (
    <Cal
      namespace={NAMESPACE}
      calLink={CAL_LINK}
      config={{ theme, layout: "month_view", ...prefill }}
      style={{ width: "100%", height: "100%", overflow: "auto" }}
    />
  );
}
