"use client";

import { usePathname, useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { localeNames, locales, isLocale, type Locale } from "@/i18n/config";

export function LanguageSwitcher({ current, label }: { current: Locale; label: string }) {
  const pathname = usePathname();
  const router = useRouter();

  function switchTo(next: string) {
    if (!isLocale(next) || next === current) return;
    const rest = pathname.split("/").slice(2).join("/");
    document.cookie = `st_lang=${next}; path=/; max-age=31536000; samesite=lax`;
    router.push(`/${next}${rest ? `/${rest}` : ""}`);
  }

  return (
    <label className="relative inline-flex items-center gap-2 rounded-full border border-sand-300 bg-white py-1.5 ps-3 pe-2 text-sm text-ink-700">
      <Globe className="h-4 w-4 text-brand-600" aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <select
        aria-label={label}
        value={current}
        onChange={(e) => switchTo(e.target.value)}
        className="cursor-pointer appearance-none bg-transparent pe-4 font-medium text-ink-900 focus:outline-none"
      >
        {locales.map((l) => (
          <option key={l} value={l}>
            {localeNames[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
