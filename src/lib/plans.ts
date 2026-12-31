/**
 * Pricing plans sold through the direct checkout flow,
 * plus currency conversion rates and scope estimator items.
 */
export const currencies = ["USD", "SAR", "EUR"] as const;
export type Currency = (typeof currencies)[number];

export const currencyRates: Record<Currency, number> = {
  USD: 1,
  SAR: 3.75,
  EUR: 0.92,
};

export const currencySymbols: Record<Currency, string> = {
  USD: "$",
  SAR: "SAR ",
  EUR: "€",
};

export function isCurrency(v: string | undefined): v is Currency {
  return !!v && (currencies as readonly string[]).includes(v);
}

export function convertCents(usdCents: number, currency: Currency): number {
  const rate = currencyRates[currency];
  return Math.round((usdCents * rate) / 100) * 100;
}

export const purchasablePlans = [
  { key: "launch", priceCents: 149000, popular: false, deliveryWeeks: "2–3", pages: 5 },
  { key: "growth", priceCents: 349000, popular: true, deliveryWeeks: "4–5", pages: 12 },
  { key: "scale", priceCents: 799000, popular: false, deliveryWeeks: "6–8", pages: 25 },
] as const;

export type PlanKey = (typeof purchasablePlans)[number]["key"];

export function getPlan(key: string) {
  return purchasablePlans.find((p) => p.key === key) ?? null;
}

export const estimatorAddons = [
  { key: "branding", priceUsd: 120000, days: 5 },
  { key: "seo", priceUsd: 85000, days: 4 },
  { key: "crm", priceUsd: 160000, days: 7 },
  { key: "ecommerce", priceUsd: 210000, days: 8 },
  { key: "multilingual", priceUsd: 65000, days: 3 },
  { key: "priority", priceUsd: 95000, days: -4 },
] as const;

export type EstimatorAddonKey = (typeof estimatorAddons)[number]["key"];
