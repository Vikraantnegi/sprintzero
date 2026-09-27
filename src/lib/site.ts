/** Production origin and shared identity: one source for metadata, JSON-LD, robots, legal. */
export const SITE_URL = "https://sprint0.trymurmur.studio";
/** Public and legal display name (used in titles too). */
export const SITE_NAME = "SprintZero Studios";
export const OPERATOR_LEGAL_NAME = "SprintZero Studios (OPC) Private Limited";
export const OPERATOR = "Asuma";
export const OPERATOR_HANDLE = "@AsumaCodes";
export const OPERATOR_LOCATION = "Chandigarh, India";
export const CONTACT_EMAIL = "hey@trymurmur.studio";

/** The one CTA label. Same words as Murmur's SprintZero band. */
export const CTA_LABEL = "Book a 30-minute call";
export const BOOK_PATH = "/book";

export const PRICE = {
  currency: "USD",
  min: 1500,
  max: 2000,
  label: "$1,500 to $2,000",
  short: "from $1,500",
} as const;

/** Real capacity, from the operator: two to three a month, four at most. */
export const CAPACITY = "two to four sprints a month";

export const CHANNELS = [
  { label: "YouTube", href: "https://youtube.com/@AsumaCodes" },
  { label: "X", href: "https://x.com/AsumaCodes" },
  { label: "GitHub", href: "https://github.com/AsumaCodes" },
] as const;

/**
 * Links to Murmur carry UTMs so Murmur's analytics can see what SprintZero
 * sends. `content` names the placement (hero, sprint, faq, footer, book).
 */
export function murmurUrl(content: string, path = "/") {
  const u = new URL(path, "https://www.trymurmur.studio");
  u.searchParams.set("utm_source", "sprintzero");
  u.searchParams.set("utm_medium", "referral");
  u.searchParams.set("utm_campaign", "foundation");
  u.searchParams.set("utm_content", content);
  return u.toString();
}
