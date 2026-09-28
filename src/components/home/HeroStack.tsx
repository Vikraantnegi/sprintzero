"use client";

import Link from "next/link";
import { RisoImage } from "@/components/brand/RisoImage";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { buildHref, builds, workImage } from "@/lib/work";

/** The three issues on the pile, back to front. */
const PILE = ["murmur", "creature-clash", "sukhna-lake-3d"];

/** Where each issue rests on the pile, and where it goes when the pile fans out (transform only). */
const REST = [
  "[transform:translate(calc(-50%_-_18%),calc(-50%_-_7%))_rotate(-7deg)] group-hover/pile:[transform:translate(calc(-50%_-_30%),calc(-50%_-_10%))_rotate(-10deg)]",
  "[transform:translate(calc(-50%_+_17%),calc(-50%_-_2%))_rotate(5deg)] group-hover/pile:[transform:translate(calc(-50%_+_29%),calc(-50%_-_4%))_rotate(8deg)]",
  "[transform:translate(-50%,calc(-50%_+_6%))_rotate(-1.5deg)] group-hover/pile:[transform:translate(-50%,calc(-50%_+_9%))_rotate(0deg)]",
];

/**
 * The hero's right side: the last three builds as a pile of zine issues,
 * real captures printed as riso duotones. Pointing at the pile fans it out;
 * each issue opens its case page. Fixed box, so nothing shifts.
 */
export function HeroStack() {
  const pile = PILE.map((id) => builds.find((b) => b.id === id)).filter((b) => b !== undefined);
  return (
    <div className="group/pile relative mx-auto h-[360px] w-full max-w-[480px] sm:h-[420px] lg:h-[540px]">
      {pile.map((b, i) => {
        const n = builds.indexOf(b);
        const href = buildHref(b) ?? "#";
        const ink = n % 2 === 0 ? "pink" : "green";
        return (
          <Link
            key={b.id}
            href={href}
            onClick={() => track.workLinkClicked(b.id, href)}
            className={cn(
              "group absolute left-1/2 top-1/2 block w-[236px] border-2 border-ink transition-transform duration-[var(--slow)] ease-settle sm:w-[280px] lg:w-[330px]",
              ink === "pink" ? "bg-tint-pink" : "bg-tint-green",
              REST[i],
            )}
          >
            <div className="flex items-baseline justify-between gap-3 px-4 pt-3">
              <p className="t-stamp-s text-ink">No. {String(n + 1).padStart(2, "0")}</p>
              <p className="t-stamp-s text-ink-2">{b.kind}</p>
            </div>
            <div className="relative mx-4 mt-2.5 border-2 border-ink">
              <RisoImage
                image={workImage(b.id, b.cover)}
                alt={`${b.name}, a recent build`}
                sizes="300px"
                ink={ink}
                eager={i === pile.length - 1}
                className="aspect-[4/3]"
              />
              {/* The time, stamped over the photo's corner. */}
              <span className="t-stamp-s absolute -bottom-3 right-2 -rotate-3 rounded-[4px] border-2 border-pink-text bg-bg px-1.5 py-0.5 text-pink-text">
                MVP in {b.time}
              </span>
            </div>
            {/* One line, sized so the longest name fits the narrowest card: the centred card never changes height. */}
            <p className="whitespace-nowrap px-4 pb-4 pt-4 font-display text-[1.15rem] font-[860] leading-none tracking-[-0.03em] [font-stretch:112%] sm:text-[1.35rem]">
              {b.name}
            </p>
          </Link>
        );
      })}
    </div>
  );
}
