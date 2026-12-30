// Velo Antwerpen tariff, used only to ESTIMATE a ride's cost. The app never charges anything.
//
// VERIFY these on velo-antwerpen.be before release.
// - Pass prices and "first 30 minutes included": velo-antwerpen.be FAQ + Velo's App Store listing (Dec 2026).
// - Extra charges per ride: last published Velo tariffs, older sources. VERIFY.
//   Read here as one charge per period, added up: a 75-minute ride = €0.50 + €1.00. VERIFY that too.

export type VeloPlan = "day" | "week" | "year";

export const PLANS: readonly { id: VeloPlan; label: string; priceCents: number; validity: string }[] = [
  { id: "day", label: "day pass", priceCents: 500, validity: "24 hours" },
  { id: "week", label: "week pass", priceCents: 1200, validity: "7 days" },
  { id: "year", label: "year pass", priceCents: 5800, validity: "1 year" },
];

/** Extra charge per ride, the same for all three passes. VERIFY. */
export const RIDE_TARIFF = {
  includedMinutes: 30,
  /** Charged once a ride goes past `afterMinutes`. */
  steps: [
    { afterMinutes: 30, cents: 50 }, // 30–60 min: +€0.50 (VERIFY)
    { afterMinutes: 60, cents: 100 }, // 60–90 min: +€1.00 (VERIFY)
  ],
  /** After 90 min: +€5 per started hour. VERIFY. */
  hourlyAfterMinutes: 90,
  hourlyCents: 500,
  /** A ride can last at most 4 hours. VERIFY. */
  maxMinutes: 240,
} as const;

/** Estimated extra cost of one ride in cents, or null when there's no plan to estimate from. */
export function estimateCostCents(plan: VeloPlan | null, startedAt: Date, endedAt: Date): number | null {
  if (!plan) return null;
  const minutes = Math.min((endedAt.getTime() - startedAt.getTime()) / 60_000, RIDE_TARIFF.maxMinutes);
  if (!(minutes > 0)) return 0;
  let cents = 0;
  for (const step of RIDE_TARIFF.steps) if (minutes > step.afterMinutes) cents += step.cents;
  if (minutes > RIDE_TARIFF.hourlyAfterMinutes) {
    cents += Math.ceil((minutes - RIDE_TARIFF.hourlyAfterMinutes) / 60) * RIDE_TARIFF.hourlyCents;
  }
  return cents;
}

/** "€0", "€0.50", "€6.50". */
export function formatEuro(cents: number): string {
  return `€${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;
}

/** "€0.50 estimated", or "–" when unknown. */
export function formatCost(cents: number | null): string {
  if (cents === null) return "–";
  return `${formatEuro(cents)} estimated`;
}
