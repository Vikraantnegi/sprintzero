"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Mark";
import { cn } from "@/lib/cn";
import { Cta } from "./Cta";
import { underline } from "./Links";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { id: "sprint", label: "How it works" },
  { id: "work", label: "Work" },
  { id: "pricing", label: "Price" },
  { id: "faq", label: "Questions" },
] as const;

export function Header() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  return (
    <>
      <a
        href="#main"
        className="t-stamp fixed left-3 top-3 z-[70] -translate-y-24 bg-ink px-3 py-2 text-bg focus:translate-y-0"
      >
        Skip to content
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 h-[var(--header)] border-b bg-bg transition-colors duration-[var(--base)]",
          scrolled || open ? "border-rule-strong" : "border-transparent",
        )}
      >
        <div className="frame grid h-full grid-cols-[1fr_auto] items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
          <Link href="/" aria-label="SprintZero Studios, home" className="text-[1.125rem] text-ink md:text-[1.25rem]">
            <Wordmark />
          </Link>

          {/* Fixed boxes, text anchored left: a font swap can't slide the links. */}
          <nav aria-label="Primary" className="hidden items-center md:flex">
            {LINKS.map((l) => (
              <span key={l.id} className={l.id === "sprint" ? "w-[7.25rem]" : l.id === "faq" ? "w-[5.75rem]" : "w-[3.75rem]"}>
                <a href={href(l.id)} className={cn("t-small text-ink-2 hover:text-ink", underline)}>
                  {l.label}
                </a>
              </span>
            ))}
          </nav>

          <div className="hidden justify-self-end md:block">
            <Cta location="header" size="sm" />
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="-mr-2 flex size-11 items-center justify-center justify-self-end md:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-6" aria-hidden>
              <span
                className={cn(
                  "absolute left-0 top-0 h-[1.5px] w-6 bg-ink transition-transform duration-[var(--base)] ease-snap",
                  open && "translate-y-[5.25px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute bottom-0 left-0 h-[1.5px] w-6 bg-ink transition-transform duration-[var(--base)] ease-snap",
                  open && "-translate-y-[5.25px] -rotate-45",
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
        className="fixed inset-x-0 bottom-0 top-[var(--header)] z-40 overflow-y-auto bg-bg md:hidden"
      >
        <nav aria-label="Mobile" className="frame flex min-h-full flex-col pb-8 pt-4">
          {LINKS.map((l, i) => (
            <a
              key={l.id}
              href={href(l.id)}
              onClick={() => setOpen(false)}
              className="t-display-m flex items-baseline justify-between border-b border-rule py-5 text-ink"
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
