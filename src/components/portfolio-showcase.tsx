"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Sparkles, TrendingUp, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";

const imageByKey: Record<string, string> = {
  nour: "/images/work-nour.jpg",
  flora: "/images/work-flora.jpg",
  atlas: "/images/work-atlas.jpg",
};

const accentByKey: Record<string, { badge: string; border: string; glow: string }> = {
  nour: {
    badge: "bg-brand-50 text-brand-700 border-brand-200",
    border: "hover:border-brand-300",
    glow: "from-brand-600/20 to-cobalt-500/10",
  },
  flora: {
    badge: "bg-sage-50 text-sage-700 border-sage-200",
    border: "hover:border-sage-300",
    glow: "from-sage-500/20 to-gold-400/10",
  },
  atlas: {
    badge: "bg-amethyst-50 text-amethyst-600 border-amethyst-200",
    border: "hover:border-amethyst-200",
    glow: "from-amethyst-500/20 to-gold-400/10",
  },
};

type Item = Dict["home"]["portfolio"]["items"][number];

export function PortfolioShowcase({ lang, dict }: { lang: Locale; dict: Dict }) {
  const p = dict.home.portfolio;
  const [filter, setFilter] = useState<"all" | "web" | "ecommerce" | "branding">("all");
  const [selected, setSelected] = useState<Item | null>(null);

  const filters = [
    { key: "all" as const, label: p.filters.all },
    { key: "web" as const, label: p.filters.web },
    { key: "ecommerce" as const, label: p.filters.ecommerce },
    { key: "branding" as const, label: p.filters.branding },
  ];

  const items = filter === "all" ? p.items : p.items.filter((i) => i.category === filter);

  return (
    <section id="portfolio" className="relative mx-auto max-w-7xl px-5 py-20 lg:px-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5" /> {p.eyebrow}
          </span>
          <h2 className="section-title mt-4">{p.title}</h2>
          <p className="mt-3 text-lg text-ink-700">{p.subtitle}</p>
        </div>

        {/* Interactive Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all ${
                filter === f.key
                  ? "bg-brand-700 text-white shadow-[0_8px_20px_-8px_rgba(18,81,91,0.65)]"
                  : "border border-sand-300 bg-white text-ink-700 hover:border-brand-300 hover:text-brand-700"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-7 md:grid-cols-3">
        {items.map((item) => {
          const accent = accentByKey[item.key] ?? accentByKey.nour;
          return (
            <article
              key={item.key}
              className={`group flex flex-col overflow-hidden rounded-[2rem] border border-sand-300/80 bg-white shadow-[0_18px_40px_-28px_rgba(15,35,41,0.2)] transition-all duration-300 hover:-translate-y-1.5 ${accent.border}`}
            >
              <div className="relative aspect-[16/11] overflow-hidden bg-brand-950">
                <Image
                  src={imageByKey[item.key] ?? "/images/hero.jpg"}
                  alt={item.title}
                  fill
                  sizes="(min-width: 768px) 33vw, 92vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${accent.glow} mix-blend-multiply`} />
                <div className="absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-full bg-brand-950/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                  <TrendingUp className="h-3.5 w-3.5 text-sage-300" />
                  {item.metric}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${accent.badge}`}>
                    {p.filters[item.category as keyof typeof p.filters] ?? item.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-ink-500">
                    <Clock className="h-3.5 w-3.5" /> {item.timeline}
                  </span>
                </div>

                <p className="mt-3 text-xs font-semibold text-brand-600">{item.client}</p>
                <h3 className="mt-1 text-lg font-bold leading-snug text-ink-900">{item.title}</h3>
                <p className="mt-2.5 flex-1 text-sm leading-7 text-ink-700">{item.summary}</p>

                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  className="mt-6 inline-flex cursor-pointer items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-950"
                >
                  {p.viewProject} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Case Study Quick-View Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/65 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-sand-300 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-brand-950">
              <Image
                src={imageByKey[selected.key] ?? "/images/hero.jpg"}
                alt={selected.title}
                fill
                sizes="680px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={dict.common.close}
                className="absolute end-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-brand-950/80 text-white backdrop-blur transition hover:bg-brand-900"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-4 start-4 inline-flex items-center gap-2 rounded-full bg-sage-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg">
                <TrendingUp className="h-3.5 w-3.5" /> {selected.metric}
              </div>
            </div>

            <div className="p-7 md:p-8">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-600">{selected.client}</div>
              <h3 className="mt-1.5 text-2xl font-extrabold text-ink-900">{selected.title}</h3>
              <p className="mt-3 leading-8 text-ink-700">{selected.summary}</p>

              <div className="mt-6 grid gap-4 rounded-2xl bg-sand-50 p-5 sm:grid-cols-2">
                <div>
                  <div className="text-xs font-semibold text-ink-500">{p.timeline}</div>
                  <div className="mt-1 text-base font-bold text-ink-900">{selected.timeline}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-ink-500">{p.impact}</div>
                  <div className="mt-1 text-base font-bold text-sage-700">{selected.metric}</div>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-sm font-bold text-ink-900">{p.deliverables}</h4>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {selected.deliverables.map((d) => (
                    <li key={d} className="flex items-center gap-2 text-sm text-ink-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-600" /> {d}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-sand-200 pt-6">
                <button type="button" onClick={() => setSelected(null)} className="btn-ghost cursor-pointer">
                  {dict.common.close}
                </button>
                <Link href={`/${lang}/pricing`} className="btn-primary">
                  {p.startSimilar} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
