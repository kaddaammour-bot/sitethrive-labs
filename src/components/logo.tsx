import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="st-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1f6f78" />
          <stop offset="1" stopColor="#7cb095" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#st-grad)" />
      <path d="M14 31c0-9 6-15 17-17-1 10-6 17-17 17Z" fill="#fdfcf9" opacity="0.95" />
      <path d="M14 31c4-4 8-7 13-9" stroke="#1f6f78" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <circle cx="33" cy="15" r="2.4" fill="#d4b47a" />
    </svg>
  );
}

export function Logo({ lang, siteName }: { lang: string; siteName: string }) {
  return (
    <Link href={`/${lang}`} className="flex items-center gap-2.5" aria-label={siteName}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-base font-bold tracking-tight text-brand-900">SiteThrive</span>
        <span className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-sage-600">Labs</span>
      </span>
    </Link>
  );
}
