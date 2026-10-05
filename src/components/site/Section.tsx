import { cn } from "@/lib/cn";

/**
 * A page section, one sheet of the survey: a strong rule on top, the
 * triangle and the stamp (with an optional sheet number at the right), then
 * the content. `data-section` feeds section_viewed analytics and tells the
 * click tracking which section a link or button sits in.
 *
 * `tone="sunk"` sets the sheet on the darker paper; `grid` lays the survey
 * grid behind it.
 */
export function Section({
  id,
  stamp,
  sheet,
  children,
  className,
  inner,
  bare = false,
  tone = "paper",
  grid = false,
}: {
  id: string;
  stamp?: string;
  /** Right-hand label on the stamp row, e.g. "Sheet 02". */
  sheet?: string;
  children: React.ReactNode;
  className?: string;
  inner?: string;
  bare?: boolean;
  tone?: "paper" | "sunk";
  grid?: boolean;
}) {
  return (
    <section
      id={id}
      data-section={id}
      data-label={stamp ?? id}
      className={cn("relative", tone === "sunk" && "bg-bg-2", grid && "survey-grid", className)}
    >
      <div className={cn("frame", !bare && "py-[clamp(72px,9vw,136px)]", inner)}>
        {stamp ? (
          <div className="mb-[clamp(28px,4vw,56px)] flex items-center justify-between gap-4 border-t-2 border-ink pt-4">
            <p className="t-stamp flex items-center gap-3 text-ink">
              <span className="tri" aria-hidden />
              {stamp}
            </p>
            {sheet ? <p className="t-stamp-s text-ink-3">{sheet}</p> : null}
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}

/** A small route triangle used as a list bullet (a survey symbol, not a stock icon). */
export function TickBullet({ className }: { className?: string }) {
  return <span aria-hidden className={cn("tri mt-[0.45em] !h-2 !w-2.5", className)} />;
}
