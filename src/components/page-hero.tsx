import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <section className="bg-mesh-trust relative overflow-hidden border-b border-sand-200/80">
      <div className="bg-architect-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -top-24 end-0 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 start-12 h-72 w-72 rounded-full bg-gold-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-22">
        {eyebrow && (
          <span className="eyebrow">
            <span className="h-2 w-2 rounded-full bg-sage-500" />
            {eyebrow}
          </span>
        )}
        <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.15] tracking-tight text-ink-900 md:text-5xl">
          {title}
        </h1>
        {subtitle && <p className="mt-5 max-w-2xl text-lg leading-8 text-ink-700">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
