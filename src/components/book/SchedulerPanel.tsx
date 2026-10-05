"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Outbound, underline } from "@/components/site/Links";
import { CAL_URL } from "@/lib/booking";
import { cn } from "@/lib/cn";
import { kindsLabel, quote } from "@/lib/scope";
import { useScopeParam } from "./useScopeParam";

const CalSchedulerEmbed = dynamic(() => import("./CalSchedulerEmbed").then((m) => m.CalSchedulerEmbed), { ssr: false });

/**
 * The Cal.com booker, framed as a tool inside the page. Cal's JS loads when
 * the panel nears the viewport (or on first pointer/focus), so the page's
 * text paints first. The reserved height matches the booker, so no shift.
 */
export function SchedulerPanel({ className }: { className?: string }) {
  const gateRef = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const scope = useScopeParam();
  const q = scope ? quote(scope) : null;
  const kind = scope ? kindsLabel(scope) : null;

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
    <div className={cn("flex min-w-0 flex-col overflow-hidden border-2 border-ink bg-surface", className)}>
      {/* The stamp header, like a map plate's title block. The fallback lives up here: nothing sits below the booker, so its growth can't push anything. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b-2 border-ink bg-bg-2 px-5 py-3">
        <p className="t-stamp-s flex items-center gap-2.5 text-ink">
          <span className="tri" aria-hidden />
          30 min · video call · Cal.com
        </p>
        <a href={CAL_URL} target="_blank" rel="noopener" className="t-small group inline-flex items-center gap-1 text-route-text">
          <span className={underline}>Not loading? Book on Cal.com</span>
          <Outbound />
        </a>
      </div>
      {/*
        Always the same height: with or without a scope, nothing below moves. The scope arrives
        after hydration (it's in the URL), so both lines use one fixed line box: the mixed-size
        "Your scope" label can't change the line's height and nudge it.
      */}
      <div className="flex h-12 items-center justify-between gap-4 border-b border-rule bg-surface px-5">
        {scope && q ? (
          <>
            <p className="t-small h-6 truncate leading-6 text-ink">
              <span className="t-stamp-s mr-2 text-route-text">Your scope</span>
              {kind}
              {scope.features.length ? ` + ${scope.features.length} feature${scope.features.length > 1 ? "s" : ""}` : ""} · {q.hours}h ·{" "}
              {q.price ? `$${q.price.toLocaleString("en-US")}` : `about $${q.estimate.toLocaleString("en-US")} (estimate)`}
            </p>
            <span className="w-[8.5rem] shrink-0">
              <Link href="/#pricing" className={`t-small text-ink-2 hover:text-ink ${underline}`}>
                Edit
              </Link>
            </span>
          </>
        ) : (
          <>
            <p className="t-small h-6 truncate leading-6 text-ink-2">Want a number first?</p>
            {/* Same fixed slot as "Edit", so swapping the text never moves it. */}
            <span className="w-[8.5rem] shrink-0">
              <Link href="/#pricing" className={`t-small text-route-text ${underline}`}>
                Price your build
              </Link>
            </span>
          </>
        )}
      </div>
      <div
        ref={gateRef}
        className="min-h-[640px] w-full min-w-0 py-3 sm:px-2 lg:min-h-[560px]"
        onPointerEnter={() => setLoad(true)}
        onFocusCapture={() => setLoad(true)}
      >
        {load ? (
          <CalSchedulerEmbed />
        ) : (
          <div className="flex min-h-[600px] items-center justify-center lg:min-h-[536px]" aria-busy="true">
            <p className="t-stamp-s text-ink-3">Loading the calendar</p>
          </div>
        )}
      </div>
    </div>
  );
}
