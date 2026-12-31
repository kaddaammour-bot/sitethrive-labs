import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { getPlan, isCurrency } from "@/lib/plans";
import { CheckoutInteractive } from "@/components/checkout-interactive";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string; plan: string }>;
  searchParams: Promise<{ error?: string; cancelled?: string; currency?: string }>;
}) {
  const { lang, plan: planParam } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);
  const sp = await searchParams;

  const plan = getPlan(planParam);
  const rawCurrency = sp.currency?.toUpperCase();
  const currency = isCurrency(rawCurrency) ? rawCurrency : "USD";
  const isDemo = !process.env.STRIPE_SECRET_KEY;

  if (!plan) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-32 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold-100 text-gold-600">
          <AlertTriangle className="h-8 w-8" />
        </span>
        <h1 className="mt-6 text-3xl font-extrabold">{t.checkout.unknownPlan}</h1>
        <Link href={`/${l}/pricing`} className="btn-primary mt-8">
          {t.checkout.backToPricing}
        </Link>
      </section>
    );
  }

  const errorMessage =
    sp.error === "gateway" ? t.checkout.failedDesc : sp.error === "invalid" ? t.checkout.invalid : null;

  return (
    <CheckoutInteractive
      lang={l}
      dict={t}
      planKey={plan.key}
      currency={currency}
      isDemo={isDemo}
      errorMessage={errorMessage}
      cancelled={Boolean(sp.cancelled)}
    />
  );
}
