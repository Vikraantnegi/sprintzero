import Link from "next/link";
import { Overprint } from "@/components/brand/Ink";
import { Cta } from "@/components/site/Cta";

export default function NotFound() {
  return (
    <section className="frame flex min-h-[70svh] flex-col justify-center gap-8 py-20">
      <p className="t-stamp flex items-center gap-3 text-ink">
        <span className="size-2.5 rounded-full bg-pink" aria-hidden />
        Error 404
      </p>
      {/* The number printed badly out of register: a misprint. */}
      <p aria-hidden className="font-display text-[clamp(7rem,24vw,15rem)] font-[900] leading-[0.8] tracking-[-0.02em] [font-stretch:62%]">
        <Overprint settle offset="0.07em 0.05em">
          404
        </Overprint>
      </p>
      <h1 className="t-display-l max-w-[18ch]">
        <Overprint>Nothing shipped at this address.</Overprint>
      </h1>
      <p className="t-body-l max-w-xl text-ink-2">The page you&apos;re after doesn&apos;t exist, or hasn&apos;t been built yet.</p>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Cta location="not_found" size="lg" />
        <Link href="/" className="t-small px-2 text-ink-2 hover:text-ink">
          Back to the studio
        </Link>
      </div>
    </section>
  );
}
