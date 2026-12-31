"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckSquare, FileSignature, Search, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { formatDate, formatMoney } from "@/lib/format";
import { Badge, EmptyState, TableShell, type Tone } from "./ui";
import { deleteClient, updateClientStatus } from "@/app/[lang]/dashboard/actions";

export type ClientRow = {
  id: number;
  companyName: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  industry: string | null;
  status: string;
  notes: string | null;
};

export type ClientContractMini = {
  id: number;
  clientId: number | null;
  title: string;
  status: string;
  valueCents: number;
  currency: string;
};

export type ClientTaskMini = {
  id: number;
  clientId: number | null;
  title: string;
  status: string;
  dueDate: string | null;
};

const clientStatuses = ["prospect", "active", "inactive"] as const;
const statusTone: Record<string, Tone> = { prospect: "amber", active: "green", inactive: "slate" };

export function ClientsManager({
  lang,
  dict,
  initialClients,
  contractsList,
  tasksList,
}: {
  lang: Locale;
  dict: Dict;
  initialClients: ClientRow[];
  contractsList: ClientContractMini[];
  tasksList: ClientTaskMini[];
}) {
  const router = useRouter();
  const [clients, setClients] = useState(initialClients);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const selected = useMemo(() => clients.find((c) => c.id === selectedId) ?? null, [clients, selectedId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (q) {
        const hay = `${c.companyName} ${c.contactName ?? ""} ${c.email ?? ""} ${c.country ?? ""} ${c.industry ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [clients, search, statusFilter]);

  function changeStatus(id: number, next: string) {
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status: next } : c)));
    const fd = new FormData();
    fd.set("id", String(id));
    fd.set("status", next);
    startTransition(async () => {
      await updateClientStatus(fd);
      router.refresh();
    });
  }

  function handleDelete(id: number) {
    if (!window.confirm(dict.common.deleteConfirm)) return;
    setClients((prev) => prev.filter((c) => c.id !== id));
    if (selectedId === id) setSelectedId(null);
    const fd = new FormData();
    fd.set("id", String(id));
    startTransition(async () => {
      await deleteClient(fd);
      router.refresh();
    });
  }

  return (
    <div className={isPending ? "opacity-90" : ""}>
      {/* Search & Status Tabs */}
      <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-sand-300/80 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["all", ...clientStatuses] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                statusFilter === st
                  ? "bg-brand-700 text-white shadow-xs"
                  : "bg-sand-100 text-ink-700 hover:bg-brand-50 hover:text-brand-700"
              }`}
            >
              {st === "all" ? dict.common.all : dict.dash.clients.statuses[st]}
            </button>
          ))}
        </div>
        <div className="relative min-w-[240px]">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={dict.dash.clients.searchPlaceholder}
            className="input !py-2 ps-10 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState text={dict.common.noResults} />
      ) : (
        <TableShell>
          <table className="w-full min-w-[960px]">
            <thead className="border-b border-sand-200 bg-sand-50">
              <tr>
                <th className="table-th">{dict.common.company}</th>
                <th className="table-th">{dict.dash.clients.contact}</th>
                <th className="table-th">{dict.common.country}</th>
                <th className="table-th">{dict.dash.clients.totalValue}</th>
                <th className="table-th">{dict.common.status}</th>
                <th className="table-th">{dict.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {filtered.map((c) => {
                const clientContracts = contractsList.filter((k) => k.clientId === c.id);
                const totalValue = clientContracts.reduce((acc, k) => acc + k.valueCents, 0);
                return (
                  <tr key={c.id} className="hover:bg-sand-50/70">
                    <td className="table-td">
                      <button
                        type="button"
                        onClick={() => setSelectedId(c.id)}
                        className="cursor-pointer text-start font-bold text-ink-900 hover:text-brand-700"
                      >
                        {c.companyName}
                      </button>
                      <div className="text-xs text-ink-500">{c.industry || "—"}</div>
                    </td>
                    <td className="table-td">
                      <div className="font-medium text-ink-900">{c.contactName || "—"}</div>
                      {c.email && <div className="text-xs text-ink-500" dir="ltr">{c.email}</div>}
                    </td>
                    <td className="table-td">{c.country || "—"}</td>
                    <td className="table-td">
                      <div className="font-extrabold text-brand-800">{formatMoney(totalValue, lang)}</div>
                      <div className="text-xs text-ink-500">
                        {clientContracts.length} {dict.dash.clients.contracts}
                      </div>
                    </td>
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <Badge
                          label={dict.dash.clients.statuses[c.status as keyof typeof dict.dash.clients.statuses] ?? c.status}
                          tone={statusTone[c.status] ?? "slate"}
                        />
                        <select
                          value={c.status}
                          onChange={(e) => changeStatus(c.id, e.target.value)}
                          className="select-styled !w-auto !py-1 text-xs"
                        >
                          {clientStatuses.map((s) => (
                            <option key={s} value={s}>{dict.dash.clients.statuses[s]}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedId(c.id)}
                          className="cursor-pointer text-xs font-bold text-brand-700 hover:underline"
                        >
                          {dict.common.viewDetails}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(c.id)}
                          className="cursor-pointer text-xs font-bold text-rose-600 hover:underline"
                        >
                          {dict.common.delete}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableShell>
      )}

      {/* Client 360° Slide-Over Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-brand-950/55 backdrop-blur-xs"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-sand-200 bg-brand-950 px-6 py-5 text-white">
              <div>
                <div className="text-xs font-semibold text-gold-300">{selected.industry || dict.dash.clients.title}</div>
                <h2 className="mt-0.5 text-xl font-extrabold">{selected.companyName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              <div className="grid gap-3 rounded-2xl bg-sand-50 p-4 text-sm sm:grid-cols-2">
                <div>
                  <div className="text-xs text-ink-500">{dict.dash.clients.contact}</div>
                  <div className="font-bold text-ink-900">{selected.contactName || "—"}</div>
                </div>
                <div>
                  <div className="text-xs text-ink-500">{dict.common.country}</div>
                  <div className="font-bold text-ink-900">{selected.country || "—"}</div>
                </div>
                <div>
                  <div className="text-xs text-ink-500">{dict.common.email}</div>
                  <div className="font-semibold text-ink-900" dir="ltr">{selected.email || "—"}</div>
                </div>
                <div>
                  <div className="text-xs text-ink-500">{dict.common.phone}</div>
                  <div className="font-semibold text-ink-900" dir="ltr">{selected.phone || "—"}</div>
                </div>
              </div>

              {selected.notes && (
                <div className="rounded-2xl border border-sand-200 p-4 text-sm leading-7 text-ink-700">
                  {selected.notes}
                </div>
              )}

              <div>
                <h3 className="mb-3 text-sm font-extrabold text-ink-900">{dict.dash.clients.linkedContracts}</h3>
                <div className="space-y-2.5">
                  {contractsList.filter((k) => k.clientId === selected.id).length === 0 && (
                    <p className="text-xs text-ink-500">{dict.common.empty}</p>
                  )}
                  {contractsList
                    .filter((k) => k.clientId === selected.id)
                    .map((k) => (
                      <div key={k.id} className="flex items-center justify-between rounded-2xl border border-sand-200 bg-white p-3.5">
                        <div>
                          <div className="text-sm font-bold text-ink-900">{k.title}</div>
                          <div className="text-xs font-semibold text-brand-700">{formatMoney(k.valueCents, lang, k.currency)}</div>
                        </div>
                        <Badge
                          label={dict.dash.contracts.statuses[k.status as keyof typeof dict.dash.contracts.statuses] ?? k.status}
                          tone={k.status === "signed" ? "green" : k.status === "sent" ? "blue" : "slate"}
                        />
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-extrabold text-ink-900">{dict.dash.clients.linkedTasks}</h3>
                <div className="space-y-2.5">
                  {tasksList.filter((tk) => tk.clientId === selected.id).length === 0 && (
                    <p className="text-xs text-ink-500">{dict.common.empty}</p>
                  )}
                  {tasksList
                    .filter((tk) => tk.clientId === selected.id)
                    .map((tk) => (
                      <div key={tk.id} className="flex items-center justify-between rounded-2xl border border-sand-200 bg-white p-3.5">
                        <div>
                          <div className="text-sm font-bold text-ink-900">{tk.title}</div>
                          <div className="text-xs text-ink-500">{formatDate(tk.dueDate, lang)}</div>
                        </div>
                        <Badge
                          label={dict.dash.tasks.statuses[tk.status as keyof typeof dict.dash.tasks.statuses] ?? tk.status}
                          tone={tk.status === "done" ? "green" : "blue"}
                        />
                      </div>
                    ))}
                </div>
              </div>

              <div className="grid gap-2.5 border-t border-sand-200 pt-5 sm:grid-cols-2">
                <Link
                  href={`/${lang}/dashboard/contracts?new=1&title=${encodeURIComponent(`Agreement — ${selected.companyName}`)}`}
                  className="btn-primary !py-2.5 text-xs"
                >
                  <FileSignature className="h-3.5 w-3.5" /> {dict.dash.clients.quickContract}
                </Link>
                <Link
                  href={`/${lang}/dashboard/tasks?new=1`}
                  className="btn-outline !py-2.5 text-xs"
                >
                  <CheckSquare className="h-3.5 w-3.5" /> {dict.dash.clients.quickTask}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
