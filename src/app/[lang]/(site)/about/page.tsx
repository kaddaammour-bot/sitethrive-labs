import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Eye, Heart, ShieldCheck, Sparkles, Target } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { PageHero } from "@/components/page-hero";

export const metadata = { title: "About" };

const valueIcons = [Sparkles, Heart, ShieldCheck];
const valueStyles = [
  "bg-brand-600 text-white",
  "bg-gold-500 text-white",
  "bg-sage-600 text-white",
];

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);

  return (
    <>
      <PageHero eyebrow={t.nav.about} title={t.about.title} subtitle={t.about.subtitle} />

      {/* Story & Studio Photo */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-18 lg:grid-cols-2 lg:px-8">
        <div>
          <span className="eyebrow">{t.about.storyTitle}</span>
          <h2 className="section-title mt-4">{t.about.storyTitle}</h2>
          <p className="mt-5 text-lg leading-9 text-ink-700">{t.about.story}</p>

          <div className="mt-9 grid gap-5 sm:grid-cols-2">
            <div className="rounded-3xl border border-brand-200/70 bg-brand-50/50 p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white">
                <Target className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-bold text-ink-900">{t.about.missionTitle}</h3>
              <p className="mt-2 text-sm leading-7 text-ink-700">{t.about.mission}</p>
            </div>
            <div className="rounded-3xl border border-cobalt-200/70 bg-cobalt-50/60 p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cobalt-600 text-white">
                <Eye className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-bold text-ink-900">{t.about.visionTitle}</h3>
              <p className="mt-2 text-sm leading-7 text-ink-700">{t.about.vision}</p>
            </div>
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-[2.25rem] border border-brand-200/60 p-2.5 shadow-[0_38px_80px_-30px_rgba(8,30,35,0.45)]">
          <div className="relative h-full w-full overflow-hidden rounded-[1.75rem]">
            <Image src="/images/about.jpg" alt="SiteThrive Labs team" fill sizes="(min-width: 1024px) 45vw, 90vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* Values + Timeline Milestones */}
      <section className="border-y border-sand-200 bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 className="section-title">{t.about.valuesTitle}</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {t.about.values.map((v, i) => {
              const Icon = valueIcons[i];
              return (
                <div key={v.title} className="rounded-3xl border border-sand-300/70 bg-sand-50/70 p-8">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-md ${valueStyles[i]}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-6 text-xl font-bold text-ink-900">{v.title}</h3>
                  <p className="mt-3 leading-7 text-ink-700">{v.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Milestones Timeline */}
          <div className="mt-20">
            <h2 className="section-title">{t.about.milestonesTitle}</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {t.about.milestones.map((m, idx) => (
                <div key={m.year} className="rounded-3xl border border-sand-200 bg-sand-50 p-6">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold text-white ${
                      idx === 0 ? "bg-brand-600" : idx === 1 ? "bg-cobalt-600" : idx === 2 ? "bg-amethyst-600" : "bg-sage-600"
                    }`}
                  >
                    {m.year}
                  </span>
                  <h3 className="mt-4 font-bold text-ink-900">{m.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-ink-700">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-sage-700 p-10 text-white md:flex-row md:items-center">
            <div>
              <h3 className="text-2xl font-extrabold">{t.about.teamTitle}</h3>
              <p className="mt-2.5 max-w-2xl text-brand-100/85">{t.about.teamDesc}</p>
            </div>
            <Link href={`/${l}/pricing`} className="btn-gold shrink-0">
              {t.home.ctaSecondary} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
