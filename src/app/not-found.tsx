import Link from "next/link";
import { Cta } from "@/components/site/Cta";

/** Off the edge of the sheet: three contours, a route that stops short, and a cross where it ends. Static, decorative. */
function LostSketch() {
  return (
    <svg viewBox="0 0 400 300" aria-hidden className="absolute inset-0 size-full" fill="none" preserveAspectRatio="xMidYMid slice">
      <path d="M150 232C118 206 132 156 172 128S256 62 306 96s46 82 8 124S182 258 150 232Z" className="stroke-cont" strokeWidth="1.25" />
      <path d="M186 214C166 194 178 160 204 142S256 106 284 126s24 56-2 80S206 232 186 214Z" className="stroke-idx" strokeWidth="2" />
      <path d="M226 190C216 174 224 156 240 148S272 148 276 168s-16 28-32 28S232 198 226 190Z" className="stroke-cont" strokeWidth="1.25" />
      <path d="M22 270C58 256 78 276 112 250S128 200 150 184" className="stroke-route" strokeWidth="2.5" strokeDasharray="7 6" />
      <path d="M142 176l16 16m0-16-16 16" className="stroke-route" strokeWidth="3" />
    </svg>
  );
}

export default function NotFound() {
  return (
    <section data-not-found className="frame grid min-h-[70svh] content-center gap-12 py-16 md:py-20 lg:grid-cols-12 lg:items-center lg:gap-10">
      <div className="flex flex-col gap-8 lg:col-span-7">
        <p className="t-stamp flex items-center gap-3 text-ink">
          <span className="tri" aria-hidden />
          Error 404
        </p>
        <p
          aria-hidden
          className="font-display text-[clamp(7rem,24vw,15rem)] font-[800] leading-[0.8] tracking-[-0.01em] text-route"
        >
          404
        </p>
        <h1 className="t-display-l max-w-[18ch]">Nothing shipped at this address.</h1>
        <p className="t-body-l max-w-xl text-ink-2">The page you&apos;re after doesn&apos;t exist, or hasn&apos;t been built yet.</p>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Cta location="not_found" size="lg" />
          <Link href="/" className="t-small inline-flex min-h-11 items-center text-ink-2 sm:px-2 hover:text-ink">
            Back to the studio
          </Link>
        </div>
      </div>

      <div className="plate aspect-[4/3] w-full max-w-lg lg:col-span-5 lg:max-w-none" aria-hidden>
        <div className="survey-grid absolute inset-0" />
        <LostSketch />
        <p className="t-stamp-s absolute left-4 top-4 flex items-center gap-2.5 bg-bg-2 pr-2 text-ink">
          <span className="tri" />
          Unsurveyed
        </p>
      </div>
    </section>
  );
}
