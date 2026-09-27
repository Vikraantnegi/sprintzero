"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Outbound, underline } from "@/components/site/Links";
import { CAL_URL } from "@/lib/booking";
import { cn } from "@/lib/cn";

const CalSchedulerEmbed = dynamic(() => import("./CalSchedulerEmbed").then((m) => m.CalSchedulerEmbed), { ssr: false });

/**
 * The Cal.com booker, framed as a tool inside the page. Cal's JS loads when
 * the panel nears the viewport (or on first pointer/focus), so the page's
 * text paints first. The reserved height matches the booker, so no shift.
 */
export function SchedulerPanel({ className }: { className?: string }) {
  const gateRef = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (load) return;
    const el = gateRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [load]);

  return (
    <div className={cn("flex min-w-0 flex-col border border-rule-strong bg-surface", className)}>
      {/* The fallback lives up here: nothing sits below the booker, so its growth can't push anything. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-rule-strong px-5 py-3">
        <p className="t-stamp-s text-ink-3">30 min · video call · Cal.com</p>
        <a href={CAL_URL} target="_blank" rel="noopener" className="t-small group inline-flex items-center gap-1 text-signal-text">
          <span className={underline}>Not loading? Book on Cal.com</span>
          <Outbound />
        </a>
      </div>
      <div
        ref={gateRef}
        className="min-h-[640px] w-full min-w-0 px-2 py-3 md:min-h-[600px]"
        onPointerEnter={() => setLoad(true)}
        onFocusCapture={() => setLoad(true)}
      >
        {load ? (
          <CalSchedulerEmbed />
        ) : (
          <div className="flex min-h-[600px] items-center justify-center" aria-busy="true">
            <p className="t-stamp-s text-ink-3">Loading the calendar</p>
          </div>
        )}
      </div>
    </div>
  );
}
