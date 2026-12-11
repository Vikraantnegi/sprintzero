/**
 * All page copy in one place. Every claim here is one the operator has
 * confirmed: build times, capacity, terms, what is handed over.
 * No em dashes, no invented numbers, no testimonials until there are real ones.
 */
import { CAPACITY, INR_PER_USD, PRICE_INR, inr } from "@/lib/site";
import { builds } from "@/lib/work";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/** How many builds are on the site, in words ("five"). Every one took a week or less: keep that true if a build is added. */
const BUILT = WORDS[builds.length] ?? String(builds.length);

export const hero = {
  stamp: "72-hour MVP studio",
  // Explicit lines: the break points are fixed so a font swap can't reflow the hero.
  lines: ["Base camp Friday.", "Summit Monday."],
  body: "SprintZero builds your MVP in **one fixed 72-hour sprint**. Bring a bare idea or a finished plan. The person you talk to builds it, deploys it and hands you the code, the infrastructure and the keys.",
} as const;

export const gap = {
  stamp: "The gap",
  title: "The plan is the easy part.",
  body: "Our __agentic pipeline__ makes the plan easy. Share your idea and, **within half an hour**, it turns it into a product foundation, ==enough to judge the plan before you book==. What stalls ideas is getting from that plan to a product people can log into: weeks of paid discovery, freelancers to manage, or a no-code build that hits a wall the first time you need something custom.",
  /** A handwritten margin note under the title. */
  note: "just for us",
  /** The centrepiece under the header: the agentic pipeline, said out loud. No product names. */
  pipeline: {
    stamp: "The agentic pipeline",
    title: ["A week of planning.", "Done in half an hour."],
    lead: "The first week of most projects goes on discovery: calls, a scoping document, someone writing the plan. We kick yours off with an agentic pipeline instead. You share the idea, and within half an hour it has produced the product foundation your build starts from.",
    bracket: "Within half an hour",
    steps: [
      { title: "Your idea", text: "Shared in your own words. No brief needed." },
      { title: "PRD", text: "What it is, who it is for and what ships first." },
      { title: "Brand kit", text: "Colours, type and a look to build against." },
      { title: "Tech design", text: "Architecture, data model and how it deploys." },
      { title: "Roadmap", text: "The build, broken into epics and stories." },
    ],
    vs: {
      stamp: "Time to a plan you can judge",
      us: { label: "Agentic pipeline", text: "30 min" },
      them: { label: "The usual way", text: "A week or more" },
    },
    closer: "Enough to judge the plan before you book.",
  },
  columns: ["An agency", "Freelancers", "SprintZero"],
  rows: [
    { label: "First step", values: ["Paid discovery", "A job post and interviews", "A foundation in half an hour"] },
    { label: "You talk to", values: ["An account manager", "Whoever you hired", "The person building it"] },
    { label: "Price", values: ["An estimate, then change requests", "Hourly, open-ended", "Fixed in writing"] },
    { label: "Done", values: ["When the project plan says", "It varies", "72 hours after the clock starts"] },
    { label: "You own", values: ["What the contract says", "What the contract says", "The code, infra and keys"] },
  ],
} as const;

export type SprintStep = {
  id: string;
  stamp: string;
  title: string;
  body: string;
  /** Hours on the 72-hour ruler this step covers; null = outside the clock. */
  span: [number, number] | null;
  murmur?: boolean;
};

const sprintGroups: { label: string; steps: SprintStep[] }[] = [
  {
    label: "Before the clock",
    steps: [
      {
        id: "call",
        stamp: "30 min",
        title: "The call",
        body: "You walk through the idea, or the plan you already have. We work out together whether it fits 72 hours, and what fits if it doesn't. The call is recorded, with your OK, so nothing gets lost.",
        span: null,
      },
      {
        id: "plan",
        stamp: "Half an hour",
        title: "The plan",
        body: "Our agentic pipeline turns what you shared into a product foundation: a PRD, a brand kit, a tech design and a roadmap of epics and stories. Enough to judge the plan before you book. Came with your own plan? We start from yours.",
        span: null,
      },
      {
        id: "scope",
        stamp: "In writing",
        title: "Scope and price, fixed",
        body: "With the plan in hand, you get the scope and the price in writing, and you pick a start slot.",
        span: null,
      },
    ],
  },
  {
    label: "The 72 hours",
    steps: [
      {
        id: "start",
        stamp: "T+00h",
        title: "Clock starts",
        body: "The clock starts on your slot with a short kickoff: we walk through the plan together, the pipeline's or your own, and the build begins.",
        span: [0, 0],
      },
      {
        id: "foundations",
        stamp: "T+00–24h",
        title: "Foundations",
        body: "Architecture, data model, auth and the deploy pipeline. You get a build link on day one, updated every day after.",
        span: [0, 24],
      },
      {
        id: "build",
        stamp: "T+24–60h",
        title: "Build",
        body: "The core flows from the board, built for real rather than mocked, and tested against the paths your users will take.",
        span: [24, 60],
      },
      {
        id: "ship",
        stamp: "T+60–72h",
        title: "Ship",
        body: "Production deploy, a last pass on the paths that matter, and a walkthrough recording of everything that shipped.",
        span: [60, 72],
      },
      {
        id: "handover",
        stamp: "T+72h",
        title: "Handover",
        body: "The repo, the infrastructure and the keys move to you. The balance is invoiced on delivery.",
        span: [72, 72],
      },
    ],
  },
  {
    label: "After",
    steps: [
      {
        id: "support",
        stamp: "30 days",
        title: "Support",
        body: "Bug fixes and questions on what shipped, for 30 days. New features are quoted separately.",
        span: null,
      },
    ],
  },
  ];

