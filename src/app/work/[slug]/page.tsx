import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Closing } from "@/components/home/Closing";
import { MurmurLink, WorkLink } from "@/components/site/Links";
import { TickBullet } from "@/components/site/Section";
import { STATUS } from "@/components/work/status";
import { TimeSlider } from "@/components/work/TimeSlider";
import { Trailer } from "@/components/work/Trailer";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { underline } from "@/lib/ui";
import { builds, caseBuilds, getBuild, MURMUR_EXAMPLES_LIVE, workImage } from "@/lib/work";

export function generateStaticParams() {
  return caseBuilds.map((b) => ({ slug: b.id }));
}
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = getBuild(slug);
  if (!b?.case) return {};
  const title = `${b.name}: MVP in ${b.time}`;
  const description = `${b.what} Built by ${SITE_NAME}; the first working version took ${b.time}.`;
  const og = `/og/work-${b.id}.png`;
  return {
    title,
    description,
    alternates: { canonical: `/work/${b.id}` },
    openGraph: { type: "article", siteName: SITE_NAME, url: `/work/${b.id}`, title: `${title} · ${SITE_NAME}`, description, images: [{ url: og, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: `${title} · ${SITE_NAME}`, description, images: [og] },
  };
}

function Figure({
  build,
  image,
  caption,
  priority,
  crop,
  sizes = "(min-width: 1280px) 1240px, 100vw",
}: {
  build: string;
  image: string;
  caption: string;
  priority?: boolean;
  /** Crop to this aspect from the top (tall captures); omit to show the whole image. */
  crop?: string;
  sizes?: string;
}) {
  const img = workImage(build, image);
  return (
    <figure className="overflow-hidden border-2 border-ink bg-surface">
      <figcaption className="flex items-center justify-between gap-4 border-b-2 border-ink px-4 py-2.5">
        <span className="t-stamp-s text-ink-2">{caption}</span>
        <span className="t-stamp-s shrink-0 text-ink-3">{img.source.startsWith("http") ? "Live capture" : "Real capture"}</span>
      </figcaption>
      {crop ? (
        <div className="relative overflow-hidden bg-bg-2" style={{ aspectRatio: crop }}>
          <Image src={img.src} alt={caption} fill priority={priority} sizes={sizes} className="object-cover object-top" />
        </div>
      ) : (
        <Image
          src={img.src}
          alt={caption}
          width={img.width}
          height={img.height}
          priority={priority}
          sizes={sizes}
          className="block h-auto w-full"
        />
      )}
    </figure>
  );
}

/** Wide captures show whole; tall ones (app screens, boards) crop to 16:10 from the top. */
const heroCrop = (build: string, image: string) => {
  const img = workImage(build, image);
  return img.height / img.width > 0.75 ? "16 / 10" : undefined;
};

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const b = getBuild(slug);
  if (!b?.case) notFound();
  const c = b.case;
  const index = builds.findIndex((x) => x.id === b.id);
  const next = caseBuilds[(caseBuilds.findIndex((x) => x.id === b.id) + 1) % caseBuilds.length];
  const hero = workImage(b.id, c.hero);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: b.name,
    description: c.summary,
    url: `${SITE_URL}/work/${b.id}`,
    image: `${SITE_URL}${hero.src}`,
    creator: { "@id": `${SITE_URL}/#organization` },
    ...(b.links[0] ? { sameAs: b.links.map((l) => l.href) } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article data-section={`work-${b.id}`} data-label={b.name} className="frame pb-24 pt-10 md:pt-14">
        <nav aria-label="Breadcrumb" className="t-stamp flex items-center gap-3 text-ink">
          <span className="tri" aria-hidden />
          <Link href="/#work" className={`hover:text-route-text ${underline}`}>
            Recent builds
          </Link>
          <span className="text-ink-3">/ Nº {String(index + 1).padStart(2, "0")}</span>
        </nav>

        <header className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <h1 className="t-display-xl">
              {b.name}
            </h1>
            <p className="t-body-l mt-6 max-w-2xl text-ink-2">{c.summary}</p>
          </div>
          <dl className="cartouche grid gap-5 self-end p-7 lg:col-span-4 lg:col-start-9">
            <div>
              <dt className="t-stamp-s text-ink-3">MVP in</dt>
              <dd className="t-numeral mt-1 text-ink">{b.time}</dd>
            </div>
            <div className="grid grid-cols-2 gap-x-6 border-t border-rule pt-4">
              <div>
                <dt className="t-stamp-s text-ink-3">Kind</dt>
                <dd className="t-body mt-1 text-ink">{b.kind}</dd>
              </div>
              <div>
                <dt className="t-stamp-s text-ink-3">Status</dt>
                <dd className="t-body mt-1 flex items-center gap-2 text-ink">
                  <span aria-hidden className={b.status === "live" ? "size-2.5 shrink-0 bg-route" : "size-2.5 shrink-0 border-2 border-ink-3"} />
                  {STATUS[b.status]}
                </dd>
              </div>
            </div>
            {b.links.length ? (
              <div className="border-t border-rule pt-4">
                <dt className="t-stamp-s text-ink-3">Open it</dt>
                <dd className="t-small mt-1 flex flex-col gap-1">
                  {b.links.map((l) => (
                    <WorkLink key={l.href} build={b.id} href={l.href}>
                      {l.label}
                    </WorkLink>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </header>

        <div className="mt-12">
          <Figure
            build={b.id}
            image={c.hero}
            caption={c.hero.startsWith("foundation") ? "From the Murmur run" : b.name}
            crop={heroCrop(b.id, c.hero)}
            priority
          />
        </div>

        <section className="mt-16 grid gap-8 md:grid-cols-12">
          <div className="cartouche p-6 sm:p-8 md:col-span-7">
            <h2 className="t-h3 border-b border-rule pb-3">{c.doesTitle}</h2>
            <ul className="mt-5 flex flex-col gap-3">
              {c.does.map((d) => (
                <li key={d} className="t-body-l flex gap-3 text-ink">
                  <TickBullet />
                  {d}
                </li>
              ))}
            </ul>
            {c.note ? <p className="t-small mt-6 border-t border-rule pt-4 text-ink-3">{c.note}</p> : null}
          </div>
          {c.stack.length ? (
            <div className="cartouche self-start p-6 sm:p-8 md:col-span-4 md:col-start-9">
              <h2 className="t-h3 border-b border-rule pb-3">Stack</h2>
              <ul className="mt-2">
                {c.stack.map((s) => (
                  <li key={s} className="t-body flex items-center gap-3 border-b border-rule py-2.5 text-ink last:border-b-0">
                    <span aria-hidden className="size-2 shrink-0 bg-cont" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        {c.timeSlider ? (
          <section className="mt-16">
            <TimeSlider
              caption={c.timeSlider.caption}
              stops={c.timeSlider.stops.map((s) => ({ image: workImage(b.id, s.image), label: s.label }))}
            />
          </section>
        ) : null}

        {c.foundation ? (
          <section className="mt-20 border-t-2 border-ink pt-8">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="t-display-m">
                  The foundation
                </h2>
                <p className="t-body mt-4 text-ink-2">
                  A Murmur run of the idea: a voice memo in, and back out a PRD, a competitor map, a brand kit, an engineering brief,
                  and a Jira board and Confluence space. These numbers come from the run itself.
                </p>
                {MURMUR_EXAMPLES_LIVE ? (
                  <MurmurLink location="case_study" path={`/examples/${c.foundation.murmurExample}`} className="t-small mt-4">
                    See the full run on Murmur
                  </MurmurLink>
                ) : null}
              </div>
              <dl className="grid grid-cols-2 gap-[2px] self-start overflow-hidden border-2 border-ink bg-ink sm:grid-cols-4 lg:col-span-7">
                {[
                  { k: "Voice memo", v: c.foundation.memo },
                  { k: "Murmur run", v: c.foundation.run },
                  { k: "Epics", v: String(c.foundation.epics) },
                  { k: "Stories", v: String(c.foundation.stories) },
                ].map((f) => (
                  <div key={f.k} className="flex flex-col-reverse gap-1 bg-surface p-4">
                    <dt className="t-stamp-s text-ink-2">{f.k}</dt>
                    <dd className="t-display-m text-ink">{f.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {c.foundation.images
                .filter((g) => g.image !== c.hero)
                .map((g) => (
                  <Figure key={g.image} build={b.id} image={g.image} caption={g.caption} crop="4 / 5" sizes="(min-width: 768px) 40vw, 100vw" />
                ))}
            </div>
            {!MURMUR_EXAMPLES_LIVE ? (
              <p className="t-small mt-6 text-ink-3">
                Murmur makes these from a voice memo.{" "}
                <MurmurLink location="case_study">See what Murmur makes</MurmurLink>
              </p>
            ) : null}
          </section>
        ) : null}

        {c.trailer ? (
          <section className="mt-16">
            <Trailer id={c.trailer.youtube} poster={workImage(b.id, c.trailer.poster)} title={`${b.name} trailer`} />
          </section>
        ) : null}

        {c.gallery?.length ? (
          <section className={`mt-16 grid gap-6 ${c.gallery.length > 1 ? "md:grid-cols-2" : ""}`}>
            {c.gallery.map((g) => (
              <Figure key={g.image} build={b.id} image={g.image} caption={g.caption} crop={heroCrop(b.id, g.image) ? "4 / 5" : undefined} />
            ))}
          </section>
        ) : null}

        <nav aria-label="Next build" className="mt-20 border-t-2 border-ink pt-6">
          <Link href={`/work/${next.id}`} className="group flex items-end justify-between gap-6">
            <span>
              <span className="t-stamp-s flex items-center gap-3 text-ink-3">
                <span className="tri" aria-hidden />
                Next build
              </span>
              <span className="t-display-l mt-3 block transition-colors duration-[var(--fast)] group-hover:text-route-text">{next.name}</span>
            </span>
            <span className="t-stamp-s flex shrink-0 items-center gap-3 pb-2 text-ink-2">
              MVP in {next.time}
              <svg viewBox="0 0 16 12" aria-hidden className="h-3 w-4 shrink-0 transition-transform duration-[var(--fast)] ease-snap group-hover:translate-x-[3px]" fill="none">
                <path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </span>
          </Link>
        </nav>
      </article>
      <Closing />
    </>
  );
}
