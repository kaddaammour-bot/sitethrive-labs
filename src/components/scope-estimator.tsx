"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Check, Clock, Sparkles } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import {
  convertCents,
  currencies,
  estimatorAddons,
  purchasablePlans,
  type Currency,
  type EstimatorAddonKey,
  type PlanKey,
} from "@/lib/plans";
import { formatMoney } from "@/lib/format";

export function ScopeEstimator({
  lang,
  dict,
  currency: initialCurrency = "USD",
}: {
  lang: Locale;
  dict: Dict;
  currency?: Currency;
}) {
  const e = dict.pricing.estimator;
  const [basePlan, setBasePlan] = useState<PlanKey>("growth");
  const [pages, setPages] = useState<number>(10);
  const [selectedAddons, setSelectedAddons] = useState<EstimatorAddonKey[]>(["seo"]);
  const [currency, setCurrency] = useState<Currency>(initialCurrency);

  function toggleAddon(key: EstimatorAddonKey) {
    setSelectedAddons((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  const calculation = useMemo(() => {
    const planObj = purchasablePlans.find((p) => p.key === basePlan) ?? purchasablePlans[1];
    const extraPages = Math.max(0, pages - planObj.pages);
    const pagesCost = extraPages * 14000; // $140 per extra page
    let totalUsd = planObj.priceCents + pagesCost;
    let days = basePlan === "launch" ? 14 : basePlan === "growth" ? 28 : 42;

    for (const a of estimatorAddons) {
      if (selectedAddons.includes(a.key)) {
        totalUsd += a.priceUsd;
        days += a.days;
      }
    }

    return {
      totalCents: convertCents(totalUsd, currency),
      baseCents: convertCents(planObj.priceCents, currency),
      pagesCents: convertCents(pagesCost, currency),
      days: Math.max(10, days),
      recommendedPlan: pages > 18 || selectedAddons.includes("ecommerce") ? "scale" : basePlan,
    };
  }, [basePlan, pages, selectedAddons, currency]);

  return (
    <div className="card-elevated overflow-hidden !p-0">
      <div className="border-b border-sand-200 bg-gradient-to-r from-brand-900 via-brand-800 to-brand-900 px-7 py-6 text-white md:px-9">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gold-300">
              <Calculator className="h-3.5 w-3.5" /> {e.eyebrow}
            </span>
            <h3 className="mt-3 text-xl font-bold md:text-2xl">{e.title}</h3>
            <p className="mt-1.5 max-w-2xl text-sm text-brand-100/80">{e.subtitle}</p>
          </div>
          <div className="inline-flex rounded-full border border-white/15 bg-white/10 p-1">
            {currencies.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                  currency === c ? "bg-gold-400 text-brand-950" : "text-brand-100 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-8 p-7 lg:grid-cols-[1.35fr_1fr] md:p-9">
        <div className="space-y-7">
          {/* Base plan selector */}
          <div>
            <div className="mb-3 text-sm font-bold text-ink-900">{e.basePlan}</div>
            <div className="grid gap-3 sm:grid-cols-3">
              {purchasablePlans.map((p) => {
                const active = basePlan === p.key;
                const copy = dict.pricing.plans[p.key];
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => {
                      setBasePlan(p.key);
                      setPages(p.pages);
                    }}
                    className={`cursor-pointer rounded-2xl border p-4 text-start transition-all ${
                      active
                        ? "border-brand-500 bg-brand-50/80 ring-4 ring-brand-100"
                        : "border-sand-300 bg-white hover:border-brand-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-ink-900">{copy.name}</span>
                      {active && <Check className="h-4 w-4 text-brand-600" />}
                    </div>
                    <div className="mt-1 text-xs text-ink-500">{copy.subtitle}</div>
                    <div className="mt-2 text-sm font-extrabold text-brand-700">
                      {formatMoney(convertCents(p.priceCents, currency), lang, currency)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pages range slider */}
          <div className="rounded-2xl border border-sand-200 bg-sand-50/80 p-5">
            <div className="flex items-center justify-between">
              <label htmlFor="scope-pages" className="text-sm font-bold text-ink-900">
                {e.pagesLabel}
              </label>
              <span className="rounded-full bg-brand-700 px-3 py-0.5 text-xs font-bold text-white">
                {pages}
              </span>
            </div>
            <input
              id="scope-pages"
              type="range"
              min={4}
              max={30}
              step={1}
              value={pages}
              onChange={(ev) => setPages(Number(ev.target.value))}
              className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-sand-200 accent-brand-600"
            />
            <div className="mt-2 flex justify-between text-[11px] font-medium text-ink-500">
              <span>4</span>
              <span>12</span>
              <span>20</span>
              <span>30</span>
            </div>
          </div>

          {/* Interactive Add-ons */}
          <div>
            <div className="mb-3 text-sm font-bold text-ink-900">{e.addonsTitle}</div>
            <div className="grid gap-3 sm:grid-cols-2">
              {estimatorAddons.map((addon) => {
                const checked = selectedAddons.includes(addon.key);
                return (
                  <button
                    key={addon.key}
                    type="button"
                    onClick={() => toggleAddon(addon.key)}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-start transition-all ${
                      checked
                        ? "border-sage-500 bg-sage-50/80 text-ink-900 shadow-xs"
                        : "border-sand-300 bg-white text-ink-700 hover:border-brand-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          checked ? "border-sage-600 bg-sage-600 text-white" : "border-sand-400 bg-white"
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span className="text-xs font-semibold">{e.addons[addon.key]}</span>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-brand-700" dir="ltr">
                      +{formatMoney(convertCents(addon.priceUsd, currency), lang, currency)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Estimate Summary Panel */}
        <div className="flex flex-col justify-between rounded-[1.75rem] bg-gradient-to-b from-sand-100 to-sand-50 p-6 ring-1 ring-sand-300/80">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800">
              <Sparkles className="h-3.5 w-3.5 text-gold-500" />
              {e.recommended}: {dict.pricing.plans[calculation.recommendedPlan].name}
            </div>

            <div className="mt-6">
              <div className="text-xs font-semibold text-ink-500">{e.estimateTotal}</div>
              <div className="mt-1 text-4xl font-extrabold tracking-tight text-brand-900">
                {formatMoney(calculation.totalCents, lang, currency)}
              </div>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 shadow-xs">
                <Clock className="h-3.5 w-3.5 text-sage-600" />
                {e.estimatedTime}: <strong className="text-ink-900">{calculation.days} {e.daysUnit}</strong>
              </div>
            </div>

            <dl className="mt-6 space-y-2.5 border-t border-sand-300/70 pt-5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-ink-600">{dict.pricing.plans[basePlan].name}</dt>
                <dd className="font-semibold text-ink-900">{formatMoney(calculation.baseCents, lang, currency)}</dd>
              </div>
              {calculation.pagesCents > 0 && (
                <div className="flex items-center justify-between">
                  <dt className="text-ink-600">+{pages} {e.pagesLabel}</dt>
                  <dd className="font-semibold text-ink-900">{formatMoney(calculation.pagesCents, lang, currency)}</dd>
                </div>
              )}
              {selectedAddons.map((k) => {
                const a = estimatorAddons.find((x) => x.key === k);
                if (!a) return null;
                return (
                  <div key={k} className="flex items-center justify-between text-xs">
                    <dt className="text-ink-600">{e.addons[k]}</dt>
                    <dd className="font-semibold text-sage-700">+{formatMoney(convertCents(a.priceUsd, currency), lang, currency)}</dd>
                  </div>
                );
              })}
            </dl>
          </div>

          <div className="mt-7 space-y-2.5">
            <Link href={`/${lang}/checkout/${calculation.recommendedPlan}`} className="btn-primary w-full">
              {e.proceedCheckout} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link href={`/${lang}/contact`} className="btn-outline w-full">
              {e.requestCustom}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
