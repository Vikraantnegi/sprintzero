"use client";

import Image from "next/image";
import { useState } from "react";
import type { WorkImage } from "@/lib/work";

/**
 * A YouTube trailer that costs nothing until it's played: our own poster and
 * a play button; the privacy-enhanced embed loads on click, into a box that
 * already has its final size.
 */
export function Trailer({ id, poster, title }: { id: string; poster: WorkImage; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className="overflow-hidden rounded-[var(--radius-print)] border-2 border-ink bg-bg">
      <figcaption className="flex items-center justify-between border-b-2 border-ink px-4 py-2.5">
        <span className="t-stamp-s text-ink-2">Trailer</span>
        <span className="t-stamp-s text-ink-3">YouTube</span>
      </figcaption>
      <div className="relative aspect-[16/9] overflow-hidden bg-ink">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label={`Play: ${title}`}>
            <Image src={poster.src} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover opacity-90" />
            <span className="absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[var(--radius-print)] bg-pink text-on-ink shadow-[4px_4px_0_0_var(--green)] transition-transform duration-[var(--base)] ease-snap group-hover:scale-105">
              <svg viewBox="0 0 16 16" className="ml-1 size-7" aria-hidden>
                <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
              </svg>
            </span>
          </button>
        )}
      </div>
    </figure>
  );
}
