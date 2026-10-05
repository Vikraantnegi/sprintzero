"use client";

import Link from "next/link";
import { track } from "@/lib/analytics";

/**
 * A build's primary link, tracked by build id: its case page (client-side
 * navigation) or, for a build without one, the live product in a new tab.
 */
export function BuildLink({
  build,
  href,
  external,
  className,
  children,
}: {
  build: string;
  href: string;
  external: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const onClick = () => track.workLinkClicked(build, href);
  return external ? (
    <a href={href} target="_blank" rel="noopener" className={className} onClick={onClick}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
