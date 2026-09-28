"use client";

import Link from "next/link";
import { track, type CtaLocation } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { BOOK_PATH, CTA_LABEL } from "@/lib/site";

type CtaProps = {
  location: CtaLocation;
  /** solid: pink face (the default). line: paper face, ink border. inverse: ink face (on the pink band). */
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
 * The one CTA, printed: a face on a green plate, out of register. Hover
 * nudges the face toward register, press lands it (transform only). Fixed
 * widths with the label anchored left, so a font swap moves nothing.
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
  const width = { lg: "sm:w-[19.5rem]", md: "sm:w-[17.5rem]", sm: "sm:w-[15.25rem]" }[size];
  const fixed = { lg: "w-[19.5rem]", md: "w-[17.5rem]", sm: "w-[15.25rem]" }[size];
  return (
    <Link
      href={href}
      onClick={() => {
        onBeforeNavigate?.();
        track.bookCtaClicked(location);
      }}
      data-cta={location}
      className={cn(
        "printed group inline-block select-none rounded-[var(--radius-print)] font-display",
        fluid ? "w-full" : full ? `w-full ${width}` : `${fixed} max-w-full`,
        className,
      )}
    >
      <span
        className={cn(
          "face flex items-center justify-between gap-3 whitespace-nowrap font-[800] tracking-[-0.01em] [font-stretch:108%]",
          size === "lg" && "h-14 px-6 text-[1.0625rem]",
          size === "md" && "h-12 px-5 text-[0.9375rem]",
          size === "sm" && "h-10 px-4 text-[0.875rem]",
          variant === "solid" && "bg-pink text-on-ink",
          variant === "line" && "border-2 border-ink bg-bg text-ink",
          variant === "inverse" && "bg-ink text-bg",
        )}
      >
        <span>{label}</span>
        <svg viewBox="0 0 16 16" aria-hidden className="size-[1.05em] shrink-0 transition-transform duration-[var(--fast)] ease-snap group-hover:translate-x-[3px]">
          <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      </span>
    </Link>
  );
}
