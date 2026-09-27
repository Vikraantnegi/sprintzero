"use client";

import { useSyncExternalStore } from "react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

type Theme = "light" | "dark";
export const THEME_KEY = "sz-theme";

function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function applyTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // storage blocked: the choice lasts for this page only
  }
}

/** Day print (light, the default) or night print (dark). Remembered per browser. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);

  const set = (next: Theme) => {
    if (next === theme) return;
    applyTheme(next);
    track.themeChanged(next);
  };

  return (
    <div role="group" aria-label="Colour theme" className={cn("inline-flex overflow-hidden rounded-[var(--radius-print)] border-2 border-ink", className)}>
      {(["light", "dark"] as const).map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={theme === t}
          onClick={() => set(t)}
          className={cn(
            "t-stamp-s flex h-9 items-center gap-2 px-3 transition-colors duration-[var(--fast)]",
            theme === t ? "bg-ink text-bg" : "text-ink-2 hover:text-ink",
          )}
        >
          <span aria-hidden className={cn("size-2 rounded-full", theme === t ? "bg-pink" : "bg-rule-strong")} />
          {t === "light" ? "Day print" : "Night print"}
        </button>
      ))}
    </div>
  );
}
