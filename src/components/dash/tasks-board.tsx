"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Calendar,
  Columns3,
  GripVertical,
  Search,
  Table2,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { formatDate, isOverdue } from "@/lib/format";
import { Badge, EmptyState, TableShell, type Tone } from "./ui";
import { deleteTask, updateTaskStatus } from "@/app/[lang]/dashboard/actions";

export type TaskRow = {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  employeeId: number | null;
  employeeName: string | null;
  clientId: number | null;
  clientName: string | null;
};

const statuses = ["todo", "in_progress", "review", "done"] as const;
const priorities = ["low", "medium", "high"] as const;

const statusTone: Record<string, Tone> = { todo: "slate", in_progress: "blue", review: "amber", done: "green" };
const statusColumn: Record<string, string> = {
  todo: "border-t-sand-400",
  in_progress: "border-t-cobalt-500",
  review: "border-t-gold-400",
  done: "border-t-sage-500",
};
const priorityTone: Record<string, Tone> = { low: "slate", medium: "amber", high: "red" };

export function TasksBoard({
  lang,
  dict,
  initialTasks,
  team,
}: {
  lang: Locale;
  dict: Dict;
  initialTasks: TaskRow[];
  team: { id: number; fullName: string }[];
}) {
  const router = useRouter();
  const [tasks, setTasks] = useState(initialTasks);
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [dragId, setDragId] = useState<number | null>(null);
  const [dropStatus, setDropStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (priorityFilter !== "all" && task.priority !== priorityFilter) return false;
      if (assigneeFilter !== "all" && String(task.employeeId ?? "") !== assigneeFilter) return false;
      if (q) {
        const hay = `${task.title} ${task.description ?? ""} ${task.clientName ?? ""} ${task.employeeName ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, search, priorityFilter, assigneeFilter]);

  const byStatus = useMemo(
    () => Object.fromEntries(statuses.map((s) => [s, filtered.filter((r) => r.status === s)])),
    [filtered],
  );

  function moveTask(taskId: number, nextStatus: string) {
    const cur = tasks.find((x) => x.id === taskId);
    if (!cur || cur.status === nextStatus) return;
    setTasks((prev) => prev.map((x) => (x.id === taskId ? { ...x, status: nextStatus } : x)));
    const fd = new FormData();
    fd.set("id", String(taskId));
    fd.set("status", nextStatus);
    startTransition(async () => {
      await updateTaskStatus(fd);
      router.refresh();
    });
  }

  function handleDelete(taskId: number) {
    if (!window.confirm(dict.common.deleteConfirm)) return;
    const fd = new FormData();
    fd.set("id", String(taskId));
    setTasks((prev) => prev.filter((x) => x.id !== taskId));
    startTransition(async () => {
      await deleteTask(fd);
      router.refresh();
    });
  }

  return (
    <div className={isPending ? "opacity-90 transition-opacity" : ""}>
      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-sand-300/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={dict.dash.tasks.searchPlaceholder}
              className="input !py-2 ps-10 text-xs"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="select-styled !w-auto !py-2 text-xs font-semibold"
          >
            <option value="all">{dict.dash.tasks.priority}: {dict.common.all}</option>
            {priorities.map((p) => (
              <option key={p} value={p}>{dict.dash.tasks.priorities[p]}</option>
            ))}
          </select>

          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="select-styled !w-auto !py-2 text-xs font-semibold"
          >
            <option value="all">{dict.dash.tasks.assignee}: {dict.common.all}</option>
            {team.map((m) => (
              <option key={m.id} value={m.id}>{m.fullName}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          {view === "kanban" && (
            <span className="hidden text-[11px] font-medium text-ink-500 xl:inline">
              {dict.dash.tasks.dragHint}
            </span>
          )}
          <div className="inline-flex rounded-full border border-sand-300 bg-sand-50 p-1">
            <button
              type="button"
              onClick={() => setView("kanban")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                view === "kanban" ? "bg-brand-700 text-white shadow-xs" : "text-ink-600 hover:text-brand-700"
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" /> {dict.common.kanbanView}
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
      </div>

      {view === "kanban" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {statuses.map((st) => {
            const isDropTarget = dropStatus === st;
            return (
              <div
                key={st}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropStatus(st);
                }}
                onDragLeave={() => setDropStatus((prev) => (prev === st ? null : prev))}
                onDrop={(e) => {
                  e.preventDefault();
                  const idRaw = e.dataTransfer.getData("text/plain");
                  const taskId = Number(idRaw || dragId);
                  if (Number.isInteger(taskId) && taskId > 0) {
                    moveTask(taskId, st);
                  }
                  setDropStatus(null);
                  setDragId(null);
                }}
                className={`flex min-h-[340px] flex-col rounded-3xl border border-t-4 p-3.5 transition-all ${statusColumn[st]} ${
                  isDropTarget
                    ? "border-brand-400 bg-brand-50/75 ring-4 ring-brand-200/60"
                    : "border-sand-300/75 bg-sand-100/80"
                }`}
              >
                <div className="mb-3 flex items-center justify-between px-1.5 pt-1">
                  <span className="text-sm font-extrabold text-ink-900">{dict.dash.tasks.statuses[st]}</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-brand-800 shadow-xs">
                    {byStatus[st].length}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3">
                  {byStatus[st].length === 0 && (
                    <div className="rounded-2xl border border-dashed border-sand-300 bg-white/50 p-6 text-center text-xs text-ink-400">
                      —
                    </div>
                  )}
                  {byStatus[st].map((task) => {
                    const overdue = st !== "done" && isOverdue(task.dueDate);
                    return (
                      <article
                        key={task.id}
                        draggable
                        onDragStart={(e) => {
                          setDragId(task.id);
                          e.dataTransfer.setData("text/plain", String(task.id));
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setDropStatus(null);
                        }}
                        className={`cursor-grab rounded-2xl bg-white p-4 shadow-xs ring-1 transition hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing ${
                          overdue ? "ring-rose-200" : "ring-sand-200/90"
                        } ${dragId === task.id ? "opacity-50" : ""}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Badge
                            label={dict.dash.tasks.priorities[task.priority as keyof typeof dict.dash.tasks.priorities] ?? task.priority}
                            tone={priorityTone[task.priority] ?? "slate"}
                          />
                          <span className="text-ink-400">
                            <GripVertical className="h-4 w-4" />
                          </span>
                        </div>

                        <h3 className="mt-2.5 text-sm font-bold text-ink-900">{task.title}</h3>
                        {task.description && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-ink-500">{task.description}</p>
                        )}

                        <div className="mt-3 space-y-1.5 text-xs text-ink-500">
                          {task.clientName && (
                            <div className="flex items-center gap-1.5 font-medium text-brand-700">
                              <Building2 className="h-3.5 w-3.5" /> {task.clientName}
                            </div>
                          )}
                          {task.dueDate && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5" /> {formatDate(task.dueDate, lang)}
                              </span>
                              {overdue && (
                                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                  {dict.dash.overdueBadge}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="mt-3.5 flex items-center justify-between border-t border-sand-200 pt-3">
                          {task.employeeName ? (
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-700">
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-[10px] font-extrabold text-brand-800">
                                {task.employeeName.slice(0, 1)}
                              </span>
                              <span className="max-w-[110px] truncate">{task.employeeName}</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-ink-400">{dict.dash.tasks.unassigned}</span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDelete(task.id)}
                            className="cursor-pointer text-[11px] font-bold text-rose-600 hover:underline"
                          >
                            {dict.common.delete}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState text={dict.common.noResults} />
      ) : (
        <TableShell>
          <table className="w-full min-w-[920px]">
            <thead className="border-b border-sand-200 bg-sand-50">
              <tr>
                <th className="table-th">{dict.dash.tasks.taskTitle}</th>
                <th className="table-th">{dict.dash.tasks.priority}</th>
                <th className="table-th">{dict.dash.tasks.dueDate}</th>
                <th className="table-th">{dict.dash.tasks.assignee}</th>
                <th className="table-th">{dict.dash.tasks.client}</th>
                <th className="table-th">{dict.common.status}</th>
                <th className="table-th">{dict.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {filtered.map((task) => {
                const overdue = task.status !== "done" && isOverdue(task.dueDate);
                return (
                  <tr key={task.id} className="hover:bg-sand-50/70">
                    <td className="table-td">
                      <div className="font-bold text-ink-900">{task.title}</div>
                      {task.description && <div className="mt-0.5 line-clamp-1 text-xs text-ink-500">{task.description}</div>}
                    </td>
                    <td className="table-td">
                      <Badge
                        label={dict.dash.tasks.priorities[task.priority as keyof typeof dict.dash.tasks.priorities] ?? task.priority}
                        tone={priorityTone[task.priority] ?? "slate"}
                      />
                    </td>
                    <td className="table-td">
                      <div className="flex items-center gap-1.5">
                        <span>{formatDate(task.dueDate, lang)}</span>
                        {overdue && (
                          <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            {dict.dash.overdueBadge}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="table-td">{task.employeeName ?? dict.dash.tasks.unassigned}</td>
                    <td className="table-td">{task.clientName ?? dict.dash.tasks.noClient}</td>
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <Badge
                          label={dict.dash.tasks.statuses[task.status as keyof typeof dict.dash.tasks.statuses] ?? task.status}
                          tone={statusTone[task.status] ?? "slate"}
                        />
                        <select
                          value={task.status}
                          onChange={(e) => moveTask(task.id, e.target.value)}
                          className="select-styled !w-auto !py-1 text-xs"
                        >
                          {statuses.map((s) => (
                            <option key={s} value={s}>{dict.dash.tasks.statuses[s]}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="table-td">
                      <button
                        type="button"
                        onClick={() => handleDelete(task.id)}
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
