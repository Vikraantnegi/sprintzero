"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Mark";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { Cta } from "./Cta";
import { underline } from "./Links";
import { ThemeToggle } from "./ThemeToggle";

/** Each link sits in a box sized to its label in Barlow Condensed, so the font swapping in can't slide the row. */
const LINKS = [
  { id: "sprint", label: "The route", box: "w-[5.5rem]" },
  { id: "work", label: "Past ascents", box: "w-[7.25rem]" },
  { id: "pricing", label: "Price", box: "w-[3.25rem]" },
  { id: "faq", label: "Questions", box: "w-[5.5rem]" },
] as const;

/** The title strip of the sheet: always on, ruled in ink along the bottom. */
export function Header() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close the menu on route change.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);

  // The full nav, toggle and CTA need about 1180px; below that the menu button carries them.
  return (
    <>
      <a
        href="#main"
        className="t-stamp fixed left-3 top-3 z-[70] -translate-y-24 bg-ink px-3 py-2 text-bg focus:translate-y-0"
      >
        Skip to content
      </a>
      <header className="fixed inset-x-0 top-0 z-50 h-[var(--header)] border-b-2 border-ink bg-bg">
        <div className="frame grid h-full grid-cols-[1fr_auto] items-center gap-6 min-[1180px]:grid-cols-[1fr_auto_1fr]">
          <Link href="/" aria-label="SprintZero Studios, home" className="justify-self-start text-[1.125rem] text-ink md:text-[1.25rem]">
            <Wordmark />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-8 min-[1180px]:flex">
            {LINKS.map((l) => (
              <span key={l.id} className={l.box}>
                <a
                  href={href(l.id)}
                  className={cn("font-display text-base font-[600] uppercase tracking-[0.14em] text-ink hover:text-route-text", underline)}
                >
                  {l.label}
                </a>
              </span>
            ))}
          </nav>

          <div className="hidden items-center gap-3 justify-self-end min-[1180px]:flex">
            <ThemeToggle className="hidden xl:inline-flex" />
            <Cta location="header" size="sm" />
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="-mr-2 flex size-11 items-center justify-center justify-self-end min-[1180px]:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => {
              if (!open) track.navMenuOpened();
              setOpen((v) => !v);
            }}
          >
            {/* Three bars; open, the outer two cross into an X and the middle one fades. */}
            <span className="relative block h-[14px] w-6" aria-hidden>
              <span
                className={cn(
                  "absolute left-0 top-0 h-[2px] w-6 bg-ink transition-transform duration-[var(--base)] ease-snap",
                  open && "translate-y-[6px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 top-[6px] h-[2px] w-6 bg-ink transition-opacity duration-[var(--fast)]",
                  open && "opacity-0",
                )}
              />
              <span
                className={cn(
                  "absolute bottom-0 left-0 h-[2px] w-6 bg-ink transition-transform duration-[var(--base)] ease-snap",
                  open && "-translate-y-[6px] -rotate-45",
                )}
              />
            </span>
          </button>
        </div>
      </header>

      <div
        id={panelId}
        ref={panelRef}
        hidden={!open}
        className="survey-grid fixed inset-x-0 bottom-0 top-[var(--header)] z-40 overflow-y-auto bg-bg min-[1180px]:hidden"
      >
        <nav aria-label="Mobile" className="frame flex min-h-full flex-col pb-8 pt-4">
          {LINKS.map((l, i) => (
            <a
              key={l.id}
              href={href(l.id)}
              onClick={() => setOpen(false)}
              className="t-display-m flex items-baseline justify-between border-b-2 border-ink py-5 text-ink"
              style={{ animation: `rise var(--base) var(--ease-snap) ${i * 40}ms both` }}
            >
              {l.label}
              <span className="t-stamp-s text-ink-3">0{i + 1}</span>
            </a>
          ))}
          <div className="mt-auto flex flex-col gap-5 pt-10">
            <Cta location="header_mobile" size="lg" fluid />
            <ThemeToggle className="self-start" />
          </div>
        </nav>
      </div>
    </>
  );
}
