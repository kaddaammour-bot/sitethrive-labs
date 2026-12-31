import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Calculator,
  Check,
  Code2,
  Compass,
  Gauge,
  Handshake,
  Lock,
  PenTool,
  Quote,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { ServiceIcon, serviceColors } from "@/components/service-icon";
import { PortfolioShowcase } from "@/components/portfolio-showcase";

const whyIcons = [ShieldCheck, Lock, Gauge, Handshake];
const whyColors = [
  "bg-brand-50 text-brand-700 border-brand-200/70",
  "bg-sage-50 text-sage-700 border-sage-200/70",
  "bg-cobalt-50 text-cobalt-700 border-cobalt-200/70",
  "bg-gold-50 text-gold-600 border-gold-200/70",
];
const stepIcons = [Compass, PenTool, Code2, Rocket];
const stepColors = [
  "bg-brand-600 text-white",
  "bg-amethyst-600 text-white",
  "bg-cobalt-600 text-white",
  "bg-sage-600 text-white",
];
const trustStatColors = ["text-brand-700", "text-sage-700", "text-cobalt-700", "text-gold-600"];

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);
  const arrowIcon = <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />;

  return (
    <>
      {/* Architectural Hero with Multi-Hue Trust Composition */}
      <section className="bg-mesh-trust relative overflow-hidden border-b border-sand-200/70">
        <div className="bg-architect-grid pointer-events-none absolute inset-0 opacity-65" />
        <div className="pointer-events-none absolute -start-24 top-16 h-96 w-96 rounded-full bg-brand-300/25 blur-3xl" />
        <div className="pointer-events-none absolute end-0 top-8 h-80 w-80 rounded-full bg-sage-300/25 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:py-22">
          {/* Left Editorial Column */}
          <div className="animate-fade-up">
            <span className="eyebrow">
              <span className="h-2 w-2 rounded-full bg-sage-500 ring-4 ring-sage-200" />
              {t.home.badge}
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.14] tracking-tight text-ink-900 md:text-5xl lg:text-[3.4rem]">
              {t.home.heroTitle}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-8 text-ink-700 md:text-lg">
              {t.home.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={`/${l}/pricing`} className="btn-primary !px-7 !py-3.5">
                {t.home.ctaSecondary} {arrowIcon}
              </Link>
              <Link href={`/${l}/contact`} className="btn-outline !px-6 !py-3.5">
                {t.home.ctaPrimary}
              </Link>
              <Link
                href={`/${l}/pricing#estimator`}
                className="inline-flex items-center gap-2 rounded-full bg-gold-50 px-4 py-2.5 text-xs font-bold text-gold-600 ring-1 ring-gold-200 transition hover:bg-gold-100"
              >
                <Calculator className="h-3.5 w-3.5" /> {t.home.ctaEstimate}
              </Link>
            </div>

            {/* Trust Metrics Ribbon */}
            <div className="mt-11 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {t.home.trust.map((s, idx) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-sand-300/80 bg-white/85 px-4 py-3.5 shadow-xs backdrop-blur"
                >
                  <div className={`text-2xl font-extrabold tracking-tight ${trustStatColors[idx]}`}>
                    {s.value}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-ink-500">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Layered Focal Studio + Live Telemetry Bento */}
          <div className="relative">
            <div className="relative rounded-[2.25rem] border border-brand-200/70 bg-gradient-to-br from-brand-900 via-brand-800 to-sage-700 p-3 shadow-[0_38px_80px_-28px_rgba(8,30,35,0.52)]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem]">
                <Image
                  src="/images/hero.jpg"
                  alt="SiteThrive Labs Digital Studio"
                  fill
                  priority
                  sizes="(min-width: 1024px) 44vw, 92vw"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/75 via-brand-950/15 to-transparent" />

                {/* Top Floating Availability Pill */}
                <div className="absolute start-4 top-4 inline-flex items-center gap-2 rounded-full bg-brand-950/80 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-sage-400" />
                  {t.home.heroCard.status}
                </div>

                {/* Bottom Inside Telemetry Strip */}
                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-brand-950/82 p-4 text-white backdrop-blur-md">
                  <div className="flex items-center justify-between text-xs font-semibold text-brand-100/90">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-gold-300" />
                      {t.home.heroCard.liveTitle}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-sage-500/25 px-2.5 py-0.5 text-[11px] font-bold text-sage-200">
                      <ShieldCheck className="h-3 w-3" /> {t.home.heroCard.verified}
                    </span>
                  </div>

                  <div className="mt-3.5 grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl bg-white/8 px-3 py-2">
                      <div className="text-[11px] text-brand-200/80">{t.home.heroCard.speed}</div>
                      <div className="mt-0.5 text-base font-extrabold text-sage-300" dir="ltr">99 / 100</div>
                    </div>
                    <div className="rounded-xl bg-white/8 px-3 py-2">
                      <div className="text-[11px] text-brand-200/80">{t.home.heroCard.conversion}</div>
                      <div className="mt-0.5 inline-flex items-center gap-1 text-base font-extrabold text-gold-300" dir="ltr">
                        <TrendingUp className="h-3.5 w-3.5" /> +68%
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/8 px-3 py-2">
                      <div className="text-[11px] text-brand-200/80">{t.home.heroCard.security}</div>
                      <div className="mt-0.5 text-base font-extrabold text-brand-200" dir="ltr">256-bit</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Accent Metric Badge */}
            <div className="animate-float-slow absolute -bottom-5 -start-3 hidden items-center gap-3 rounded-2xl border border-gold-200 bg-white px-4 py-3 shadow-xl sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-100 text-gold-600">
                <TrendingUp className="h-5 w-5" />
              </span>
              <div>
                <div className="text-xs font-bold text-ink-900">Launch · Growth · Scale</div>
                <div className="text-[11px] font-medium text-ink-500">{t.pricing.oneTime}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid with Distinct Multi-Hue Accents */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">{t.nav.services}</span>
            <h2 className="section-title mt-4">{t.home.servicesTitle}</h2>
            <p className="mt-3 text-lg text-ink-700">{t.home.servicesSubtitle}</p>
          </div>
          <Link href={`/${l}/services`} className="btn-outline self-start md:self-auto">
            {t.common.learnMore} {arrowIcon}
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {t.services.items.map((s) => {
            const c = serviceColors[s.key] ?? serviceColors.web;
            return (
              <article
                key={s.key}
                className={`card group flex flex-col transition-all duration-300 hover:-translate-y-1.5 ${c.border}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${c.soft} ${c.text} transition duration-300 group-hover:scale-105`}
                  >
                    <ServiceIcon name={s.key} />
                  </span>
                  <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-bold text-ink-600" dir="ltr">
                    {s.startingPrice}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-bold text-ink-900">{s.title}</h3>
                <p className="mt-2.5 flex-1 text-sm leading-7 text-ink-700">{s.desc}</p>
                <Link
                  href={`/${l}/services#${s.key}`}
                  className={`mt-5 inline-flex items-center gap-2 text-sm font-bold ${c.text}`}
                >
                  {t.common.learnMore} {arrowIcon}
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Portfolio & Case Studies Showcase */}
      <div className="bg-gradient-to-b from-sand-100/70 via-sand-50 to-sand-50">
        <PortfolioShowcase lang={l} dict={t} />
      </div>

      {/* Transparent Process Timeline */}
      <section className="border-y border-sand-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="max-w-2xl">
            <span className="eyebrow">{t.home.processTitle}</span>
            <h2 className="section-title mt-4">{t.home.processTitle}</h2>
            <p className="mt-3 text-lg text-ink-700">{t.home.processSubtitle}</p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {t.home.steps.map((step, i) => {
              const Icon = stepIcons[i];
              return (
                <div
                  key={step.title}
                  className="relative rounded-3xl border border-sand-200 bg-sand-50/75 p-7 transition hover:border-brand-200 hover:bg-white hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-md ${stepColors[i]}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-3xl font-extrabold text-sand-300">0{i + 1}</span>
                  </div>
                  <h3 className="mt-6 text-lg font-bold text-ink-900">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-7 text-ink-700">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <h2 className="section-title max-w-2xl">{t.home.whyTitle}</h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {t.home.whyItems.map((item, i) => {
            const Icon = whyIcons[i];
            return (
              <div
                key={item.title}
                className="flex gap-5 rounded-3xl border border-sand-300/75 bg-white p-7 shadow-xs transition hover:shadow-md"
              >
                <span className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border ${whyColors[i]}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-ink-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-ink-700">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Executive Testimonials Band */}
      <section className="relative overflow-hidden bg-brand-950 py-22 text-white">
        <div className="bg-architect-grid-dark pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -top-24 end-10 h-80 w-80 rounded-full bg-sage-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 start-10 h-80 w-80 rounded-full bg-gold-400/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">{t.home.testimonialsTitle}</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {t.home.testimonials.map((item) => (
              <figure
                key={item.name}
                className="flex flex-col rounded-3xl border border-white/12 bg-white/6 p-8 backdrop-blur-md transition hover:border-gold-400/40 hover:bg-white/9"
              >
                <div className="flex items-center justify-between">
                  <Quote className="h-8 w-8 text-gold-300" aria-hidden="true" />
                  <span className="rounded-full bg-sage-500/20 px-3 py-1 text-xs font-bold text-sage-200">
                    {item.metric}
                  </span>
                </div>
                <blockquote className="mt-5 flex-1 text-base leading-8 text-brand-50/95">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-6 border-t border-white/10 pt-5">
                  <div className="font-bold text-white">{item.name}</div>
                  <div className="mt-1 text-sm text-brand-200/75">{item.role}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* High-Conversion CTA Band */}
      <section className="mx-auto max-w-7xl px-5 pt-20 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 px-8 py-16 text-center text-white shadow-[0_32px_70px_-28px_rgba(8,30,35,0.65)] md:px-16">
          <div className="bg-architect-grid-dark pointer-events-none absolute inset-0 opacity-40" />
          <div className="pointer-events-none absolute -top-24 -end-24 h-80 w-80 rounded-full bg-gold-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -start-24 h-80 w-80 rounded-full bg-sage-400/20 blur-3xl" />

          <h2 className="relative text-3xl font-extrabold tracking-tight md:text-4xl">{t.home.ctaBandTitle}</h2>
          <p className="relative mx-auto mt-4 max-w-2xl text-lg leading-8 text-brand-100/85">{t.home.ctaBandDesc}</p>
          <div className="relative mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link href={`/${l}/pricing`} className="btn-gold !px-8 !py-3.5">
              <Check className="h-4 w-4" /> {t.home.ctaSecondary}
            </Link>
            <Link
              href={`/${l}/contact`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              {t.home.ctaPrimary} {arrowIcon}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
