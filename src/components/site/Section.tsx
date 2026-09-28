import { cn } from "@/lib/cn";

/**
 * A page section: a strong rule on top, the stamp, then the content.
 * `data-section` feeds section_viewed analytics and the desktop rail.
 */
export function Section({
  id,
  stamp,
  children,
  className,
  inner,
  bare = false,
}: {
  id: string;
  stamp?: string;
  children: React.ReactNode;
  className?: string;
  inner?: string;
  bare?: boolean;
}) {
  return (
    <section id={id} data-section={id} data-label={stamp ?? id} className={cn("relative", className)}>
      <div className={cn("frame", !bare && "py-[clamp(72px,9vw,136px)]", inner)}>
        {stamp ? (
          <div className="mb-[clamp(28px,4vw,56px)] flex items-center gap-3 border-t-2 border-ink pt-4">
            <span className="size-2.5 shrink-0 rounded-full bg-pink" aria-hidden />
            <p className="t-stamp text-ink">{stamp}</p>
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}

/** A small ink dot used as a list bullet (a halftone dot, not a stock icon). */
export function TickBullet({ className }: { className?: string }) {
  return <span aria-hidden className={cn("mt-[0.5em] size-2 shrink-0 rounded-full bg-green", className)} />;
}
