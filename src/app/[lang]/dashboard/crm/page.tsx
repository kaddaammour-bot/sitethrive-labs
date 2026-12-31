import { notFound } from "next/navigation";
import { desc, asc } from "drizzle-orm";
import { Target, TrendingUp, Trophy, Wallet } from "lucide-react";
import { db } from "@/db";
import { employees, leads } from "@/db/schema";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { formatMoney } from "@/lib/format";
import { AddPanel, Field, PageHeader, Stat } from "@/components/dash/ui";
import { SubmitButton } from "@/components/submit-button";
import { CrmBoard } from "@/components/dash/crm-board";
import { createLead } from "../actions";

const services = ["web", "ecommerce", "branding", "seo", "marketing", "care"] as const;

function parseBudgetCents(raw: string | null): number {
  if (!raw) return 0;
  const n = Number(raw.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export default async function CrmPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);
  const sp = await searchParams;

  const [rows, team] = await Promise.all([
    db.select().from(leads).orderBy(desc(leads.createdAt)),
    db.select({ id: employees.id, fullName: employees.fullName }).from(employees).orderBy(asc(employees.fullName)),
  ]);

  const openValue = rows
    .filter((r) => r.status !== "won" && r.status !== "lost")
    .reduce((acc, r) => acc + parseBudgetCents(r.budget), 0);
  const wonValue = rows
    .filter((r) => r.status === "won")
    .reduce((acc, r) => acc + parseBudgetCents(r.budget), 0);
  const openCount = rows.filter((r) => r.status !== "won" && r.status !== "lost").length;
  const wonCount = rows.filter((r) => r.status === "won").length;
  const conversion = rows.length ? Math.round((wonCount / rows.length) * 100) : 0;

  const serialized = rows.map((r) => ({
    id: r.id,
    fullName: r.fullName,
    company: r.company,
    email: r.email,
    phone: r.phone,
    source: r.source,
    service: r.service,
    budget: r.budget,
    message: r.message,
    status: r.status,
    assignedEmployeeId: r.assignedEmployeeId,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <>
      <PageHeader title={t.dash.crm.title} subtitle={t.dash.crm.subtitle} />

      {/* CRM KPI Ribbon */}
      <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={t.dash.crm.pipelineValue} value={formatMoney(openValue, l)} icon={<Wallet className="h-5 w-5" />} tone="teal" />
        <Stat label={t.dash.crm.wonValue} value={formatMoney(wonValue, l)} icon={<Trophy className="h-5 w-5" />} tone="sage" />
        <Stat label={t.dash.crm.leadsCount} value={openCount} hint={`${rows.length} ${t.common.all}`} icon={<Target className="h-5 w-5" />} tone="blue" />
        <Stat label={t.dash.crm.conversionRate} value={`${conversion}%`} icon={<TrendingUp className="h-5 w-5" />} tone="gold" />
      </div>

      <AddPanel label={t.dash.crm.add} defaultOpen={sp.new === "1"}>
        <form action={createLead} className="grid gap-5 md:grid-cols-3">
          <input type="hidden" name="lang" value={l} />
          <Field label={`${t.dash.crm.fullName} *`}>
            <input name="fullName" required className="input" />
          </Field>
          <Field label={`${t.common.email} *`}>
            <input name="email" type="email" required dir="ltr" className="input" />
          </Field>
          <Field label={t.common.phone}>
            <input name="phone" dir="ltr" className="input" />
          </Field>
          <Field label={t.common.company}>
            <input name="company" className="input" />
          </Field>
          <Field label={t.dash.crm.service}>
            <select name="service" className="select-styled" defaultValue="">
              <option value="">—</option>
              {services.map((s) => (
                <option key={s} value={s}>{t.services.items.find((i) => i.key === s)?.title}</option>
              ))}
            </select>
          </Field>
          <Field label={t.dash.crm.budget}>
            <input name="budget" inputMode="numeric" placeholder="5000" dir="ltr" className="input" />
          </Field>
          <Field label={t.dash.crm.assign}>
            <select name="assignedEmployeeId" className="select-styled" defaultValue="">
              <option value="">—</option>
              {team.map((m) => (
                <option key={m.id} value={m.id}>{m.fullName}</option>
              ))}
            </select>
          </Field>
          <Field label={t.dash.crm.message} className="md:col-span-2">
            <input name="message" className="input" />
          </Field>
          <div className="flex items-end">
            <SubmitButton className="btn-primary w-full">{t.common.save}</SubmitButton>
          </div>
        </form>
      </AddPanel>

      <CrmBoard lang={l} dict={t} initialLeads={serialized} team={team} />
    </>
  );
}
