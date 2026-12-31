import { intlLocale, type Locale } from "@/i18n/config";
import { convertCents, type Currency } from "@/lib/plans";

export function formatMoney(cents: number, locale: Locale, currency = "USD") {
  const safeCurrency = currency === "SAR" || currency === "EUR" || currency === "USD" ? currency : "USD";
  return new Intl.NumberFormat(intlLocale[locale], {
    style: "currency",
    currency: safeCurrency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function formatConvertedMoney(usdCents: number, locale: Locale, currency: Currency = "USD") {
  return formatMoney(convertCents(usdCents, currency), locale, currency);
}

export function formatDate(value: Date | string | null | undefined, locale: Locale) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(intlLocale[locale], {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function isOverdue(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today;
}
