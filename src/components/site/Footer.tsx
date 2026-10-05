import Link from "next/link";
import { CHANNELS, CONTACT_EMAIL, OPERATOR_HANDLE, OPERATOR_LEGAL_NAME, OPERATOR_LOCATION } from "@/lib/site";
import { CookieSettingsButton } from "./ConsentBanner";
import { Cta } from "./Cta";
import { underline } from "@/lib/ui";
import { MurmurLink, Outbound } from "./Links";
import { ThemeToggle } from "./ThemeToggle";

const STUDIO = [
  { href: "/#sprint", label: "The route" },
  { href: "/#work", label: "Past ascents" },
  { href: "/#pricing", label: "Price" },
  { href: "/#faq", label: "Questions" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** The foot of the sheet: the name printed big on the grid, then a ruled title block. */
export function Footer() {
  return (
    <footer className="border-t-2 border-ink">
      <div className="survey-grid border-b-2 border-ink bg-bg-2">
        <div className="frame flex flex-col gap-4 py-10 md:flex-row md:items-end md:justify-between md:gap-8 md:py-14">
          {/* Sized to its column, so the word never runs off the sheet. */}
          <div className="@container min-w-0 flex-1">
            <p className="font-display text-[min(15rem,20.5cqw)] font-[800] uppercase leading-[0.8] tracking-[0.01em]">SprintZero</p>
          </div>
          <div className="flex shrink-0 flex-col md:items-end md:pb-2">
            <p className="font-display text-[clamp(2rem,4.2vw,4rem)] font-[800] uppercase leading-[0.85] tracking-[0.14em] text-route">Studios</p>
            <p className="t-stamp-s mt-2 text-ink-3">{OPERATOR_LOCATION}</p>
          </div>
        </div>
      </div>

      <div className="frame py-12 md:py-14">
        <div className="grid divide-y-2 divide-ink border-2 border-ink md:grid-cols-12 md:divide-x-2 md:divide-y-0">
          <div className="flex flex-col gap-6 p-6 md:col-span-4">
            <p className="t-body-l max-w-sm text-ink">
              A deployed MVP in one fixed 72-hour sprint. One operator, fixed scope, and you own the code.
            </p>
            <Cta location="footer" variant="line" className="self-start" />
          </div>

          <nav aria-label="Studio" className="flex flex-col gap-3 p-6 md:col-span-2">
            <p className="t-stamp-s mb-1 text-ink-3">Studio</p>
            {STUDIO.map((l) => (
              <Link key={l.href} href={l.href} className={`t-small self-start text-ink-2 hover:text-ink ${underline}`}>
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-3 p-6 md:col-span-2">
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

          <div className="flex flex-col gap-3 p-6 md:col-span-4">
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
