"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ShieldCheck, ArrowRight } from "lucide-react";
import { isLocale, localeNames, locales, type Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { Logo } from "./logo";

export function SiteHeader({ lang, dict }: { lang: Locale; dict: Dict }) {
  const pathname = usePathname();
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(scrollTop > 14);
      setProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function switchLocale(next: Locale) {
    if (next === lang) return;
    const rest = pathname.split("/").slice(2).join("/");
    router.push(`/${next}${rest ? `/${rest}` : ""}`);
  }

  const links = [
    { href: `/${lang}`, label: dict.nav.home, exact: true },
    { href: `/${lang}/services`, label: dict.nav.services },
    { href: `/${lang}/pricing`, label: dict.nav.pricing },
    { href: `/${lang}/about`, label: dict.nav.about },
    { href: `/${lang}/contact`, label: dict.nav.contact },
  ];

  return (
    <header
      className={`no-print sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-sand-300/80 bg-sand-50/92 shadow-[0_10px_30px_-18px_rgba(12,49,56,0.22)] backdrop-blur-xl"
          : "border-b border-transparent bg-sand-50/75 backdrop-blur-md"
      }`}
    >
      {/* Subtle multi-hue scroll progress bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-sand-200/40">
        <div
          className="h-full bg-gradient-to-r from-brand-500 via-sage-500 to-gold-400 transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
        <Logo lang={lang} siteName={dict.meta.siteName} />

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 rounded-full border border-sand-300/70 bg-white/75 p-1.5 shadow-xs lg:flex" aria-label="Main">
          {links.map((l) => {
            const active = l.exact ? pathname === l.href : pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? "bg-brand-600 text-white shadow-[0_6px_16px_-6px_rgba(22,101,113,0.65)]"
                    : "text-ink-700 hover:bg-brand-50 hover:text-brand-800"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Quick Language Pill Switcher */}
          <div
            className="hidden items-center rounded-full border border-sand-300/80 bg-white/90 p-1 shadow-xs sm:inline-flex"
            role="group"
            aria-label={dict.nav.language}
          >
            {locales.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => switchLocale(loc)}
                title={localeNames[loc]}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide transition ${
                  loc === lang
                    ? "bg-brand-900 text-white shadow-xs"
                    : "text-ink-500 hover:text-brand-700"
                }`}
              >
                {loc}
              </button>
            ))}
          </div>

          <Link
            href={`/${lang}/login`}
            className="hidden items-center gap-1.5 rounded-full border border-brand-200/80 bg-brand-50/70 px-3.5 py-2 text-xs font-semibold text-brand-800 transition hover:border-brand-400 hover:bg-brand-100/70 xl:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-sage-600" />
            {dict.nav.login}
          </Link>

          <Link href={`/${lang}/pricing`} className="btn-primary hidden !px-5 !py-2.5 sm:inline-flex">
            {dict.nav.startProject}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={dict.nav.openMenu}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-sand-300 bg-white text-brand-800 shadow-xs lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="border-t border-sand-300/70 bg-white/98 px-5 pb-6 pt-4 shadow-xl backdrop-blur-xl lg:hidden">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-500">{dict.nav.language}</span>
            <div className="inline-flex rounded-full border border-sand-300 bg-sand-50 p-1">
              {locales.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => {
                    switchLocale(loc);
                    setMobileOpen(false);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                    isLocale(loc) && loc === lang ? "bg-brand-700 text-white" : "text-ink-600"
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            {links.map((l) => {
              const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    active ? "bg-brand-50 text-brand-700" : "text-ink-700 hover:bg-sand-100"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            <Link
              href={`/${lang}/login`}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              <ShieldCheck className="h-4 w-4 text-sage-600" />
              {dict.nav.login}
            </Link>
          </div>
          <Link
            href={`/${lang}/pricing`}
            onClick={() => setMobileOpen(false)}
            className="btn-primary mt-4 w-full"
          >
            {dict.nav.startProject} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      )}
    </header>
  );
}
