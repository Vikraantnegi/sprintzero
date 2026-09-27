import Link from "next/link";
import { Mark } from "@/components/brand/Mark";
import { Cta } from "@/components/site/Cta";

export default function NotFound() {
  return (
    <section className="frame flex min-h-[70svh] flex-col justify-center gap-8 py-20">
      <Mark cut="ticks" className="h-28 w-auto self-start text-rule-strong" />
      <p className="t-stamp text-ink-3">404</p>
      <h1 className="t-display-l max-w-[18ch]">Nothing shipped at this address.</h1>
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
