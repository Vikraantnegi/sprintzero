import { Mark } from "@/components/brand/Mark";
import { Cta } from "@/components/site/Cta";
import { closing } from "@/lib/content";

/** The one full signal band on the page. The mark sits large and quiet behind the copy. */
export function Closing() {
  return (
    <section id="closing" data-section="closing" data-label="Book" className="relative overflow-hidden bg-signal text-signal-ink">
      <Mark
        cut="ticks"
        className="pointer-events-none absolute -right-[6%] top-1/2 h-[150%] w-auto -translate-y-1/2 text-signal-ink opacity-[0.16] max-md:hidden"
      />
      <div className="frame relative py-[clamp(80px,10vw,152px)]">
        <h2 data-reveal className="t-display-xl max-w-[16ch]">
          {closing.title.map((l, i) => (
            <span key={l} className="block">
              {l}
              {i < closing.title.length - 1 ? " " : null}
            </span>
          ))}
        </h2>
        <p data-reveal className="t-body-l mt-8 max-w-lg opacity-90">
          {closing.body}
        </p>
        <div data-reveal className="mt-10">
          <Cta location="closing" variant="inverse" size="lg" full />
        </div>
      </div>
    </section>
  );
}
