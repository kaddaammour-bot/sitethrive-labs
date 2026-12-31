"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Target,
  Building2,
  CheckSquare,
  FileSignature,
  CreditCard,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavIcon = "overview" | "crm" | "clients" | "tasks" | "contracts" | "orders" | "employees";

const icons: Record<NavIcon, LucideIcon> = {
  overview: LayoutDashboard,
  crm: Target,
  clients: Building2,
  tasks: CheckSquare,
  contracts: FileSignature,
  orders: CreditCard,
  employees: Users,
};

export type NavItem = {
  href: string;
  label: string;
  icon: NavIcon;
  badge?: number;
  badgeTone?: "gold" | "teal" | "rose";
};

export function DashNav({ items, variant }: { items: NavItem[]; variant: "side" | "bar" }) {
  const pathname = usePathname();

  if (variant === "bar") {
    return (
      <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Dashboard">
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = icons[item.icon];
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                active ? "bg-brand-700 text-white shadow-xs" : "bg-white text-ink-700 ring-1 ring-sand-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
              {item.badge ? (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active ? "bg-white/20 text-white" : "bg-brand-50 text-brand-700"
                  }`}
                >
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="flex flex-col gap-1.5" aria-label="Dashboard">
      {items.map((item) => {
        const active = pathname === item.href;
        const Icon = icons[item.icon];
        const badgeClass =
          item.badgeTone === "rose"
            ? "bg-rose-500 text-white"
            : item.badgeTone === "gold"
              ? "bg-gold-400 text-brand-950"
              : "bg-white/15 text-brand-100";

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
              active
                ? "bg-gradient-to-r from-brand-700/90 to-brand-800/80 text-white shadow-md ring-1 ring-white/15"
                : "text-brand-100/75 hover:bg-white/8 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-3 truncate">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                  active
                    ? "bg-gold-400/20 text-gold-300"
                    : "bg-white/6 text-brand-200 group-hover:bg-white/10 group-hover:text-gold-300"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge ? (
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${badgeClass}`}>
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
