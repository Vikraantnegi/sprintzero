import { Rich } from "./Rich";

/** Header block for inner pages: stamp, H1 in caps, intro. */
export function PageHead({ stamp, title, intro }: { stamp: string; title: string; intro?: string }) {
  return (
    <div className="max-w-3xl">
      <p className="t-stamp flex items-center gap-3 text-ink">
        <span className="tri" aria-hidden />
        {stamp}
      </p>
      <h1 className="t-display-l mt-6">{title}</h1>
      {intro ? (
        <p className="t-body-l mt-6 text-ink-2">
          <Rich text={intro} />
        </p>
      ) : null}
    </div>
  );
}

/** A ruled block with a stamp heading, used down inner pages. */
export function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t-2 border-ink pt-6 md:grid-cols-12 md:gap-8">
      <h2 className="t-h3 flex items-start gap-3 text-ink md:col-span-3">
        <span className="tri mt-[0.32em]" aria-hidden />
        {title}
      </h2>
      <div className="md:col-span-8">{children}</div>
    </section>
  );
}
