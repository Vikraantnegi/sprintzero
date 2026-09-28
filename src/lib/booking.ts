import { PRICE } from "@/lib/site";

/** Cal.com event (30 minutes). The event itself is configured in Cal. */
export const CAL_LINK = "sprintzero/discovery";
export const CAL_URL = `https://cal.com/${CAL_LINK}`;

export const booking = {
  stamp: "Book",
  title: "Book a 30-minute call.",
  body: "Pick a time. You'll talk to the person who would build it, and leave knowing whether your idea fits 72 hours and what it would cost.",
  covers: [
    "What you want shipped, and whether it fits 72 hours",
    "What's in scope and what isn't",
    `The price, somewhere in the ${PRICE.label} range`,
    "The next open start slot",
  ],
  bring:
    "An idea is enough. A PRD, designs or a Jira board help if you have them. Nothing to prepare beyond that.",
  after: [
    "Scope and price arrive in writing",
    "You pay 50% against an invoice",
    "The clock starts on the slot you pick",
  ],
} as const;
