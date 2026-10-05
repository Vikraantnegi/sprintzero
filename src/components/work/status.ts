import type { Build } from "@/lib/work";

/** What a build's status reads as, on the home cards and the case pages. */
export const STATUS: Record<Build["status"], string> = {
  live: "Live",
  "not-public": "Not public yet",
  soon: "Link soon",
};
