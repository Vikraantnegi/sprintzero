"use client";

import Image from "next/image";
import { useState } from "react";
import { track } from "@/lib/analytics";
import type { WorkImage } from "@/lib/work";

/**
 * A YouTube trailer that costs nothing until it's played: our own poster on a
 * plate and a square play button; the privacy-enhanced embed loads on click,
 * into a box that already has its final size.
 */
export function Trailer({ build, id, poster, title }: { build: string; id: string; poster: WorkImage; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className="overflow-hidden border-2 border-ink bg-surface">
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
          <button type="button" onClick={() => {
              track.trailerPlayed(build);
              setPlaying(true);
            }} className="group absolute inset-0" aria-label={`Play: ${title}`}>
            <Image src={poster.src} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
            <span className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 border-ink bg-route text-on-route transition-colors duration-[var(--fast)] group-hover:bg-bg group-hover:text-route-text sm:size-20">
              <svg viewBox="0 0 16 16" className="ml-1 size-6 sm:size-7" aria-hidden>
                <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
              </svg>
            </span>
          </button>
        )}
      </div>
    </figure>
  );
}
