"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Clock, ShieldCheck, FileCheck2, Sparkles, Headphones } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { convertCents, currencies, purchasablePlans, type Currency } from "@/lib/plans";
import { formatMoney } from "@/lib/format";
import { ScopeEstimator } from "./scope-estimator";

const guaranteeIcons = [ShieldCheck, FileCheck2, Clock, Headphones];
const guaranteeColors = [
  "bg-brand-50 text-brand-700",
  "bg-sage-50 text-sage-700",
  "bg-cobalt-50 text-cobalt-700",
  "bg-gold-50 text-gold-600",
];

export function PricingInteractive({ lang, dict }: { lang: Locale; dict: Dict }) {
  const [currency, setCurrency] = useState<Currency>("USD");
  const enterprise = dict.pricing.plans.enterprise;
  const planOrder = [
    { key: "launch" as const, data: dict.pricing.plans.launch },
    { key: "growth" as const, data: dict.pricing.plans.growth },
    { key: "scale" as const, data: dict.pricing.plans.scale },
    { key: "enterprise" as const, data: enterprise },
  ];

  return (
    <>
      {/* Currency Bar & Guarantees */}
      <section className="mx-auto max-w-7xl px-5 pt-12 lg:px-8">
        <div className="flex flex-col gap-5 rounded-3xl border border-sand-300/80 bg-white p-5 shadow-xs md:flex-row md:items-center md:justify-between">
          <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dict.pricing.guarantees.map((g, i) => {
              const Icon = guaranteeIcons[i];
              return (
                <div key={g.title} className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${guaranteeColors[i]}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-ink-900">{g.title}</div>
                    <div className="text-[11px] text-ink-500">{g.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2 border-t border-sand-200 pt-4 md:border-s md:border-t-0 md:ps-5 md:pt-0">
            <span className="text-xs font-bold text-ink-500">{dict.pricing.currencyLabel}</span>
            <div className="inline-flex rounded-full border border-sand-300 bg-sand-50 p-1">
              {currencies.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                    currency === c
                      ? "bg-brand-700 text-white shadow-xs"
                      : "text-ink-600 hover:text-brand-700"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid items-stretch gap-6 lg:grid-cols-4">
          {planOrder.map(({ key, data }) => {
            if (key === "enterprise") {
              return (
                <div key={key} className="card flex flex-col rounded-[2rem] border-amethyst-200/70 p-7">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-amethyst-50 px-2.5 py-1 text-[11px] font-bold text-amethyst-600">
                      {data.subtitle}
                    </span>
                  </div>
                  <h2 className="mt-4 text-xl font-extrabold text-ink-900">{data.name}</h2>
                  <p className="mt-2 min-h-[3rem] text-sm leading-6 text-ink-700">{data.desc}</p>
                  <div className="mt-6">
                    <span className="text-4xl font-extrabold tracking-tight text-amethyst-600">
                      {lang === "ar" ? "مخصص" : lang === "fr" ? "Sur devis" : "Custom"}
                    </span>
                    <div className="mt-1 text-xs text-ink-500">{dict.pricing.perProject}</div>
                  </div>
                  <ul className="mt-7 flex-1 space-y-3">
                    {data.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm leading-6 text-ink-700">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-amethyst-500" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/${lang}/contact`} className="btn-outline mt-8 w-full">
                    {dict.pricing.contactUs}
                  </Link>
                </div>
              );
            }

            const plan = purchasablePlans.find((p) => p.key === key)!;
            const convertedPrice = convertCents(plan.priceCents, currency);

            return (
              <div
                key={key}
                className={`relative flex flex-col rounded-[2rem] p-7 transition-all duration-300 ${
                  plan.popular
                    ? "bg-gradient-to-b from-brand-800 via-brand-900 to-brand-950 text-white shadow-[0_38px_80px_-28px_rgba(8,30,35,0.65)] ring-2 ring-gold-400/70 lg:-my-3"
                    : "card hover:-translate-y-1 hover:border-brand-300"
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3.5 start-7 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 px-3.5 py-1 text-xs font-bold text-white shadow-md">
                    <Sparkles className="h-3.5 w-3.5" /> {dict.pricing.popular}
                  </span>
                )}

                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      plan.popular
                        ? "bg-white/12 text-gold-300"
                        : key === "launch"
                          ? "bg-brand-50 text-brand-700"
                          : "bg-sage-50 text-sage-700"
                    }`}
                  >
                    {data.subtitle}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      plan.popular ? "text-brand-200" : "text-ink-500"
                    }`}
                  >
                    <Clock className="h-3 w-3" /> {plan.deliveryWeeks} {dict.pricing.weeksUnit}
                  </span>
                </div>

                <h2 className="mt-4 text-2xl font-extrabold">{data.name}</h2>
                <p
                  className={`mt-2 min-h-[3rem] text-sm leading-6 ${
                    plan.popular ? "text-brand-100/80" : "text-ink-700"
                  }`}
                >
                  {data.desc}
                </p>

                <div className="mt-6">
                  <span className="text-4xl font-extrabold tracking-tight">
                    {formatMoney(convertedPrice, lang, currency)}
                  </span>
                  <div className={`mt-1 text-xs ${plan.popular ? "text-brand-200/75" : "text-ink-500"}`}>
                    {dict.pricing.oneTime}
                  </div>
                </div>

                <ul className="mt-7 flex-1 space-y-3">
                  {data.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm leading-6">
                      <Check className={`mt-1 h-4 w-4 shrink-0 ${plan.popular ? "text-gold-300" : "text-sage-600"}`} />
                      <span className={plan.popular ? "text-brand-50/95" : "text-ink-700"}>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/${lang}/checkout/${plan.key}?currency=${currency}`}
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition-all ${
                    plan.popular
                      ? "bg-gradient-to-r from-gold-400 to-gold-500 text-white shadow-lg hover:from-gold-500 hover:to-gold-600"
                      : "bg-brand-600 text-white shadow-md hover:bg-brand-700"
                  }`}
                >
                  {dict.pricing.choose} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Scope Estimator */}
      <section id="estimator" className="mx-auto max-w-7xl scroll-mt-28 px-5 pb-16 lg:px-8">
        <ScopeEstimator lang={lang} dict={dict} currency={currency} />
      </section>

      {/* Detailed Comparison Matrix */}
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="section-title">{dict.pricing.comparison.title}</h2>
          <p className="mt-2 text-ink-700">{dict.pricing.comparison.subtitle}</p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-sand-300/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-sand-200 bg-brand-950 text-white">
                <tr>
                  <th className="px-5 py-4 text-start text-xs font-bold uppercase tracking-wider text-brand-100">
                    {dict.pricing.comparison.featureCol}
                  </th>
                  <th className="px-4 py-4 text-center text-sm font-bold">{dict.pricing.plans.launch.name}</th>
                  <th className="bg-brand-800 px-4 py-4 text-center text-sm font-bold text-gold-300">
                    {dict.pricing.plans.growth.name} ★
                  </th>
                  <th className="px-4 py-4 text-center text-sm font-bold">{dict.pricing.plans.scale.name}</th>
                  <th className="px-4 py-4 text-center text-sm font-bold text-amethyst-200">
                    {dict.pricing.plans.enterprise.name}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200">
                {dict.pricing.comparison.rows.map((row) => (
                  <tr key={row.label} className="hover:bg-sand-50/70">
                    <td className="px-5 py-4 text-sm font-semibold text-ink-900">{row.label}</td>
                    {row.values.map((val, idx) => (
                      <td
                        key={idx}
                        className={`px-4 py-4 text-center text-sm ${idx === 1 ? "bg-brand-50/40 font-semibold text-brand-900" : "text-ink-700"}`}
                      >
                        {val === true ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sage-100 text-sage-700">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : val === false ? (
                          <span className="text-sand-400">—</span>
                        ) : (
                          val
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
