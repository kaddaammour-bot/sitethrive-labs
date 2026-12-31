"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Copy,
  CreditCard,
  Info,
  Lock,
  ShieldCheck,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { convertCents, purchasablePlans, type Currency, type PlanKey } from "@/lib/plans";
import { formatMoney } from "@/lib/format";
import { startCheckout } from "@/app/[lang]/(site)/checkout/actions";

function formatCardInput(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiryInput(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
  return digits;
}

export function CheckoutInteractive({
  lang,
  dict,
  planKey,
  currency,
  isDemo,
  errorMessage,
  cancelled,
}: {
  lang: Locale;
  dict: Dict;
  planKey: PlanKey;
  currency: Currency;
  isDemo: boolean;
  errorMessage: string | null;
  cancelled: boolean;
}) {
  const router = useRouter();
  const t = dict;
  const plan = purchasablePlans.find((p) => p.key === planKey)!;
  const copy = t.pricing.plans[planKey];
  const displayAmountCents = convertCents(plan.priceCents, currency);

  const [paymentMethod, setPaymentMethod] = useState<"card" | "bank">("card");
  const [holder, setHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [copiedIban, setCopiedIban] = useState(false);

  const ibanValue = "SA44 1000 0011 9000 0042 8815";

  function copyIban() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(ibanValue.replace(/\s+/g, "")).catch(() => {});
    }
    setCopiedIban(true);
    setTimeout(() => setCopiedIban(false), 2000);
  }

  function switchPlan(nextKey: PlanKey) {
    if (nextKey === planKey) return;
    router.push(`/${lang}/checkout/${nextKey}?currency=${currency}`);
  }

  const displayDigits = cardNumber || "•••• •••• •••• 4242";
  const displayHolder = holder.trim() || t.checkout.cardHolderPlaceholder;
  const displayExpiry = expiry || "12 / 29";

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
      {/* Top Back + Stepper */}
      <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <Link href={`/${lang}/pricing`} className="btn-ghost -ms-4 self-start">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {t.checkout.backToPricing}
        </Link>

        <ol className="flex flex-wrap items-center gap-2 text-xs font-bold">
          {t.checkout.steps.map((label, idx) => (
            <li key={label} className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 ${
                  idx === 1
                    ? "bg-brand-700 text-white shadow-xs"
                    : idx === 0
                      ? "bg-sage-100 text-sage-700"
                      : "bg-sand-200/80 text-ink-500"
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[11px]">
                  {idx === 0 ? <Check className="h-3 w-3" /> : idx + 1}
                </span>
                {label}
              </span>
              {idx < 2 && <span className="text-sand-400">→</span>}
            </li>
          ))}
        </ol>
      </div>

      <div className="mb-9 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{t.checkout.title}</h1>
        <p className="mt-2.5 text-base text-ink-700 md:text-lg">{t.checkout.subtitle}</p>
      </div>

      {cancelled && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-gold-300 bg-gold-50 p-4 text-sm text-gold-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0" /> {t.checkout.cancelledNotice}
        </div>
      )}
      {errorMessage && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-600">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {errorMessage}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_410px]">
        <form action={startCheckout} className="space-y-7">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="plan" value={planKey} />
          <input type="hidden" name="currency" value={currency} />

          {/* Billing Card */}
          <div className="card space-y-6 p-7 md:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Building2 className="h-5 w-5" />
              </span>
              <h2 className="text-lg font-bold text-ink-900">{t.checkout.billing}</h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="fullName">{t.checkout.fullName} *</label>
                <input id="fullName" name="fullName" required className="input" />
              </div>
              <div>
                <label className="label" htmlFor="email">{t.checkout.email} *</label>
                <input id="email" name="email" type="email" required className="input" dir="ltr" />
              </div>
              <div>
                <label className="label" htmlFor="company">{t.checkout.company}</label>
                <input id="company" name="company" className="input" />
              </div>
              <div>
                <label className="label" htmlFor="phone">{t.checkout.phone}</label>
                <input id="phone" name="phone" type="tel" className="input" dir="ltr" />
              </div>
              <div className="md:col-span-2">
                <label className="label" htmlFor="country">{t.checkout.country}</label>
                <input id="country" name="country" className="input" />
              </div>
            </div>
          </div>

          {/* Payment Method + Live Card Preview */}
          <div className="card space-y-6 p-7 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-50 text-sage-700">
                  <CreditCard className="h-5 w-5" />
                </span>
                <h2 className="text-lg font-bold text-ink-900">{t.checkout.paymentMethod}</h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-50 px-3 py-1 text-xs font-bold text-sage-700">
                <Lock className="h-3.5 w-3.5" /> {t.checkout.secure}
              </span>
            </div>

            <div className="grid gap-3.5 md:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 text-start transition-all ${
                  paymentMethod === "card"
                    ? "border-brand-500 bg-brand-50/70 ring-4 ring-brand-100"
                    : "border-sand-300 bg-white hover:border-brand-300"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    paymentMethod === "card" ? "border-brand-600 bg-brand-600" : "border-sand-400"
                  }`}
                >
                  {paymentMethod === "card" && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
                <div>
                  <div className="text-sm font-bold text-ink-900">{t.checkout.methodCard}</div>
                  <div className="mt-0.5 text-xs text-ink-500">{t.checkout.methodCardDesc}</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("bank")}
                className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 text-start transition-all ${
                  paymentMethod === "bank"
                    ? "border-brand-500 bg-brand-50/70 ring-4 ring-brand-100"
                    : "border-sand-300 bg-white hover:border-brand-300"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    paymentMethod === "bank" ? "border-brand-600 bg-brand-600" : "border-sand-400"
                  }`}
                >
                  {paymentMethod === "bank" && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
                <div>
                  <div className="text-sm font-bold text-ink-900">{t.checkout.methodBank}</div>
                  <div className="mt-0.5 text-xs text-ink-500">{t.checkout.methodBankDesc}</div>
                </div>
              </button>
              <input type="hidden" name="paymentMethod" value={paymentMethod} />
            </div>

            {paymentMethod === "card" ? (
              <div className="space-y-6">
                {/* Interactive Virtual Card Preview */}
                <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl bg-gradient-to-br from-brand-950 via-brand-800 to-sage-700 p-6 text-white shadow-[0_24px_50px_-20px_rgba(8,30,35,0.65)]">
                  <div className="pointer-events-none absolute -end-12 -top-12 h-44 w-44 rounded-full bg-gold-400/20 blur-2xl" />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-7 w-10 rounded-lg bg-gradient-to-br from-gold-300 to-gold-500 opacity-90" />
                      <span className="text-xs font-bold tracking-widest text-brand-200">SITETHRIVE PAY</span>
                    </div>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                      SSL 256
                    </span>
                  </div>

                  <div className="mt-7 font-mono text-xl tracking-[0.18em] text-white" dir="ltr">
                    {displayDigits}
                  </div>

                  <div className="mt-7 flex items-end justify-between text-xs">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-brand-200/75">
                        {t.checkout.cardHolder}
                      </div>
                      <div className="mt-1 font-semibold uppercase tracking-wider text-white" dir="ltr">
                        {displayHolder}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="text-[10px] uppercase tracking-wider text-brand-200/75">
                        {t.checkout.expiry}
                      </div>
                      <div className="mt-1 font-mono font-semibold text-gold-300" dir="ltr">
                        {displayExpiry}
                      </div>
                    </div>
                  </div>
                </div>

                {isDemo && (
                  <div className="grid gap-4 rounded-2xl border border-sand-200 bg-sand-50/90 p-5 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className="label" htmlFor="cardHolder">{t.checkout.cardHolder}</label>
                      <input
                        id="cardHolder"
                        value={holder}
                        onChange={(e) => setHolder(e.target.value)}
                        placeholder={t.checkout.cardHolderPlaceholder}
                        className="input bg-white"
                        dir="ltr"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label" htmlFor="cardNumber">{t.checkout.cardNumber}</label>
                      <input
                        id="cardNumber"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                        inputMode="numeric"
                        autoComplete="cc-number"
                        placeholder="4242 4242 4242 4242"
                        className="input bg-white font-mono"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="expiry">{t.checkout.expiry}</label>
                      <input
                        id="expiry"
                        value={expiry}
                        onChange={(e) => setExpiry(formatExpiryInput(e.target.value))}
                        autoComplete="cc-exp"
                        placeholder="12 / 29"
                        className="input bg-white font-mono"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="cvc">{t.checkout.cvc}</label>
                      <input
                        id="cvc"
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="123"
                        className="input bg-white font-mono"
                        dir="ltr"
                      />
                    </div>
                    <p className="flex items-start gap-2 text-xs leading-6 text-ink-700 md:col-span-2">
                      <Info className="mt-1 h-3.5 w-3.5 shrink-0 text-brand-600" /> {t.checkout.demoNote}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4 rounded-2xl border border-brand-200 bg-brand-50/60 p-6">
                <h3 className="text-sm font-bold text-brand-900">{t.checkout.bankDetailsTitle}</h3>
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-ink-500">{t.checkout.bankName}</dt>
                    <dd className="mt-0.5 font-semibold text-ink-900">{t.checkout.bankNameVal}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">{t.checkout.swift}</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-ink-900" dir="ltr">NCBKSAJE</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-ink-500">{t.checkout.iban}</dt>
                    <dd className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-brand-200 bg-white px-3.5 py-2.5">
                      <span className="font-mono text-sm font-bold text-brand-900" dir="ltr">{ibanValue}</span>
                      <button
                        type="button"
                        onClick={copyIban}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700 hover:bg-brand-100"
                      >
                        {copiedIban ? <Check className="h-3.5 w-3.5 text-sage-600" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedIban ? "✓" : "Copy"}
                      </button>
                    </dd>
                  </div>
                </dl>
                <p className="text-xs leading-6 text-ink-700">{t.checkout.bankNote}</p>
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-sand-50 p-4 text-sm leading-6 text-ink-700">
              <input type="checkbox" name="terms" required className="mt-1 h-4 w-4 accent-brand-600" />
              <span>{t.checkout.terms} *</span>
            </label>
          </div>

          <button type="submit" className="btn-primary w-full !py-4 text-base">
            <Lock className="h-4 w-4" />
            {paymentMethod === "bank" ? t.checkout.confirmBankOrder : t.checkout.payNow} ·{" "}
            {formatMoney(displayAmountCents, lang, currency)}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </form>

        {/* Sticky Summary & Direct Plan Switcher */}
        <aside className="h-fit space-y-6 lg:sticky lg:top-28">
          <div className="overflow-hidden rounded-[2rem] bg-gradient-to-b from-brand-800 via-brand-900 to-brand-950 p-7 text-white shadow-[0_38px_80px_-28px_rgba(8,30,35,0.65)]">
            <p className="text-xs font-bold uppercase tracking-widest text-gold-300">{t.checkout.summary}</p>
            <h2 className="mt-3 text-2xl font-extrabold">{copy.name}</h2>
            <p className="mt-1.5 text-sm leading-6 text-brand-100/80">{copy.desc}</p>

            {/* Quick Direct Plan Switcher */}
            <div className="mt-5">
              <div className="mb-2 text-[11px] font-semibold text-brand-200/75">{t.checkout.changePlan}</div>
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-white/8 p-1">
                {purchasablePlans.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => switchPlan(p.key)}
                    className={`cursor-pointer rounded-xl py-2 text-xs font-bold transition ${
                      p.key === planKey
                        ? "bg-gold-400 text-brand-950 shadow-xs"
                        : "text-brand-100 hover:bg-white/10"
                    }`}
                  >
                    {t.pricing.plans[p.key].name}
                  </button>
                ))}
              </div>
            </div>

            <div className="my-6 h-px bg-white/15" />

            <div className="flex items-center justify-between text-sm text-brand-100/80">
              <span>{t.checkout.plan}</span>
              <span className="font-semibold text-white">{copy.name}</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm text-brand-100/80">
              <span>{t.checkout.amount}</span>
              <span className="font-semibold text-white">{formatMoney(displayAmountCents, lang, currency)}</span>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-5">
              <span className="font-bold">{t.checkout.total}</span>
              <span className="text-3xl font-extrabold text-gold-300">
                {formatMoney(displayAmountCents, lang, currency)}
              </span>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-sage-600" />
              <h3 className="font-bold text-ink-900">{t.checkout.included}</h3>
            </div>
            <ul className="mt-4 space-y-3">
              {copy.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-ink-700">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage-600" /> {f}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
