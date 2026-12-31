import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Clock, Sparkles } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { PageHero } from "@/components/page-hero";
import { ServiceIcon, serviceColors } from "@/components/service-icon";

export const metadata = { title: "Services" };

export default async function ServicesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);

  return (
    <>
      <PageHero eyebrow={t.nav.services} title={t.services.title} subtitle={t.services.subtitle}>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={`/${l}/pricing`} className="btn-primary">
            {t.home.ctaSecondary} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
          <Link href={`/${l}/contact`} className="btn-outline">
            {t.home.ctaPrimary}
          </Link>
        </div>
      </PageHero>

      <section className="mx-auto max-w-7xl space-y-7 px-5 py-16 lg:px-8">
        {t.services.items.map((s, i) => {
          const c = serviceColors[s.key] ?? serviceColors.web;
          return (
            <article
              id={s.key}
              key={s.key}
              className={`card scroll-mt-28 grid gap-8 p-7 transition-all duration-300 hover:shadow-xl md:grid-cols-[auto_1fr_auto] md:items-center md:p-10 ${c.border}`}
            >
              <div className="flex flex-row items-center gap-4 md:flex-col md:items-start">
                <span className={`flex h-16 w-16 items-center justify-center rounded-3xl text-white shadow-lg ${c.bg}`}>
                  <ServiceIcon name={s.key} className="h-7 w-7" />
                </span>
                <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-extrabold text-ink-600">
                  0{i + 1}
                </span>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${c.soft} ${c.text}`}>
                    <Sparkles className="h-3.5 w-3.5" /> {t.services.startingFrom}: <span dir="ltr">{s.startingPrice}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-ink-600">
                    <Clock className="h-3.5 w-3.5" /> {t.services.typicalTimeline}: {s.timeline}
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-extrabold text-ink-900">{s.title}</h2>
                <p className="mt-2.5 max-w-2xl leading-8 text-ink-700">{s.desc}</p>

                <ul className="mt-5 grid gap-2.5 sm:grid-cols-3">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm text-ink-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage-600" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-2.5">
                <Link href={`/${l}/contact`} className="btn-primary whitespace-nowrap">
                  {t.services.discussService} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
                <Link href={`/${l}/pricing`} className="btn-outline whitespace-nowrap">
                  {t.nav.pricing}
                </Link>
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}
