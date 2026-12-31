import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { clients, employees, tasks } from "@/db/schema";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { AddPanel, Field, PageHeader } from "@/components/dash/ui";
import { SubmitButton } from "@/components/submit-button";
import { TasksBoard } from "@/components/dash/tasks-board";
import { createTask } from "../actions";

const priorities = ["low", "medium", "high"] as const;

export default async function TasksPage({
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

  const [rows, team, customers] = await Promise.all([
    db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        status: tasks.status,
        priority: tasks.priority,
        dueDate: tasks.dueDate,
        employeeId: tasks.employeeId,
        employeeName: employees.fullName,
        clientId: tasks.clientId,
        clientName: clients.companyName,
      })
      .from(tasks)
      .leftJoin(employees, eq(tasks.employeeId, employees.id))
      .leftJoin(clients, eq(tasks.clientId, clients.id))
      .orderBy(asc(tasks.dueDate), desc(tasks.createdAt)),
    db.select({ id: employees.id, fullName: employees.fullName }).from(employees).orderBy(asc(employees.fullName)),
    db.select({ id: clients.id, companyName: clients.companyName }).from(clients).orderBy(asc(clients.companyName)),
  ]);

  return (
    <>
      <PageHeader title={t.dash.tasks.title} subtitle={t.dash.tasks.subtitle} />

      <AddPanel label={t.dash.tasks.add} defaultOpen={sp.new === "1"}>
        <form action={createTask} className="grid gap-5 md:grid-cols-3">
          <input type="hidden" name="lang" value={l} />
          <Field label={`${t.dash.tasks.taskTitle} *`} className="md:col-span-2">
            <input name="title" required className="input" />
          </Field>
          <Field label={t.dash.tasks.priority}>
            <select name="priority" defaultValue="medium" className="select-styled">
              {priorities.map((p) => (
                <option key={p} value={p}>{t.dash.tasks.priorities[p]}</option>
              ))}
            </select>
          </Field>
          <Field label={t.dash.tasks.description} className="md:col-span-2">
            <input name="description" className="input" />
          </Field>
          <Field label={t.dash.tasks.dueDate}>
            <input name="dueDate" type="date" dir="ltr" className="input" />
          </Field>
          <Field label={t.dash.tasks.assignee}>
            <select name="employeeId" defaultValue="" className="select-styled">
              <option value="">{t.dash.tasks.unassigned}</option>
              {team.map((m) => (
                <option key={m.id} value={m.id}>{m.fullName}</option>
              ))}
            </select>
          </Field>
          <Field label={t.dash.tasks.client}>
            <select name="clientId" defaultValue="" className="select-styled">
              <option value="">{t.dash.tasks.noClient}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.companyName}</option>
              ))}
            </select>
          </Field>
          <div className="flex items-end">
            <SubmitButton className="btn-primary w-full">{t.common.save}</SubmitButton>
          </div>
        </form>
      </AddPanel>

      <TasksBoard lang={l} dict={t} initialTasks={rows} team={team} />
    </>
  );
}
