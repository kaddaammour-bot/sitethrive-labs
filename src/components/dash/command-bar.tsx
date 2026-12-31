"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  X,
  Target,
  Building2,
  CheckSquare,
  FileSignature,
  CreditCard,
  Users,
  ChevronDown,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";

export type SearchRecord = {
  id: string;
  title: string;
  subtitle: string;
  category: "crm" | "clients" | "tasks" | "contracts" | "orders" | "employees";
  href: string;
};

const catIcon = {
  crm: Target,
  clients: Building2,
  tasks: CheckSquare,
  contracts: FileSignature,
  orders: CreditCard,
  employees: Users,
};

const catColor = {
  crm: "bg-brand-50 text-brand-700",
  clients: "bg-sage-50 text-sage-700",
  tasks: "bg-cobalt-50 text-cobalt-700",
  contracts: "bg-amethyst-50 text-amethyst-600",
  orders: "bg-gold-50 text-gold-600",
  employees: "bg-sand-100 text-ink-700",
};

export function DashboardCommandBar({
  lang,
  dict,
  records,
}: {
  lang: Locale;
  dict: Dict;
  records: SearchRecord[];
}) {
  const [openSearch, setOpenSearch] = useState(false);
  const [openQuick, setOpenQuick] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpenSearch((v) => !v);
      } else if (e.key === "Escape") {
        setOpenSearch(false);
        setOpenQuick(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records.slice(0, 12);
    return records
      .filter((r) => r.title.toLowerCase().includes(q) || r.subtitle.toLowerCase().includes(q))
      .slice(0, 14);
  }, [query, records]);

  const quickLinks = [
    { href: `/${lang}/dashboard/crm?new=1`, label: dict.dash.crm.add, icon: Target, color: "text-brand-700" },
    { href: `/${lang}/dashboard/tasks?new=1`, label: dict.dash.tasks.add, icon: CheckSquare, color: "text-cobalt-700" },
    { href: `/${lang}/dashboard/clients?new=1`, label: dict.dash.clients.add, icon: Building2, color: "text-sage-700" },
    { href: `/${lang}/dashboard/contracts?new=1`, label: dict.dash.contracts.add, icon: FileSignature, color: "text-amethyst-600" },
    { href: `/${lang}/dashboard/employees?new=1`, label: dict.dash.employees.add, icon: Users, color: "text-gold-600" },
  ];

  return (
    <>
      <div className="flex items-center gap-2.5">
        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={() => setOpenSearch(true)}
          className="hidden cursor-pointer items-center gap-3 rounded-full border border-sand-300 bg-sand-50/90 px-4 py-2 text-xs font-medium text-ink-500 transition hover:border-brand-300 hover:bg-white hover:text-ink-900 md:inline-flex md:w-64 lg:w-80"
        >
          <Search className="h-4 w-4 shrink-0 text-brand-600" />
          <span className="flex-1 truncate text-start">{dict.dash.quickSearch}</span>
          <kbd className="rounded-md border border-sand-300 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink-500">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => setOpenSearch(true)}
          aria-label={dict.common.search}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-sand-300 bg-white text-brand-700 md:hidden"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Quick Create Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenQuick((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-brand-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{dict.dash.quickActions}</span>
            <ChevronDown className="h-3.5 w-3.5 opacity-80" />
          </button>

          {openQuick && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setOpenQuick(false)} />
              <div className="absolute end-0 top-11 z-40 w-60 rounded-2xl border border-sand-300 bg-white p-2 shadow-xl">
                {quickLinks.map((q) => (
                  <Link
                    key={q.href}
                    href={q.href}
                    onClick={() => setOpenQuick(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-700 transition hover:bg-sand-100"
                  >
                    <q.icon className={`h-4 w-4 shrink-0 ${q.color}`} />
                    <span>{q.label}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Global Command Search Modal */}
      {openSearch && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-brand-950/60 p-4 pt-20 backdrop-blur-sm"
          onClick={() => setOpenSearch(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-sand-300 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-sand-200 px-5 py-4">
              <Search className="h-5 w-5 text-brand-600" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.dash.quickSearch}
                className="flex-1 bg-transparent text-sm font-medium text-ink-900 placeholder:text-ink-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpenSearch(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-sand-100 text-ink-600 hover:bg-sand-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-ink-500">{dict.common.noResults}</div>
              ) : (
                <div className="space-y-1">
                  {filtered.map((item) => {
                    const Icon = catIcon[item.category];
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setOpenSearch(false)}
                        className="flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 transition hover:bg-brand-50/70"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${catColor[item.category]}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-ink-900">{item.title}</div>
                            <div className="truncate text-xs text-ink-500">{item.subtitle}</div>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] font-bold text-ink-600">
                          {dict.dash.nav[item.category]}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
