/**
 * All page copy in one place. Every claim here is one the operator has
 * confirmed: build times, capacity, terms, what is handed over.
 * No em dashes, no invented numbers, no testimonials until there are real ones.
 */
import { CAPACITY, PRICE } from "@/lib/site";

export const hero = {
  stamp: "72-hour MVP studio · Chandigarh, India",
  // Explicit lines: the break points are fixed so a font swap can't reflow the hero.
  lines: ["Clock starts", "Friday.", "Live by", "Monday."],
  body: "SprintZero builds your MVP in one fixed 72-hour sprint. Bring a bare idea or a finished plan. One operator builds it, deploys it, and hands you the code, the infrastructure and the keys.",
  terms: ["Fixed scope", PRICE.short, "50% to start"],
  secondary: { label: "See how a sprint runs", href: "#sprint" },
} as const;

export const gap = {
  stamp: "The gap",
  title: "The plan is the easy part.",
  body: "You can draft a PRD in an afternoon now. Getting from that document to a product people can log into is still where ideas stall: weeks of paid discovery, freelancers to manage, or a no-code build that hits a wall the first time you need something custom.",
  columns: ["An agency", "Freelancers", "SprintZero"],
  rows: [
    { label: "First step", values: ["Paid discovery", "A job post and interviews", "A 30-minute call"] },
    { label: "You talk to", values: ["An account manager", "Whoever you hired", "The person building it"] },
    { label: "Price", values: ["An estimate, then change requests", "Hourly, open-ended", `Fixed in writing, ${PRICE.label}`] },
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
        id: "scope",
        stamp: "In writing",
        title: "Scope and price, fixed",
        body: "You get the scope and the price in writing. You pay 50% against an invoice and pick a start slot.",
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
        body: "Came with a bare idea? Murmur turns the call into a foundation: a PRD, a brand kit, a tech design and a Jira board. Came with your own plan? The build starts from yours.",
        span: [0, 0],
        murmur: true,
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
        body: "The repo, the infrastructure and the keys move to you. The second 50% is invoiced on delivery.",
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
  intro: "The clock only starts once the scope is fixed and agreed. Most sprints run Friday to Sunday. Urgent ones can run midweek.",
  groups: sprintGroups,
} as const;

export type Build = {
  id: string;
  name: string;
  what: string;
  /** Time to a working MVP, as the operator reported it. */
  time: string;
  links: { label: string; href: string }[];
};

export const work = {
  stamp: "Recent builds",
  title: "Built by the person who'd build yours.",
  body: "Each time is how long the first working version took.",
  builds: [
    {
      id: "murmur",
      name: "Murmur",
      what: "Talk through an idea, get back a PRD, a brand kit, a tech design and a Jira board.",
      time: "3 days",
      links: [
        { label: "trymurmur.studio", href: "https://www.trymurmur.studio" },
        { label: "app.trymurmur.studio", href: "https://app.trymurmur.studio" },
      ],
    },
    {
      id: "creature-clash",
      name: "Creature Clash",
      what: "A creature battle game for phones: six species, a battle engine and a collection, built in React Native.",
      time: "2 days",
      links: [],
    },
    {
      id: "sukhna-lake-3d",
      name: "Sukhna Lake 3D",
      what: "A winter-morning jog around Chandigarh's Sukhna Lake, in the browser, built with three.js.",
      time: "1 day",
      links: [{ label: "sukhna-lake.trymurmur.studio", href: "https://sukhna-lake.trymurmur.studio" }],
    },
    {
      id: "aawas-3d",
      name: "Aawas 3D",
      what: "Architecture in 3D, in the browser.",
      time: "2 days",
      links: [],
    },
    {
      id: "propel",
      name: "Propel",
      what: "An AI marketing CRM.",
      time: "1 week",
      links: [{ label: "trypropel.ai", href: "https://trypropel.ai" }],
    },
  ] satisfies Build[],
} as const;

export const pricing = {
  stamp: "Price",
  title: "Fixed scope. Fixed price.",
  per: "per 72-hour sprint",
  body: "Where you land in that range depends on what has to ship on day three. You'll have the number in writing before you pay anything.",
  included: [
    "A foundation if you don't have one: PRD, brand kit, tech design, Jira board",
    "The MVP, built and deployed to production",
    "A build link, updated every day of the sprint",
    "A walkthrough recording of what shipped",
    "The repo, infrastructure and keys, transferred to you",
    "30 days of support on what shipped",
  ],
  terms: [
    "50% to start, against an invoice",
    "50% on delivery",
    "Invoiced in USD or INR",
    "New features after handover are quoted separately",
    "Support after the first 30 days is billed",
  ],
} as const;

export const operator = {
  stamp: "Who builds it",
  title: "One operator. No hand-offs.",
  body: [
    "SprintZero is Asuma, working alone. The person on your call is the person who writes the code, deploys it and hands you the keys. There's no account manager and no bench of freelancers behind the curtain.",
    `It's also why capacity is small: ${CAPACITY}.`,
  ],
  facts: [
    { value: "1", label: "person, start to finish" },
    { value: "2–4", label: "sprints a month" },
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
      a: "No. Bring a bare idea and the call becomes the plan: Murmur turns it into a PRD, a brand kit, a tech design and a Jira board at the start of the sprint. If you already have docs, the build starts from yours.",
      murmur: "Want the plan before you book? Murmur makes one from a voice memo.",
    },
    {
      q: "When does the 72-hour clock start?",
      a: "After the call, once the scope and price are agreed in writing and the first 50% is paid. Most sprints run Friday to Sunday. Urgent ones can run midweek.",
    },
    {
      q: "How is the price set?",
      a: "By scope. A 72-hour MVP costs $1,500 to $2,000, fixed in writing before you pay. You pay half to start and half on delivery, invoiced in USD or INR.",
    },
    {
      q: "What if it isn't done in 72 hours?",
      a: "Fixed scope is what protects the clock. If something threatens it, we cut or renegotiate early, on the call or in writing, not after the fact. Nobody invents hours at the end.",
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
      a: "One operator, Asuma, from the first call to the handover. There's no team behind the name, which is also why there are only two to four sprints a month.",
    },
  ],
};

export const closing = {
  title: ["You've read the page.", "The build takes 72 hours."],
  body: "One 30-minute call decides it. If it isn't a fit, you'll hear that on the call.",
} as const;
