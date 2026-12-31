"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, FileSignature, Printer, Search, Trash2, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { formatDate, formatMoney } from "@/lib/format";
import { Badge, EmptyState, TableShell, type Tone } from "./ui";
import { deleteContract, updateContractStatus } from "@/app/[lang]/dashboard/actions";

export type ContractRow = {
  id: number;
  title: string;
  status: string;
  valueCents: number;
  currency: string;
  startDate: string | null;
  endDate: string | null;
  notes: string | null;
  clientName: string | null;
  clientContact: string | null;
  clientEmail: string | null;
};

const statuses = ["draft", "sent", "signed", "cancelled"] as const;
const statusTone: Record<string, Tone> = { draft: "slate", sent: "blue", signed: "green", cancelled: "red" };

export function ContractsManager({
  lang,
  dict,
  initialContracts,
}: {
  lang: Locale;
  dict: Dict;
  initialContracts: ContractRow[];
}) {
  const router = useRouter();
  const [contracts, setContracts] = useState(initialContracts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [preview, setPreview] = useState<ContractRow | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contracts.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (q) {
        const hay = `${c.title} ${c.clientName ?? ""} ${c.notes ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [contracts, search, statusFilter]);

  function changeStatus(id: number, next: string) {
    setContracts((prev) => prev.map((c) => (c.id === id ? { ...c, status: next } : c)));
    if (preview?.id === id) setPreview((p) => (p ? { ...p, status: next } : null));
    const fd = new FormData();
    fd.set("id", String(id));
    fd.set("status", next);
    startTransition(async () => {
      await updateContractStatus(fd);
      router.refresh();
    });
  }

  function handleDelete(id: number) {
    if (!window.confirm(dict.common.deleteConfirm)) return;
    setContracts((prev) => prev.filter((c) => c.id !== id));
    if (preview?.id === id) setPreview(null);
    const fd = new FormData();
    fd.set("id", String(id));
    startTransition(async () => {
      await deleteContract(fd);
      router.refresh();
    });
  }

  return (
    <div className={isPending ? "opacity-90" : ""}>
      {/* Search + Status Filter Tabs */}
      <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-sand-300/80 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["all", ...statuses] as const).map((st) => (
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
              {st === "all" ? dict.common.all : dict.dash.contracts.statuses[st]}
            </button>
          ))}
        </div>
        <div className="relative min-w-[240px]">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={dict.dash.contracts.searchPlaceholder}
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
                <th className="table-th">{dict.dash.contracts.contractTitle}</th>
                <th className="table-th">{dict.dash.contracts.client}</th>
                <th className="table-th">{dict.dash.contracts.value}</th>
                <th className="table-th">{dict.dash.contracts.startDate} → {dict.dash.contracts.endDate}</th>
                <th className="table-th">{dict.common.status}</th>
                <th className="table-th">{dict.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-sand-50/70">
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amethyst-50 text-amethyst-600">
                        <FileSignature className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="font-bold text-ink-900">{c.title}</div>
                        <div className="font-mono text-[11px] text-ink-400">CTR-{c.id.toString().padStart(4, "0")}</div>
                      </div>
                    </div>
                  </td>
                  <td className="table-td font-medium text-ink-900">{c.clientName ?? dict.dash.contracts.noClient}</td>
                  <td className="table-td font-extrabold text-brand-800">{formatMoney(c.valueCents, lang, c.currency)}</td>
                  <td className="table-td text-xs">
                    {formatDate(c.startDate, lang)} → {formatDate(c.endDate, lang)}
                  </td>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <Badge
                        label={dict.dash.contracts.statuses[c.status as keyof typeof dict.dash.contracts.statuses] ?? c.status}
                        tone={statusTone[c.status] ?? "slate"}
                      />
                      <select
                        value={c.status}
                        onChange={(e) => changeStatus(c.id, e.target.value)}
                        className="select-styled !w-auto !py-1 text-xs"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>{dict.dash.contracts.statuses[s]}</option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setPreview(c)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800 hover:bg-brand-100"
                      >
                        <Eye className="h-3.5 w-3.5" /> {dict.dash.contracts.preview}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id)}
                        aria-label={dict.common.delete}
                        className="cursor-pointer text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableShell>
      )}

      {/* Formal Printable Contract Agreement Modal */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/65 p-4 backdrop-blur-xs"
          onClick={() => setPreview(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-sand-300 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="no-print flex items-center justify-between border-b border-sand-200 bg-sand-50 px-6 py-4">
              <span className="font-mono text-xs font-bold text-ink-500">
                CTR-{preview.id.toString().padStart(4, "0")}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-primary !px-4 !py-2 text-xs"
                >
                  <Printer className="h-3.5 w-3.5" /> {dict.common.print}
                </button>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-ink-600 ring-1 ring-sand-300 hover:bg-sand-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-8 md:p-10">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-brand-900 pb-6">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-600">
                    SiteThrive Labs
                  </div>
                  <h2 className="mt-2 text-2xl font-extrabold text-ink-900">
                    {dict.dash.contracts.agreementHeader}
                  </h2>
                </div>
                <Badge
                  label={dict.dash.contracts.statuses[preview.status as keyof typeof dict.dash.contracts.statuses] ?? preview.status}
                  tone={statusTone[preview.status] ?? "slate"}
                />
              </div>

              <p className="mt-6 text-sm leading-7 text-ink-700">{dict.dash.contracts.agreementIntro}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-sand-200 bg-sand-50 p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-brand-700">
                    {dict.dash.contracts.partyOne}
                  </div>
                  <div className="mt-1.5 font-extrabold text-ink-900">SiteThrive Labs Digital Agency</div>
                  <div className="mt-0.5 text-xs text-ink-500" dir="ltr">hello@sitethrive-labs.com</div>
                  <div className="mt-0.5 text-xs text-ink-500">{dict.footer.address}</div>
                </div>
                <div className="rounded-2xl border border-sand-200 bg-sand-50 p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-sage-700">
                    {dict.dash.contracts.partyTwo}
                  </div>
                  <div className="mt-1.5 font-extrabold text-ink-900">
                    {preview.clientName ?? dict.dash.contracts.noClient}
                  </div>
                  {preview.clientContact && (
                    <div className="mt-0.5 text-xs text-ink-600">{preview.clientContact}</div>
                  )}
                  {preview.clientEmail && (
                    <div className="mt-0.5 text-xs text-ink-500" dir="ltr">{preview.clientEmail}</div>
                  )}
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50/50 p-5">
                <div className="text-xs font-bold uppercase tracking-wider text-brand-700">
                  {dict.dash.contracts.scopeAndTerms}
                </div>
                <h3 className="mt-2 text-lg font-extrabold text-ink-900">{preview.title}</h3>
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-ink-500">{dict.dash.contracts.value}</dt>
                    <dd className="mt-0.5 text-lg font-extrabold text-brand-800">
                      {formatMoney(preview.valueCents, lang, preview.currency)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">{dict.dash.contracts.startDate}</dt>
                    <dd className="mt-0.5 font-bold text-ink-900">{formatDate(preview.startDate, lang)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">{dict.dash.contracts.endDate}</dt>
                    <dd className="mt-0.5 font-bold text-ink-900">{formatDate(preview.endDate, lang)}</dd>
                  </div>
                </dl>
                {preview.notes && (
                  <p className="mt-4 border-t border-brand-200/70 pt-3 text-sm leading-7 text-ink-700">
                    {preview.notes}
                  </p>
                )}
              </div>

              <div className="mt-10 grid gap-8 border-t border-sand-200 pt-8 sm:grid-cols-2">
                <div>
                  <div className="text-xs font-bold text-ink-500">{dict.dash.contracts.signatureBlock} — SiteThrive Labs</div>
                  <div className="mt-10 border-b border-dashed border-sand-400" />
                </div>
                <div>
                  <div className="text-xs font-bold text-ink-500">
                    {dict.dash.contracts.signatureBlock} — {preview.clientName ?? dict.dash.contracts.noClient}
                  </div>
                  <div className="mt-10 border-b border-dashed border-sand-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
