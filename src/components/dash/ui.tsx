import type { ReactNode } from "react";
import { Plus, Inbox } from "lucide-react";

export type Tone = "green" | "amber" | "blue" | "slate" | "red" | "violet" | "teal";

const tones: Record<Tone, string> = {
  green: "bg-sage-50 text-sage-700 ring-sage-200",
  amber: "bg-gold-50 text-gold-600 ring-gold-200",
  blue: "bg-cobalt-50 text-cobalt-700 ring-cobalt-200",
  teal: "bg-brand-50 text-brand-700 ring-brand-200",
  slate: "bg-sand-100 text-ink-600 ring-sand-300",
  red: "bg-rose-50 text-rose-600 ring-rose-200",
  violet: "bg-amethyst-50 text-amethyst-600 ring-amethyst-200",
};

export function Badge({ label, tone = "slate" }: { label: string; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
      {label}
    </span>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-ink-500">{subtitle}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2.5">{action}</div>}
    </div>
  );
}

export function AddPanel({
  label,
  children,
  defaultOpen = false,
}: {
  label: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details
      open={defaultOpen}
      className="group mb-7 overflow-hidden rounded-3xl border border-brand-200/80 bg-white shadow-xs open:shadow-md"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between bg-gradient-to-r from-brand-50/70 to-sand-50 px-6 py-4 text-sm font-bold text-brand-800 transition hover:from-brand-100/70">
        <span className="inline-flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Plus className="h-4 w-4" />
          </span>
          {label}
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-brand-700 shadow-xs transition group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="border-t border-sand-200 p-6">{children}</div>
    </details>
  );
}

const statAccent = {
  teal: { icon: "bg-brand-50 text-brand-700", bar: "from-brand-500 to-brand-700" },
  sage: { icon: "bg-sage-50 text-sage-700", bar: "from-sage-500 to-sage-700" },
  gold: { icon: "bg-gold-50 text-gold-600", bar: "from-gold-400 to-gold-500" },
  blue: { icon: "bg-cobalt-50 text-cobalt-700", bar: "from-cobalt-500 to-cobalt-700" },
  violet: { icon: "bg-amethyst-50 text-amethyst-600", bar: "from-amethyst-500 to-amethyst-600" },
  ink: { icon: "bg-sand-100 text-ink-700", bar: "from-ink-500 to-ink-700" },
};

export function Stat({
  label,
  value,
  hint,
  icon,
  tone = "teal",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: ReactNode;
  tone?: keyof typeof statAccent;
}) {
  const style = statAccent[tone];
  return (
    <div className="card relative overflow-hidden !p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.bar}`} />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-ink-500">{label}</span>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${style.icon}`}>
          {icon}
        </span>
      </div>
      <div className="mt-3.5 text-2xl font-extrabold tracking-tight text-ink-900 md:text-3xl">{value}</div>
      {hint && <div className="mt-1 text-xs font-medium text-ink-500">{hint}</div>}
    </div>
  );
}

export function TableShell({ children }: { children: ReactNode; empty?: boolean }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-sand-300/80 bg-white shadow-xs">
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-sand-300 bg-white/70 px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sand-100 text-ink-400">
        <Inbox className="h-6 w-6" />
      </span>
      <p className="mt-3 text-sm font-medium text-ink-500">{text}</p>
    </div>
  );
}

export function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
