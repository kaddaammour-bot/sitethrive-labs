import { notFound } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { PageHero } from "@/components/page-hero";
import { PricingInteractive } from "@/components/pricing-controls";

export const metadata = { title: "Pricing & Offers" };

export default async function PricingPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);

  return (
    <>
      <PageHero eyebrow={t.nav.pricing} title={t.pricing.title} subtitle={t.pricing.subtitle} />

      <PricingInteractive lang={l} dict={t} />

      <section className="mx-auto max-w-4xl px-5 py-16 lg:px-8">
        <h2 className="section-title text-center">{t.pricing.faqTitle}</h2>
        <div className="mt-10 space-y-4">
          {t.pricing.faq.map((item) => (
            <details key={item.q} className="group card overflow-hidden !p-0 transition hover:border-brand-300">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-bold text-ink-900">
                {item.q}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition group-open:rotate-180 group-open:bg-brand-600 group-open:text-white">
                  <ChevronDown className="h-4 w-4" />
                </span>
              </summary>
              <p className="border-t border-sand-200 px-6 pb-6 pt-4 leading-7 text-ink-700">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
