import { Cta } from "@/components/site/Cta";
import { closing } from "@/lib/content";

/**
 * The one full ink band on the page: fluorescent pink paper. Riso black type,
 * and a green halftone field fading across the corner.
 */
export function Closing() {
  return (
    <section id="closing" data-section="closing" data-label="Book" className="relative isolate overflow-hidden bg-pink text-[#19171A]">
      <div
        aria-hidden
        className="absolute -right-10 top-0 h-full w-[55%] [background-image:radial-gradient(#00A95C_34%,transparent_36%)] [background-size:14px_14px] [mask-image:linear-gradient(to_left,#000_20%,transparent)] mix-blend-multiply max-md:w-full max-md:opacity-50"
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
        <p data-reveal className="t-body-l mt-8 max-w-lg font-[500]">
          {closing.body}
        </p>
        <div data-reveal className="mt-10">
          <Cta location="closing" variant="inverse" size="lg" full />
        </div>
      </div>
    </section>
  );
}
