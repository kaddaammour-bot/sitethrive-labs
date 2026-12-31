import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck, Clock } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { Logo } from "./logo";

export function SiteFooter({ lang, dict }: { lang: Locale; dict: Dict }) {
  const year = new Date().getFullYear();
  return (
    <footer className="no-print relative mt-24 overflow-hidden bg-brand-950 text-brand-100/85">
      <div className="bg-architect-grid-dark pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute -top-28 start-12 h-72 w-72 rounded-full bg-brand-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 end-12 h-72 w-72 rounded-full bg-sage-500/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 pt-14 lg:px-8">
        {/* Trust SLA Strip */}
        <div className="mb-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/5 px-6 py-4 backdrop-blur">
          <div className="flex items-center gap-3 text-sm font-medium text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-500/20 text-sage-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span>{dict.footer.badge}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-brand-200/80">
            <Clock className="h-4 w-4 text-gold-300" />
            <span>hello@sitethrive-labs.com</span>
          </div>
        </div>

        <div className="grid gap-12 pb-14 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-5">
            <div className="[&_.text-brand-900]:text-white [&_.text-sage-600]:text-gold-300">
              <Logo lang={lang} siteName={dict.meta.siteName} />
            </div>
            <p className="max-w-xs text-sm leading-7 text-brand-100/75">{dict.footer.desc}</p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">{dict.footer.quickLinks}</h3>
            <ul className="space-y-3 text-sm">
              <li><Link className="transition hover:text-gold-300" href={`/${lang}/services`}>{dict.nav.services}</Link></li>
              <li><Link className="transition hover:text-gold-300" href={`/${lang}/pricing`}>{dict.nav.pricing}</Link></li>
              <li><Link className="transition hover:text-gold-300" href={`/${lang}/about`}>{dict.nav.about}</Link></li>
              <li><Link className="transition hover:text-gold-300" href={`/${lang}/contact`}>{dict.nav.contact}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">{dict.footer.contactTitle}</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-gold-300" />
                <span dir="ltr">hello@sitethrive-labs.com</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-gold-300" />
                <span dir="ltr">+966 11 000 0000</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-gold-300" />
                <span>{dict.footer.address}</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-white">{dict.footer.legal}</h3>
            <ul className="space-y-3 text-sm">
              <li><Link className="transition hover:text-gold-300" href={`/${lang}/contact`}>{dict.footer.privacy}</Link></li>
              <li><Link className="transition hover:text-gold-300" href={`/${lang}/contact`}>{dict.footer.terms}</Link></li>
              <li>
                <Link
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
                  href={`/${lang}/login`}
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-sage-300" />
                  {dict.nav.login}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-brand-100/60 md:flex-row lg:px-8">
          <span>© {year} SiteThrive Labs — {dict.footer.rights}</span>
          <span>{dict.meta.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
