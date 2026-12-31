import { notFound } from "next/navigation";
import { desc, eq, sql } from "drizzle-orm";
import { CheckCircle2, Clock, FileSignature } from "lucide-react";
import { db } from "@/db";
import { clients, contracts } from "@/db/schema";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { formatMoney } from "@/lib/format";
import { AddPanel, Field, PageHeader, Stat } from "@/components/dash/ui";
import { SubmitButton } from "@/components/submit-button";
import { ContractsManager } from "@/components/dash/contracts-manager";
import { createContract } from "../actions";

const statuses = ["draft", "sent", "signed", "cancelled"] as const;

export default async function ContractsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ new?: string; title?: string; value?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);
  const sp = await searchParams;

  const [rows, customers, signed, pendingSign] = await Promise.all([
    db
      .select({
        id: contracts.id,
        title: contracts.title,
        status: contracts.status,
        valueCents: contracts.valueCents,
        currency: contracts.currency,
        startDate: contracts.startDate,
        endDate: contracts.endDate,
        notes: contracts.notes,
        clientName: clients.companyName,
        clientContact: clients.contactName,
        clientEmail: clients.email,
      })
      .from(contracts)
      .leftJoin(clients, eq(contracts.clientId, clients.id))
      .orderBy(desc(contracts.createdAt)),
    db.select({ id: clients.id, companyName: clients.companyName }).from(clients).orderBy(clients.companyName),
    db
      .select({ n: sql<number>`count(*)::int`, total: sql<number>`coalesce(sum(value_cents),0)::int` })
      .from(contracts)
      .where(eq(contracts.status, "signed")),
    db
      .select({ n: sql<number>`count(*)::int`, total: sql<number>`coalesce(sum(value_cents),0)::int` })
      .from(contracts)
      .where(eq(contracts.status, "sent")),
  ]);

  return (
    <>
      <PageHeader title={t.dash.contracts.title} subtitle={t.dash.contracts.subtitle} />

      <div className="mb-7 grid gap-4 md:grid-cols-3">
        <Stat
          label={t.dash.contracts.signedTotal}
          value={formatMoney(signed[0]?.total ?? 0, l)}
          hint={`${signed[0]?.n ?? 0} ${t.dash.stats.signed}`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="sage"
        />
        <Stat
          label={t.dash.contracts.pendingSign}
          value={formatMoney(pendingSign[0]?.total ?? 0, l)}
          hint={`${pendingSign[0]?.n ?? 0} ${t.dash.contracts.statuses.sent}`}
          icon={<Clock className="h-5 w-5" />}
          tone="gold"
        />
        <Stat
          label={t.dash.contracts.title}
          value={rows.length}
          icon={<FileSignature className="h-5 w-5" />}
          tone="violet"
        />
      </div>

      <AddPanel label={t.dash.contracts.add} defaultOpen={sp.new === "1"}>
        <form action={createContract} className="grid gap-5 md:grid-cols-3">
          <input type="hidden" name="lang" value={l} />
          <Field label={`${t.dash.contracts.contractTitle} *`} className="md:col-span-2">
            <input name="title" required defaultValue={sp.title ?? ""} className="input" />
          </Field>
          <Field label={t.dash.contracts.client}>
            <select name="clientId" defaultValue="" className="select-styled">
              <option value="">{t.dash.contracts.noClient}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.companyName}</option>
              ))}
            </select>
          </Field>
          <Field label={`${t.dash.contracts.value}`}>
            <input name="value" inputMode="decimal" placeholder="10000" dir="ltr" defaultValue={sp.value ?? ""} className="input" />
          </Field>
          <Field label={t.dash.contracts.startDate}>
            <input name="startDate" type="date" dir="ltr" className="input" />
          </Field>
          <Field label={t.dash.contracts.endDate}>
            <input name="endDate" type="date" dir="ltr" className="input" />
          </Field>
          <Field label={t.common.status}>
            <select name="status" defaultValue="draft" className="select-styled">
              {statuses.map((s) => (
                <option key={s} value={s}>{t.dash.contracts.statuses[s]}</option>
              ))}
            </select>
          </Field>
          <Field label={t.common.notes} className="md:col-span-3">
            <textarea name="notes" rows={3} className="input" />
          </Field>
          <div className="md:col-span-3">
            <SubmitButton className="btn-primary">{t.common.save}</SubmitButton>
          </div>
        </form>
      </AddPanel>

      <ContractsManager lang={l} dict={t} initialContracts={rows} />
    </>
  );
}
