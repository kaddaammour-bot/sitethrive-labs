import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { Building2, FileSignature, Sparkles } from "lucide-react";
import { db } from "@/db";
import { clients, contracts, tasks } from "@/db/schema";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { formatMoney } from "@/lib/format";
import { AddPanel, Field, PageHeader, Stat } from "@/components/dash/ui";
import { SubmitButton } from "@/components/submit-button";
import { ClientsManager } from "@/components/dash/clients-manager";
import { createClient } from "../actions";

const clientStatuses = ["prospect", "active", "inactive"] as const;

export default async function ClientsPage({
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

  const [rows, contractsList, tasksList] = await Promise.all([
    db.select().from(clients).orderBy(desc(clients.createdAt)),
    db
      .select({
        id: contracts.id,
        clientId: contracts.clientId,
        title: contracts.title,
        status: contracts.status,
        valueCents: contracts.valueCents,
        currency: contracts.currency,
      })
      .from(contracts)
      .orderBy(desc(contracts.createdAt)),
    db
      .select({
        id: tasks.id,
        clientId: tasks.clientId,
        title: tasks.title,
        status: tasks.status,
        dueDate: tasks.dueDate,
      })
      .from(tasks)
      .orderBy(desc(tasks.createdAt)),
  ]);

  const activeCount = rows.filter((c) => c.status === "active").length;
  const totalContracted = contractsList.reduce((acc, c) => acc + c.valueCents, 0);

  return (
    <>
      <PageHeader title={t.dash.clients.title} subtitle={t.dash.clients.subtitle} />

      <div className="mb-7 grid gap-4 md:grid-cols-3">
        <Stat label={t.dash.clients.total} value={rows.length} icon={<Building2 className="h-5 w-5" />} tone="teal" />
        <Stat label={t.dash.stats.clients} value={activeCount} icon={<Sparkles className="h-5 w-5" />} tone="sage" />
        <Stat
          label={t.dash.clients.totalValue}
          value={formatMoney(totalContracted, l)}
          hint={`${contractsList.length} ${t.dash.clients.contracts}`}
          icon={<FileSignature className="h-5 w-5" />}
          tone="gold"
        />
      </div>

      <AddPanel label={t.dash.clients.add} defaultOpen={sp.new === "1"}>
        <form action={createClient} className="grid gap-5 md:grid-cols-3">
          <input type="hidden" name="lang" value={l} />
          <Field label={`${t.common.company} *`}>
            <input name="companyName" required className="input" />
          </Field>
          <Field label={t.dash.clients.contact}>
            <input name="contactName" className="input" />
          </Field>
          <Field label={t.common.email}>
            <input name="email" type="email" dir="ltr" className="input" />
          </Field>
          <Field label={t.common.phone}>
            <input name="phone" type="tel" dir="ltr" className="input" />
          </Field>
          <Field label={t.common.country}>
            <input name="country" className="input" />
          </Field>
          <Field label={t.dash.clients.industry}>
            <input name="industry" className="input" />
          </Field>
          <Field label={t.common.status}>
            <select name="status" defaultValue="active" className="select-styled">
              {clientStatuses.map((s) => (
                <option key={s} value={s}>{t.dash.clients.statuses[s]}</option>
              ))}
            </select>
          </Field>
          <Field label={t.common.notes} className="md:col-span-2">
            <input name="notes" className="input" />
          </Field>
          <div className="flex items-end">
            <SubmitButton className="btn-primary w-full">{t.common.save}</SubmitButton>
          </div>
        </form>
      </AddPanel>

      <ClientsManager lang={l} dict={t} initialClients={rows} contractsList={contractsList} tasksList={tasksList} />
    </>
  );
}
