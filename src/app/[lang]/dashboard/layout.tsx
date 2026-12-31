import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { ArrowLeft, LogOut, Shield, Bell } from "lucide-react";
import { db } from "@/db";
import { clients, contracts, employees, leads, orders, tasks } from "@/db/schema";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { getSession } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { DashNav, type NavItem } from "@/components/dash/nav";
import { DashboardCommandBar, type SearchRecord } from "@/components/dash/command-bar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { logout } from "./actions";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);

  const session = await getSession();
  if (!session) redirect(`/${l}/login`);

  const [
    openLeadsRes,
    openTasksRes,
    pendingOrdersRes,
    allLeads,
    allClients,
    allTasks,
    allContracts,
    allOrders,
    allEmployees,
  ] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(leads).where(and(ne(leads.status, "won"), ne(leads.status, "lost"))),
    db.select({ n: sql<number>`count(*)::int` }).from(tasks).where(ne(tasks.status, "done")),
    db.select({ n: sql<number>`count(*)::int` }).from(orders).where(eq(orders.status, "pending")),
    db.select({ id: leads.id, name: leads.fullName, company: leads.company, email: leads.email }).from(leads).orderBy(desc(leads.createdAt)).limit(40),
    db.select({ id: clients.id, name: clients.companyName, contact: clients.contactName, email: clients.email }).from(clients).orderBy(desc(clients.createdAt)).limit(40),
    db.select({ id: tasks.id, title: tasks.title, description: tasks.description }).from(tasks).orderBy(desc(tasks.createdAt)).limit(40),
    db.select({ id: contracts.id, title: contracts.title, status: contracts.status }).from(contracts).orderBy(desc(contracts.createdAt)).limit(30),
    db.select({ id: orders.id, customer: orders.customerName, plan: orders.planName, email: orders.email }).from(orders).orderBy(desc(orders.createdAt)).limit(30),
    db.select({ id: employees.id, name: employees.fullName, position: employees.position }).from(employees).orderBy(desc(employees.createdAt)).limit(30),
  ]);

  const openLeadsCount = openLeadsRes[0]?.n ?? 0;
  const openTasksCount = openTasksRes[0]?.n ?? 0;
  const pendingOrdersCount = pendingOrdersRes[0]?.n ?? 0;

  const items: NavItem[] = [
    { href: `/${l}/dashboard`, label: t.dash.nav.overview, icon: "overview" },
    { href: `/${l}/dashboard/crm`, label: t.dash.nav.crm, icon: "crm", badge: openLeadsCount, badgeTone: "teal" },
    { href: `/${l}/dashboard/clients`, label: t.dash.nav.clients, icon: "clients" },
    { href: `/${l}/dashboard/tasks`, label: t.dash.nav.tasks, icon: "tasks", badge: openTasksCount, badgeTone: "teal" },
    { href: `/${l}/dashboard/contracts`, label: t.dash.nav.contracts, icon: "contracts" },
    {
      href: `/${l}/dashboard/orders`,
      label: t.dash.nav.orders,
      icon: "orders",
      badge: pendingOrdersCount,
      badgeTone: "gold",
    },
    { href: `/${l}/dashboard/employees`, label: t.dash.nav.employees, icon: "employees" },
  ];

  const searchRecords: SearchRecord[] = [
    ...allLeads.map((r) => ({
      id: `lead-${r.id}`,
      title: r.name,
      subtitle: r.company || r.email,
      category: "crm" as const,
      href: `/${l}/dashboard/crm`,
    })),
    ...allClients.map((r) => ({
      id: `client-${r.id}`,
      title: r.name,
      subtitle: r.contact || r.email || "",
      category: "clients" as const,
      href: `/${l}/dashboard/clients`,
    })),
    ...allTasks.map((r) => ({
      id: `task-${r.id}`,
      title: r.title,
      subtitle: r.description || t.dash.nav.tasks,
      category: "tasks" as const,
      href: `/${l}/dashboard/tasks`,
    })),
    ...allContracts.map((r) => ({
      id: `contract-${r.id}`,
      title: r.title,
      subtitle: t.dash.contracts.statuses[r.status as keyof typeof t.dash.contracts.statuses] ?? r.status,
      category: "contracts" as const,
      href: `/${l}/dashboard/contracts`,
    })),
    ...allOrders.map((r) => ({
      id: `order-${r.id}`,
      title: `#${r.id.toString().padStart(5, "0")} · ${r.customer}`,
      subtitle: `${r.plan} · ${r.email}`,
      category: "orders" as const,
      href: `/${l}/dashboard/orders`,
    })),
    ...allEmployees.map((r) => ({
      id: `emp-${r.id}`,
      title: r.name,
      subtitle: r.position,
      category: "employees" as const,
      href: `/${l}/dashboard/employees`,
    })),
  ];

  return (
    <div className="min-h-screen bg-sand-100/80">
      <div className="flex min-h-screen">
        {/* Executive Obsidian Teal Sidebar */}
        <aside className="no-print sticky top-0 hidden h-screen w-72 shrink-0 flex-col overflow-hidden bg-brand-950 p-5 text-brand-100 lg:flex">
          <div className="bg-architect-grid-dark pointer-events-none absolute inset-0 opacity-35" />
          <div className="pointer-events-none absolute -bottom-24 -start-16 h-60 w-60 rounded-full bg-brand-500/20 blur-3xl" />

          <div className="relative px-2 py-2 [&_.text-brand-900]:text-white [&_.text-sage-600]:text-gold-300">
            <Logo lang={l} siteName={t.meta.siteName} />
          </div>

          <div className="dark-scroll relative mt-8 flex-1 overflow-y-auto pe-1">
            <DashNav items={items} variant="side" />
          </div>

          <div className="relative mt-5 rounded-2xl bg-white/7 p-4 ring-1 ring-white/10 backdrop-blur">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-500 text-sm font-extrabold text-brand-950">
                {session.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">{session.name}</div>
                <div className="flex items-center gap-1 truncate text-xs text-brand-200/75">
                  <Shield className="h-3 w-3 text-sage-300" /> {session.role}
                </div>
              </div>
            </div>
            <form action={logout} className="mt-4">
              <input type="hidden" name="lang" value={l} />
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-rose-500/80"
              >
                <LogOut className="h-3.5 w-3.5" /> {t.dash.logout}
              </button>
            </form>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="no-print sticky top-0 z-30 border-b border-sand-300/75 bg-white/90 px-5 py-3.5 backdrop-blur-xl lg:px-8">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 lg:hidden">
                <Logo lang={l} siteName={t.meta.siteName} />
              </div>

              <div className="hidden min-w-0 lg:block">
                <p className="truncate text-sm text-ink-500">
                  {t.dash.welcome},{" "}
                  <span className="font-bold text-ink-900">{session.name}</span>
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <DashboardCommandBar lang={l} dict={t} records={searchRecords} />

                {pendingOrdersCount > 0 && (
                  <Link
                    href={`/${l}/dashboard/orders`}
                    title={`${pendingOrdersCount} ${t.dash.pendingOrdersAlert}`}
                    className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-gold-200 bg-gold-50 text-gold-600 transition hover:bg-gold-100 sm:inline-flex"
                  >
                    <Bell className="h-4 w-4" />
                    <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-extrabold text-white">
                      {pendingOrdersCount}
                    </span>
                  </Link>
                )}

                <LanguageSwitcher current={l} label={t.nav.language} />

                <Link href={`/${l}`} className="btn-outline hidden !px-3.5 !py-2 text-xs sm:inline-flex">
                  <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" /> {t.dash.viewSite}
                </Link>
              </div>
            </div>

            <div className="mt-3.5 lg:hidden">
              <DashNav items={items} variant="bar" />
            </div>
          </header>

          <main className="flex-1 px-5 py-7 lg:px-9 lg:py-9">{children}</main>
        </div>
      </div>
    </div>
  );
}
