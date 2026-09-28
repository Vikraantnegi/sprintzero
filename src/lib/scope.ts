/**
 * The scope builder's rules: hours per choice and where the price lands.
 *
 * Confirmed by the operator (28 September 2026): the hours per choice, the
 * 8-hour ship block, the $1,500 / $2,000 split at 56 hours, and "more than one
 * sprint" past 72 (the call decides: cut to fit or two sprints), shown with an
 * estimate at the sprint's own hourly rate. Change them
 * here and everything else follows: the ruler, the price, the booking prefill
 * and the analytics.
 */
import { PRICE } from "@/lib/site";

export const CLOCK = 72;
/** Always the last block of the sprint: production deploy, a test pass, the walkthrough recording. */
export const SHIP_HOURS = 8;
/** At or under this many hours, the sprint is priced at the floor. */
export const FLOOR_UP_TO = 56;
/** Past 72 hours, the estimate adds the extra hours at the sprint's own rate: $2,000 / 72h ≈ $28. */
export const HOURLY = Math.round(PRICE.max / CLOCK);

export type Choice = { id: string; label: string; hours: number; note?: string };

export const KINDS: Choice[] = [
  { id: "saas", label: "SaaS web app", hours: 30, note: "One core workflow, data model, deploy pipeline" },
  { id: "ai", label: "AI tool", hours: 30, note: "One model-backed workflow end to end" },
  { id: "marketplace", label: "Marketplace", hours: 38, note: "Two sides, listings, a transaction flow" },
  { id: "internal", label: "Internal tool", hours: 24, note: "Forms, tables and a workflow for a team" },
  { id: "mobile", label: "Mobile app", hours: 36, note: "React Native, one core loop" },
  { id: "3d", label: "3D or interactive web", hours: 32, note: "three.js scene, controls, one experience" },
  { id: "landing", label: "Landing page + waitlist", hours: 12, note: "Page, signup, email capture" },
];

export const FEATURES: Choice[] = [
  { id: "auth", label: "Accounts and login", hours: 6 },
  { id: "payments", label: "Payments", hours: 8 },
  { id: "ai", label: "AI features", hours: 10 },
  { id: "admin", label: "Admin panel", hours: 8 },
  { id: "dashboards", label: "Dashboards and charts", hours: 6 },
  { id: "roles", label: "Teams and roles", hours: 8 },
  { id: "email", label: "Email and notifications", hours: 4 },
  { id: "uploads", label: "File uploads", hours: 4 },
  { id: "integration", label: "One third-party API", hours: 6 },
];

export const PLANS: Choice[] = [
  { id: "idea", label: "Just the idea", hours: 2, note: "Murmur turns the call into a foundation first" },
  { id: "docs", label: "A PRD or designs", hours: 0, note: "The build starts from your documents" },
];

export type Scope = { kind: string; features: string[]; plan: string };
export const DEFAULT_SCOPE: Scope = { kind: "saas", features: ["auth"], plan: "idea" };

export type Block = { id: string; label: string; hours: number; start: number; tone: "plan" | "core" | "feature" | "ship" };

export type Quote = {
  blocks: Block[];
  hours: number;
  fits: boolean;
  over: number;
  /** The fixed price when it fits one sprint; null past 72 hours. */
  price: number | null;
  /** What to show: the price, or past 72 hours an estimate ($2,000 + extra hours × HOURLY, to the nearest $50). */
  estimate: number;
  verdict: "room" | "full" | "over";
};

/** Lay the choices out on the 72-hour clock and price them. */
export function quote(scope: Scope): Quote {
  const kind = KINDS.find((k) => k.id === scope.kind) ?? KINDS[0];
  const plan = PLANS.find((p) => p.id === scope.plan) ?? PLANS[0];
  const features = FEATURES.filter((f) => scope.features.includes(f.id));

  const blocks: Block[] = [];
  let t = 0;
  const add = (id: string, label: string, hours: number, tone: Block["tone"]) => {
    if (hours <= 0) return;
    blocks.push({ id, label, hours, start: t, tone });
    t += hours;
  };
  add(`plan-${plan.id}`, plan.id === "idea" ? "Foundation (Murmur)" : "Read your docs", plan.hours, "plan");
  add(`kind-${kind.id}`, kind.label, kind.hours, "core");
  for (const f of features) add(`feature-${f.id}`, f.label, f.hours, "feature");
  add("ship", "Ship: deploy, test pass, walkthrough", SHIP_HOURS, "ship");

  const hours = t;
  const over = Math.max(0, hours - CLOCK);
  const verdict = hours <= FLOOR_UP_TO ? "room" : hours <= CLOCK ? "full" : "over";
  const price = verdict === "room" ? PRICE.min : verdict === "full" ? PRICE.max : null;
  const estimate = price ?? Math.round((PRICE.max + over * HOURLY) / 50) * 50;
  return { blocks, hours, fits: over === 0, over, price, estimate, verdict };
}

/** Plain-text scope for the booking form and the URL. */
export function describe(scope: Scope, q = quote(scope)) {
  const kind = KINDS.find((k) => k.id === scope.kind)?.label ?? scope.kind;
  const feats = FEATURES.filter((f) => scope.features.includes(f.id)).map((f) => f.label.toLowerCase());
  const plan = PLANS.find((p) => p.id === scope.plan)?.label ?? scope.plan;
  const price = q.price
    ? `$${q.price.toLocaleString("en-US")}`
    : `about $${q.estimate.toLocaleString("en-US")} (more than one sprint: an estimate)`;
  return `${kind}${feats.length ? ` with ${feats.join(", ")}` : ""}. Starting from: ${plan.toLowerCase()}. Estimate: ${q.hours} of ${CLOCK} hours, ${price}. (From the scope builder on sprint0.trymurmur.studio)`;
}

/** Compact URL form: kind~feature.feature~plan */
export function encodeScope(s: Scope) {
  return [s.kind, s.features.join("."), s.plan].join("~");
}

export function decodeScope(raw: string | null | undefined): Scope | null {
  if (!raw) return null;
  const [kind, feats = "", plan = "idea"] = raw.split("~");
  if (!KINDS.some((k) => k.id === kind)) return null;
  const features = feats.split(".").filter((f) => FEATURES.some((x) => x.id === f));
  return { kind, features, plan: PLANS.some((p) => p.id === plan) ? plan : "idea" };
}
