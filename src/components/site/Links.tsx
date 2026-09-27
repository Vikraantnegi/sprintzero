"use client";

import { track, type CtaLocation } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { murmurUrl } from "@/lib/site";

/** Arrow used for outbound links: a short stroke that nudges on hover. */
export function Outbound({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden
      className={cn(
        "inline-block size-[0.72em] shrink-0 transition-transform duration-[var(--fast)] ease-snap group-hover:translate-x-[2px] group-hover:-translate-y-[2px]",
        className,
      )}
    >
      <path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/** Underline that draws from the left on hover (transform only). */
export const underline =
  "relative after:absolute after:inset-x-0 after:-bottom-[2px] after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-[var(--base)] after:ease-snap hover:after:scale-x-100";

/** The way to get a foundation: Murmur, with UTMs naming the placement. */
export function MurmurLink({
  location,
  children,
  className,
  path = "/",
}: {
  location: CtaLocation;
  children: React.ReactNode;
  className?: string;
  path?: string;
}) {
  return (
    <a
      href={murmurUrl(location, path)}
      target="_blank"
      rel="noopener"
      onClick={() => track.murmurLinkClicked(location)}
      className={cn("group inline-flex items-baseline gap-1.5 text-signal-text", className)}
    >
      <span className={underline}>{children}</span>
      <Outbound />
    </a>
  );
}

/** An outbound link to a build, tracked by build id. */
export function WorkLink({ build, href, children }: { build: string; href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      onClick={() => track.workLinkClicked(build, href)}
      className="group inline-flex items-center gap-1.5 text-ink-2 hover:text-ink"
    >
      <span className={underline}>{children}</span>
      <Outbound />
    </a>
  );
}
