import { cn } from "@/lib/cn";
import { gap } from "@/lib/content";

/**
 * The agentic pipeline, said out loud: the centrepiece of the Gap section. A
 * route-ruled sheet with the pipeline as five stops (the idea in, four documents
 * out) inside a bracket labelled "within half an hour", then the same thing against
 * the usual way as two bars: a short red mark and a long grey one that runs off the
 * sheet. Decorative lines draw in with the section (the shared .draw class); the
 * copy is plain text in an ordered list.
 */
export function GapPipeline() {
  const p = gap.pipeline;
  const last = p.steps.length - 1;
  return (
    <div data-reveal className="survey-grid mt-[clamp(40px,5vw,72px)] border-[3px] border-route bg-surface">
      <div className="grid gap-10 p-6 sm:p-9 lg:grid-cols-12 lg:gap-12 lg:p-12">
        <div className="lg:col-span-4">
          <p className="t-stamp flex items-center gap-3 text-route-text">
            <span className="tri" aria-hidden />
            {p.stamp}
          </p>
          <h3 className="mt-5 font-display text-[clamp(2.5rem,1.4rem+3.4vw,4.25rem)] font-[800] uppercase leading-[0.92]">
            {p.title[0]}{" "}
            <span className="block text-route">{p.title[1]}</span>
          </h3>
          <p className="t-body mt-6 max-w-md text-ink-2">{p.lead}</p>
        </div>

        <div className="lg:col-span-8 lg:flex lg:flex-col lg:justify-between lg:gap-10">
          <div>
            {/* The bracket: all five stops happen inside it */}
            <div aria-hidden className="hidden lg:block">
              <p className="t-stamp-s text-center text-ink-3">{p.bracket}</p>
              <div className="mx-[10%] mt-1.5 h-2.5 border-x-2 border-t-2 border-ink" />
            </div>
            <p className="t-stamp-s text-ink-3 lg:hidden">{p.bracket}</p>

            <ol className="relative mt-4 grid gap-7 lg:mt-3 lg:grid-cols-5 lg:gap-3">
              {/* The route between the stops: horizontal on desktop, down the left on a phone */}
              <svg
                aria-hidden
                viewBox="0 0 100 4"
                preserveAspectRatio="none"
                fill="none"
                className="absolute left-[10%] top-[13px] hidden h-1 w-[80%] text-route lg:block"
              >
                <path className="draw" pathLength={1} d="M0 2H100" stroke="currentColor" strokeWidth="3" />
              </svg>
              <span aria-hidden className="absolute bottom-4 left-[13px] top-4 w-[3px] bg-route lg:hidden" />

              {p.steps.map((s, i) => (
                <li key={s.title} className="relative flex gap-4 lg:block lg:text-center">
                  <span
                    aria-hidden
                    className={cn(
                      "t-stamp-s relative z-10 grid size-[30px] shrink-0 place-items-center border-2 lg:mx-auto",
                      i === 0 && "border-ink bg-ink text-bg",
                      i > 0 && i < last && "border-route bg-surface text-route-text",
                      i === last && "border-route bg-route text-on-route",
                    )}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 lg:mt-4">
                    <p className="t-h3 text-ink">{s.title}</p>
                    <p className="t-small mt-1 text-ink-2 lg:mx-auto lg:max-w-[11rem]">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Against the usual way: a short red mark and a long grey bar that runs off the sheet */}
          <div className="mt-10 border-t-2 border-ink pt-5 lg:mt-0">
            <p className="t-stamp-s text-ink-3">{p.vs.stamp}</p>
            <div className="mt-4 grid gap-4">
              <div className="grid grid-cols-[7rem_1fr] items-center gap-4 sm:grid-cols-[10.5rem_1fr]">
                <p className="t-small font-medium text-ink">{p.vs.us.label}</p>
                <div className="relative flex h-8 items-center">
                  <svg aria-hidden viewBox="0 0 10 24" preserveAspectRatio="none" className="h-8 w-[9px] shrink-0 text-route">
                    <path className="draw" pathLength={1} d="M5 24V0" stroke="currentColor" strokeWidth="10" />
                  </svg>
                  <p className="ml-3 font-display text-[1.75rem] font-[800] uppercase leading-none text-route-text">
                    {p.vs.us.text}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-[7rem_1fr] items-center gap-4 sm:grid-cols-[10.5rem_1fr]">
                <p className="t-small font-medium text-ink-2">{p.vs.them.label}</p>
                <div className="relative h-8">
                  <svg
                    aria-hidden
                    viewBox="0 0 100 24"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-8 w-full text-ink-3 opacity-45"
                  >
                    <path className="draw" pathLength={1} d="M0 12H100" stroke="currentColor" strokeWidth="24" />
                  </svg>
                  {/* Two slanted cuts: the bar is broken, it keeps going */}
                  <span aria-hidden className="absolute -inset-y-1 left-[52%] w-2 -skew-x-[28deg] bg-surface" />
                  <span aria-hidden className="absolute -inset-y-1 left-[52%] ml-4 w-2 -skew-x-[28deg] bg-surface" />
                  <p className="absolute right-6 top-1/2 -translate-y-1/2 bg-surface px-2 font-display text-[1.75rem] font-[800] uppercase leading-none text-ink-2">
                    {p.vs.them.text}
                  </p>
                  <span aria-hidden className="tri absolute right-0 top-1/2 -translate-y-1/2 rotate-90 !bg-ink-3" />
                </div>
              </div>
            </div>
          </div>

          <p className="t-body-l mt-8 flex items-start gap-3 font-semibold text-ink lg:mt-0">
            <span className="tri mt-[0.55em]" aria-hidden />
            {p.closer}
          </p>
        </div>
      </div>
    </div>
  );
}
