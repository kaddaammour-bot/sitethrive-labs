import { notFound } from "next/navigation";
import { desc } from "drizzle-orm";
import { UserCheck, Users } from "lucide-react";
import { db } from "@/db";
import { employees, tasks } from "@/db/schema";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { AddPanel, Field, PageHeader, Stat } from "@/components/dash/ui";
import { SubmitButton } from "@/components/submit-button";
import { EmployeesManager } from "@/components/dash/employees-manager";
import { createEmployee } from "../actions";

const departments = ["general", "design", "development", "marketing", "sales", "support"] as const;

export default async function EmployeesPage({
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

  const [rows, allTasks] = await Promise.all([
    db.select().from(employees).orderBy(desc(employees.createdAt)),
    db.select({ employeeId: tasks.employeeId, status: tasks.status }).from(tasks),
  ]);

  const taskStats: Record<number, { total: number; active: number; done: number }> = {};
  for (const tk of allTasks) {
    if (!tk.employeeId) continue;
    if (!taskStats[tk.employeeId]) taskStats[tk.employeeId] = { total: 0, active: 0, done: 0 };
    taskStats[tk.employeeId].total += 1;
    if (tk.status === "done") taskStats[tk.employeeId].done += 1;
    else taskStats[tk.employeeId].active += 1;
  }

  const activeCount = rows.filter((e) => e.status === "active").length;

  return (
    <>
      <PageHeader title={t.dash.employees.title} subtitle={t.dash.employees.subtitle} />

      <div className="mb-7 grid gap-4 md:grid-cols-2">
        <Stat
          label={t.dash.employees.total}
          value={rows.length}
          icon={<Users className="h-5 w-5" />}
          tone="teal"
        />
        <Stat
          label={t.dash.employees.activeCount}
          value={activeCount}
          icon={<UserCheck className="h-5 w-5" />}
          tone="sage"
        />
      </div>

      <AddPanel label={t.dash.employees.add} defaultOpen={sp.new === "1"}>
        <form action={createEmployee} className="grid gap-5 md:grid-cols-3">
          <input type="hidden" name="lang" value={l} />
          <Field label={`${t.dash.employees.fullName} *`}>
            <input name="fullName" required className="input" />
          </Field>
          <Field label={`${t.dash.employees.position} *`}>
            <input name="position" required className="input" />
          </Field>
          <Field label={t.dash.employees.department}>
            <select name="department" className="select-styled" defaultValue="general">
              {departments.map((d) => (
                <option key={d} value={d}>{t.dash.employees.departments[d]}</option>
              ))}
            </select>
          </Field>
          <Field label={t.common.email}>
            <input name="email" type="email" dir="ltr" className="input" />
          </Field>
          <Field label={t.common.phone}>
            <input name="phone" type="tel" dir="ltr" className="input" />
          </Field>
          <Field label={t.dash.employees.hireDate}>
            <input name="hireDate" type="date" dir="ltr" className="input" />
          </Field>
          <div className="md:col-span-3">
            <SubmitButton className="btn-primary">{t.common.save}</SubmitButton>
          </div>
        </form>
      </AddPanel>

      <EmployeesManager lang={l} dict={t} initialEmployees={rows} taskStats={taskStats} />
    </>
  );
}
