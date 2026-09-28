import Link from "next/link";
import { Mark } from "@/components/brand/Mark";
import { CHANNELS, CONTACT_EMAIL, OPERATOR_HANDLE, OPERATOR_LEGAL_NAME, OPERATOR_LOCATION } from "@/lib/site";
import { CookieSettingsButton } from "./ConsentBanner";
import { Cta } from "./Cta";
import { MurmurLink, Outbound, underline } from "./Links";
import { ThemeToggle } from "./ThemeToggle";

const STUDIO = [
  { href: "/#sprint", label: "How it works" },
  { href: "/#work", label: "Work" },
  { href: "/#pricing", label: "Price" },
  { href: "/#faq", label: "Questions" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="border-t-2 border-ink">
      {/* The colophon: the wordmark printed big, on a halftone strip. */}
      <div className="relative overflow-hidden border-b-2 border-ink">
        <div aria-hidden className="halftone-green absolute inset-y-0 right-0 w-1/2 opacity-60 [mask-image:linear-gradient(to_left,#000,transparent)]" />
        <div className="frame relative flex items-end justify-between gap-6 py-10 md:py-14">
          {/* Sized to its column (the word is ~8.45em wide), so it never runs off the sheet. */}
          <div className="@container min-w-0 flex-1">
            <p className="font-display text-[min(10rem,11.6cqw)] font-[900] uppercase leading-[0.82] tracking-[-0.05em] [font-stretch:132%]">
              SprintZero
            </p>
          </div>
          <Mark className="hidden h-36 w-auto shrink-0 md:block" />
        </div>
      </div>

      <div className="frame grid gap-12 py-14 md:grid-cols-12 md:gap-8">
        <div className="flex flex-col gap-6 md:col-span-5">
          <p className="t-body-l max-w-sm text-ink">
            A deployed MVP in one fixed 72-hour sprint. One operator, fixed scope, and you own the code.
          </p>
          <Cta location="footer" variant="line" className="self-start" />
        </div>

        <nav aria-label="Studio" className="flex flex-col gap-3 md:col-span-2">
          <p className="t-stamp-s mb-1 text-ink-3">Studio</p>
          {STUDIO.map((l) => (
            <Link key={l.href} href={l.href} className={`t-small self-start text-ink-2 hover:text-ink ${underline}`}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-3 md:col-span-2">
          <p className="t-stamp-s mb-1 text-ink-3">{OPERATOR_HANDLE}</p>
          {CHANNELS.map((c) => (
            <a
              key={c.href}
              href={c.href}
              target="_blank"
              rel="noopener"
              className="t-small group inline-flex items-center gap-1.5 self-start text-ink-2 hover:text-ink"
            >
              <span className={underline}>{c.label}</span>
              <Outbound />
            </a>
          ))}
        </div>

        <div className="flex flex-col gap-3 md:col-span-3">
          <p className="t-stamp-s mb-1 text-ink-3">Need a plan first?</p>
          <p className="t-small text-ink-2">Murmur turns a voice memo into a PRD, a brand kit and a Jira board.</p>
          <MurmurLink location="footer" className="t-small self-start">
            Try Murmur
          </MurmurLink>
          <a href={`mailto:${CONTACT_EMAIL}`} className={`t-small mt-4 self-start text-ink-2 hover:text-ink ${underline}`}>
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>

      <div className="frame flex flex-col gap-4 border-t border-rule py-6 md:flex-row md:items-center md:justify-between">
        <p className="t-stamp-s text-ink-3">
          {OPERATOR_LEGAL_NAME} · {OPERATOR_LOCATION}
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/privacy" className={`t-stamp-s text-ink-3 hover:text-ink ${underline}`}>
            Privacy
          </Link>
          <CookieSettingsButton className={`t-stamp-s text-ink-3 hover:text-ink ${underline}`} />
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