export const sprint = {
  stamp: "How a sprint runs",
  title: "A call, a clock, a handover.",
  intro: "The clock only starts once the scope is **fixed and agreed**. Most sprints run __Friday to Sunday__. Urgent ones can run midweek.",
  groups: sprintGroups,
} as const;

/** The builds themselves live in src/data/work.json (see src/lib/work.ts). */
export const work = {
  stamp: "Recent builds",
  title: "Built by the person who'd build yours.",
  body: "Each time is **how long the first working version took**. Open one for the screens, the stack and, where there was one, the ==product foundation it started from==.",
} as const;

export const pricing = {
  stamp: "Price",
  title: "Price your build.",
  per: "per 72-hour sprint",
  body: `Pick what has to work on day three. It fills the 72 hours, and the price follows: **$1,500** (${inr(1500)}) with room to spare, **$2,000** (${inr(2000)}) for a full sprint. It's a draft until the call, and __fixed in writing__ before you pay anything.`,
  included: [
    "A plan from our agentic pipeline if you don't have one: PRD, brand kit, tech design, roadmap of epics and stories",
    "The MVP, built and deployed to production",
    "A build link, updated every day of the sprint",
    "A walkthrough recording of what shipped",
    "The repo, infrastructure and keys, transferred to you",
    "30 days of support on what shipped",
  ],
  terms: [
    "50% to start, against an invoice",
    "50% on delivery",
    `Invoiced in USD, or in INR at ₹${INR_PER_USD} to the dollar`,
    "Late on the agreed scope: 5% off per day, up to 25%",
    "New features after handover are quoted separately",
    "Support after the first 30 days is billed",
  ],
} as const;

export const operator = {
  stamp: "Who you work with",
  title: "One point of contact. Start to finish.",
  /** Rich text: **bold**, __hand-drawn underline__ (see components/site/Rich). */
  body: [
    "From the first call to the handover, you deal with **one person: Asuma**. The scope, every decision during the sprint and the deliverables go through the same point of contact, so nothing gets lost between hand-offs.",
    `The heavy lifting runs on our __agentic pipeline__ and a build process proven on **${BUILT} MVPs, each built in a week or less**. By design, SprintZero takes on ${CAPACITY}, so every build gets full attention.`,
  ],
  facts: [
    { value: "1", label: "point of contact, call to handover" },
    { value: String(builds.length), label: "MVPs built, each in a week or less" },
    { value: "72h", label: "on the clock" },
  ],
} as const;

export type Faq = { q: string; a: string; murmur?: string };

export const faq: { stamp: string; title: string; items: Faq[] } = {
  stamp: "Questions",
  title: "Straight answers.",
  items: [
    {
      q: "What do I get at the end of 72 hours?",
      a: "A deployed, working MVP: the code in your repo, the infrastructure in your accounts, the keys, and a walkthrough recording. Not a prototype and not a clickable mock.",
    },
    {
      q: "Do I need a PRD or a plan first?",
      a: "No. Bring a bare idea and share it on the call: within half an hour our agentic pipeline turns it into a PRD, a brand kit, a tech design and a roadmap of epics and stories, enough to judge the plan before you book. If you already have docs, the build starts from yours.",
    },
    {
      q: "When does the 72-hour clock start?",
      a: "After the call, once the scope and price are agreed in writing and the start payment is made. Most sprints run Friday to Sunday. Urgent ones can run midweek.",
    },
    {
      q: "How is the price set?",
      a: `By scope. A 72-hour MVP costs $1,500 to $2,000 (${PRICE_INR.label}): $1,500 when it fits with room to spare, $2,000 for a full sprint. The scope builder on this page gives you a draft number in a few taps. Past 72 hours it estimates the extra at the sprint's own rate, about $28 an hour, and the call decides whether to cut it to fit or plan a second sprint. The real price is fixed in writing before you pay. You are invoiced in USD or INR.`,
    },
    {
      q: "What if it isn't done in 72 hours?",
      a: "Then it's on me. If the agreed scope isn't live at T+72 and the scope hasn't changed, I keep going at no extra cost, and the delivery invoice drops by 5% of the sprint price for each day it runs over, up to 25%. If the scope changes mid-sprint, the change is quoted in writing first and the deadline moves with it.",
    },
    {
      q: "What does an MVP include, and what doesn't it?",
      a: "It includes the foundation, the core path your users need, a production deploy and the handover. It doesn't include multi-market launches, long-tail polish or every edge case a year-two roadmap would cover. The call draws that line before you pay.",
    },
    {
      q: "Do I own the code?",
      a: "Yes. The repo, the infrastructure and the keys transfer to you at handover. Nothing stays hosted on our side.",
    },
    {
      q: "What happens after handover?",
      a: "Thirty days of support: bug fixes and questions on what shipped. After that, support and new features are quoted and billed separately.",
    },
    {
      q: "Who am I actually working with?",
      a: "Asuma, from the first call to the handover: one point of contact for the scope, every decision during the sprint and the deliverables, backed by our agentic pipeline. By design, SprintZero takes on two to four sprints a month, so each build gets full attention.",
    },
  ],
};

export const closing = {
  title: ["You've read the page.", "The build takes 72 hours."],
  body: "One 30-minute call decides it. If it isn't a fit, you'll hear that on the call.",
} as const;
