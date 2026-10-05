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
    "The price, then fixed in writing",
    "The next open start slot",
  ],
  /** "What to bring": a bold lead, then the sentence, with one phrase set apart. */
  bring: {
    lead: "An idea is enough",
    before: ": within half an hour of the call, our ",
    emphasis: "agentic pipeline",
    after: " turns it into a plan you can judge. A PRD, designs or a Jira board help if you have them.",
  },
  after: [
    "Our agentic pipeline turns the idea into a plan",
    "Scope and price arrive in writing",
    "The start payment is invoiced",
    "The clock starts on the slot you pick",
  ],
} as const;
