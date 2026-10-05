"use client";

import Link from "next/link";
import { track, type CtaLocation } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { BOOK_PATH, CTA_LABEL } from "@/lib/site";

type CtaProps = {
  location: CtaLocation;
  /** solid: route-red fill (the default). line: paper face, ink border. inverse: ink fill (on a route-red band). */
  variant?: "solid" | "line" | "inverse";
  size?: "md" | "lg" | "sm";
  className?: string;
  label?: string;
  /** Full width below 640px, fixed width above. */
  full?: boolean;
  /** Always fills its container (the sticky bar). */
  fluid?: boolean;
  /** Defaults to /book; the scope builder adds its scope as a query. */
  href?: string;
  /** Runs before navigation (e.g. the scope builder's completion event). */
  onBeforeNavigate?: () => void;
};

/**
 * The one CTA: a square, flat button in caps. Hover swaps the fill and the
 * ink (colour only). Fixed widths with the label anchored left, so a font
 * swap moves nothing.
 */
export function Cta({
  location,
  variant = "solid",
  size = "md",
  className,
  label = CTA_LABEL,
  full,
  fluid,
  href = BOOK_PATH,
  onBeforeNavigate,
}: CtaProps) {
  const width = { lg: "sm:w-[20rem]", md: "sm:w-[18.5rem]", sm: "sm:w-[16rem]" }[size];
  const fixed = { lg: "w-[20rem]", md: "w-[18.5rem]", sm: "w-[16rem]" }[size];
  return (
    <Link
      href={href}
      onClick={() => {
        onBeforeNavigate?.();
        track.bookCtaClicked(location);
      }}
      data-cta={location}
      className={cn(
        "group inline-block select-none font-display",
        fluid ? "w-full" : full ? `w-full ${width}` : `${fixed} max-w-full`,
        className,
      )}
    >
      <span
        className={cn(
          "flex items-center justify-between gap-3 whitespace-nowrap border-2 font-[700] uppercase tracking-[0.1em] transition-colors duration-[var(--fast)]",
          size === "lg" && "h-14 px-6 text-[1.125rem]",
          size === "md" && "h-12 px-5 text-[1.0625rem]",
          size === "sm" && "h-10 px-4 text-[1rem]",
          variant === "solid" && "border-route bg-route text-on-route group-hover:bg-bg group-hover:text-route-text",
          variant === "line" && "border-ink bg-bg text-ink group-hover:bg-ink group-hover:text-bg",
          variant === "inverse" && "border-ink bg-ink text-bg group-hover:bg-transparent group-hover:text-ink",
        )}
      >
        <span>{label}</span>
        <svg viewBox="0 0 16 12" aria-hidden className="h-3 w-4 shrink-0 transition-transform duration-[var(--fast)] ease-snap group-hover:translate-x-[3px]" fill="none">
          <path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </span>
    </Link>
  );
}
