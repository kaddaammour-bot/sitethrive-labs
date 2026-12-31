import { notFound } from "next/navigation";
import { CheckCircle2, Mail, MapPin, Phone, Clock, AlertTriangle, Sparkles } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { PageHero } from "@/components/page-hero";
import { SubmitButton } from "@/components/submit-button";
import { submitContact } from "./actions";

export const metadata = { title: "Contact" };

const channelColors = [
  "bg-brand-50 text-brand-700",
  "bg-sage-50 text-sage-700",
  "bg-cobalt-50 text-cobalt-700",
  "bg-gold-50 text-gold-600",
];

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);
  const sp = await searchParams;

  const info = [
    { icon: Mail, label: t.contact.emailLabel, value: "hello@sitethrive-labs.com", ltr: true },
    { icon: Phone, label: t.contact.phoneLabel, value: "+966 11 000 0000", ltr: true },
    { icon: MapPin, label: t.contact.addressLabel, value: t.contact.address, ltr: false },
    { icon: Clock, label: t.contact.hoursLabel, value: t.contact.hours, ltr: false },
  ];

  return (
    <>
      <PageHero title={t.contact.title} subtitle={t.contact.subtitle}>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-4 py-2 text-xs font-bold text-brand-800 shadow-xs">
          <Sparkles className="h-3.5 w-3.5 text-gold-500" /> {t.contact.responseBadge}
        </div>
      </PageHero>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[0.9fr_1.35fr] lg:px-8">
        <aside className="space-y-4">
          <h2 className="text-xl font-extrabold text-ink-900">{t.contact.infoTitle}</h2>
          {info.map((item, idx) => (
            <div key={item.label} className="card flex items-start gap-4 !p-5 transition hover:border-brand-300">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${channelColors[idx]}`}>
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-xs font-semibold text-ink-500">{item.label}</div>
                <div className="mt-1 font-bold text-ink-900" dir={item.ltr ? "ltr" : undefined}>
                  {item.value}
                </div>
              </div>
            </div>
          ))}
        </aside>

        <div className="card-elevated !p-8 md:!p-10">
          {sp.sent ? (
            <div className="py-12 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage-100 text-sage-700">
                <CheckCircle2 className="h-9 w-9" />
              </span>
              <h2 className="mt-5 text-2xl font-extrabold text-ink-900">{t.contact.sentTitle}</h2>
              <p className="mx-auto mt-3 max-w-md leading-7 text-ink-700">{t.contact.sentDesc}</p>
            </div>
          ) : (
            <form action={submitContact} className="grid gap-5 md:grid-cols-2">
              <input type="hidden" name="lang" value={l} />
              {sp.error && (
                <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-600 md:col-span-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {t.checkout.invalid}
                </div>
              )}
              <div>
                <label className="label" htmlFor="fullName">{t.contact.fullName} *</label>
                <input id="fullName" name="fullName" required className="input" />
              </div>
              <div>
                <label className="label" htmlFor="email">{t.contact.email} *</label>
                <input id="email" name="email" type="email" required dir="ltr" className="input" />
              </div>
              <div>
                <label className="label" htmlFor="phone">{t.contact.phone}</label>
                <input id="phone" name="phone" type="tel" dir="ltr" className="input" />
              </div>
              <div>
                <label className="label" htmlFor="company">{t.contact.company}</label>
                <input id="company" name="company" className="input" />
              </div>
              <div>
                <label className="label" htmlFor="service">{t.contact.service}</label>
                <select id="service" name="service" className="select-styled" defaultValue="">
                  <option value="">—</option>
                  {t.services.items.map((s) => (
                    <option key={s.key} value={s.key}>{s.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="budget">{t.contact.budget}</label>
                <select id="budget" name="budget" className="select-styled" defaultValue="">
                  <option value="">—</option>
                  <option value="lt_2k">{t.contact.budgets.lt_2k}</option>
                  <option value="2k_5k">{t.contact.budgets["2k_5k"]}</option>
                  <option value="5k_10k">{t.contact.budgets["5k_10k"]}</option>
                  <option value="10k_plus">{t.contact.budgets["10k_plus"]}</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="label" htmlFor="message">{t.contact.message}</label>
                <textarea id="message" name="message" rows={5} className="input" />
              </div>
              <div className="md:col-span-2">
                <SubmitButton className="btn-primary !px-8 !py-3.5" pendingText="…">
                  {t.contact.submit}
                </SubmitButton>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
