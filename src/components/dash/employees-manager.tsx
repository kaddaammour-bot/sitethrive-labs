"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, Mail, Phone, Table2, Trash2 } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { formatDate } from "@/lib/format";
import { Badge, EmptyState, TableShell, type Tone } from "./ui";
import { deleteEmployee, updateEmployeeStatus } from "@/app/[lang]/dashboard/actions";

export type EmployeeRow = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  position: string;
  department: string;
  status: string;
  hireDate: string | null;
};

const empStatuses = ["active", "on_leave", "left"] as const;
const departments = ["general", "design", "development", "marketing", "sales", "support"] as const;
const statusTone: Record<string, Tone> = { active: "green", on_leave: "amber", left: "slate" };
const avatarBg = [
  "bg-brand-600 text-white",
  "bg-sage-600 text-white",
  "bg-cobalt-600 text-white",
  "bg-amethyst-600 text-white",
  "bg-gold-500 text-white",
];

export function EmployeesManager({
  lang,
  dict,
  initialEmployees,
  taskStats,
}: {
  lang: Locale;
  dict: Dict;
  initialEmployees: EmployeeRow[];
  taskStats: Record<number, { total: number; active: number; done: number }>;
}) {
  const router = useRouter();
  const [employees, setEmployees] = useState(initialEmployees);
  const [deptFilter, setDeptFilter] = useState("all");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(
    () => (deptFilter === "all" ? employees : employees.filter((e) => e.department === deptFilter)),
    [employees, deptFilter],
  );

  function changeStatus(id: number, next: string) {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, status: next } : e)));
    const fd = new FormData();
    fd.set("id", String(id));
    fd.set("status", next);
    startTransition(async () => {
      await updateEmployeeStatus(fd);
      router.refresh();
    });
  }

  function handleDelete(id: number) {
    if (!window.confirm(dict.common.deleteConfirm)) return;
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    const fd = new FormData();
    fd.set("id", String(id));
    startTransition(async () => {
      await deleteEmployee(fd);
      router.refresh();
    });
  }

  return (
    <div className={isPending ? "opacity-90" : ""}>
      {/* Department Filter & View Switcher */}
      <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-sand-300/80 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["all", ...departments] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDeptFilter(d)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                deptFilter === d
                  ? "bg-brand-700 text-white shadow-xs"
                  : "bg-sand-100 text-ink-700 hover:bg-brand-50 hover:text-brand-700"
              }`}
            >
              {d === "all" ? dict.common.all : dict.dash.employees.departments[d]}
            </button>
          ))}
        </div>

        <div className="inline-flex self-start rounded-full border border-sand-300 bg-sand-50 p-1 md:self-auto">
          <button
            type="button"
            onClick={() => setView("grid")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              view === "grid" ? "bg-brand-700 text-white shadow-xs" : "text-ink-600 hover:text-brand-700"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> {dict.common.gridView}
          </button>
          <button
            type="button"
            onClick={() => setView("table")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              view === "table" ? "bg-brand-700 text-white shadow-xs" : "text-ink-600 hover:text-brand-700"
            }`}
          >
            <Table2 className="h-3.5 w-3.5" /> {dict.common.tableView}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState text={dict.common.noResults} />
      ) : view === "grid" ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((e, idx) => {
            const stat = taskStats[e.id] ?? { total: 0, active: 0, done: 0 };
            const pct = stat.total > 0 ? Math.round((stat.done / stat.total) * 100) : 0;
            return (
              <div key={e.id} className="card flex flex-col justify-between transition hover:-translate-y-0.5 hover:border-brand-300">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-extrabold shadow-sm ${avatarBg[idx % avatarBg.length]}`}
                      >
                        {e.fullName.slice(0, 1).toUpperCase()}
                      </span>
                      <div>
                        <h3 className="font-extrabold text-ink-900">{e.fullName}</h3>
                        <div className="text-xs font-medium text-ink-500">{e.position}</div>
                      </div>
                    </div>
                    <Badge
                      label={dict.dash.employees.statuses[e.status as keyof typeof dict.dash.employees.statuses] ?? e.status}
                      tone={statusTone[e.status] ?? "slate"}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 font-bold text-brand-700">
                      {dict.dash.employees.departments[e.department as keyof typeof dict.dash.employees.departments] ?? e.department}
                    </span>
                    <span className="text-ink-500">{formatDate(e.hireDate, lang)}</span>
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs text-ink-600">
                    {e.email && (
                      <div className="flex items-center gap-2" dir="ltr">
                        <Mail className="h-3.5 w-3.5 text-brand-600" /> {e.email}
                      </div>
                    )}
                    {e.phone && (
                      <div className="flex items-center gap-2" dir="ltr">
                        <Phone className="h-3.5 w-3.5 text-sage-600" /> {e.phone}
                      </div>
                    )}
                  </div>

                  {/* Live Workload Progress */}
                  <div className="mt-5 rounded-2xl bg-sand-50 p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-ink-700">
                        {dict.dash.employees.workload}: <strong className="text-brand-800">{stat.active}</strong>
                      </span>
                      <span className="font-semibold text-sage-700">
                        {dict.dash.employees.completionRate}: {pct}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-sage-500"
                        style={{ width: `${Math.max(stat.total > 0 ? 8 : 0, pct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-sand-200 pt-4">
                  <select
                    value={e.status}
                    onChange={(ev) => changeStatus(e.id, ev.target.value)}
                    className="select-styled !w-auto !py-1.5 text-xs font-semibold"
                  >
                    {empStatuses.map((s) => (
                      <option key={s} value={s}>{dict.dash.employees.statuses[s]}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(e.id)}
                    aria-label={dict.common.delete}
                    className="cursor-pointer rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <TableShell>
          <table className="w-full min-w-[920px]">
            <thead className="border-b border-sand-200 bg-sand-50">
              <tr>
                <th className="table-th">{dict.dash.employees.fullName}</th>
                <th className="table-th">{dict.dash.employees.position}</th>
                <th className="table-th">{dict.dash.employees.department}</th>
                <th className="table-th">{dict.common.email}</th>
                <th className="table-th">{dict.dash.employees.workload}</th>
                <th className="table-th">{dict.common.status}</th>
                <th className="table-th">{dict.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {filtered.map((e) => {
                const stat = taskStats[e.id] ?? { total: 0, active: 0, done: 0 };
                return (
                  <tr key={e.id} className="hover:bg-sand-50/70">
                    <td className="table-td font-bold text-ink-900">{e.fullName}</td>
                    <td className="table-td">{e.position}</td>
                    <td className="table-td">
                      {dict.dash.employees.departments[e.department as keyof typeof dict.dash.employees.departments] ?? e.department}
                    </td>
                    <td className="table-td" dir="ltr">{e.email || "—"}</td>
                    <td className="table-td font-bold text-brand-800">{stat.active} / {stat.total}</td>
                    <td className="table-td">
                      <select
                        value={e.status}
                        onChange={(ev) => changeStatus(e.id, ev.target.value)}
                        className="select-styled !w-auto !py-1 text-xs"
                      >
                        {empStatuses.map((s) => (
                          <option key={s} value={s}>{dict.dash.employees.statuses[s]}</option>
                        ))}
                      </select>
                    </td>
                    <td className="table-td">
                      <button
                        type="button"
                        onClick={() => handleDelete(e.id)}
                        className="cursor-pointer text-xs font-bold text-rose-600 hover:underline"
                      >
                        {dict.common.delete}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableShell>
      )}
    </div>
  );
}
