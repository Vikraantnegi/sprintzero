import { Overprint } from "@/components/brand/Ink";

/** Header block for inner pages: stamp, H1 (printed in two plates), intro. */
export function PageHead({ stamp, title, intro }: { stamp: string; title: string; intro?: string }) {
  return (
    <div className="max-w-3xl">
      <p className="t-stamp flex items-center gap-3 text-ink">
        <span className="size-2.5 rounded-full bg-pink" aria-hidden />
        {stamp}
      </p>
      <h1 className="t-display-l mt-6">
        <Overprint>{title}</Overprint>
      </h1>
      {intro ? <p className="t-body-l mt-6 text-ink-2">{intro}</p> : null}
    </div>
  );
}

/** A ruled block with a stamp heading, used down inner pages. */
export function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t-2 border-ink pt-6 md:grid-cols-12 md:gap-8">
      <h2 className="t-stamp text-ink-3 md:col-span-3">{title}</h2>
      <div className="md:col-span-8">{children}</div>
    </section>
  );
}
