"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  Columns3,
  FileSignature,
  Mail,
  Phone,
  Search,
  Table2,
  Wallet,
  X,
  GripVertical,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { formatDate, formatMoney } from "@/lib/format";
import { Badge, type Tone } from "./ui";
import {
  convertLead,
  deleteLead,
  updateLeadDetails,
  updateLeadStage,
} from "@/app/[lang]/dashboard/actions";

export type CrmLeadRow = {
  id: number;
  fullName: string;
  company: string | null;
  email: string;
  phone: string | null;
  source: string;
  service: string | null;
  budget: string | null;
  message: string | null;
  status: string;
  assignedEmployeeId: number | null;
  createdAt: string;
};

const stages = ["new", "contacted", "qualified", "proposal", "won", "lost"] as const;

const stageTone: Record<string, Tone> = {
  new: "blue",
  contacted: "violet",
  qualified: "teal",
  proposal: "amber",
  won: "green",
  lost: "red",
};

const stageColumn: Record<string, string> = {
  new: "border-t-cobalt-500",
  contacted: "border-t-amethyst-500",
  qualified: "border-t-brand-600",
  proposal: "border-t-gold-400",
  won: "border-t-sage-500",
  lost: "border-t-rose-500",
};

function parseBudgetCents(raw: string | null): number {
  if (!raw) return 0;
  const n = Number(raw.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export function CrmBoard({
  lang,
  dict,
  initialLeads,
  team,
}: {
  lang: Locale;
  dict: Dict;
  initialLeads: CrmLeadRow[];
  team: { id: number; fullName: string }[];
}) {
  const router = useRouter();
  const [leads, setLeads] = useState(initialLeads);
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [ownerFilter, setOwnerFilter] = useState("all");
  const [dragId, setDragId] = useState<number | null>(null);
  const [dropStage, setDropStage] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  // Sync if server props refresh
  const selectedLead = useMemo(() => leads.find((l) => l.id === selectedId) ?? null, [leads, selectedId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (sourceFilter !== "all" && lead.source !== sourceFilter) return false;
      if (ownerFilter !== "all" && String(lead.assignedEmployeeId ?? "") !== ownerFilter) return false;
      if (q) {
        const hay = `${lead.fullName} ${lead.company ?? ""} ${lead.email} ${lead.service ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, search, sourceFilter, ownerFilter]);

  const byStage = useMemo(
    () => Object.fromEntries(stages.map((s) => [s, filtered.filter((r) => r.status === s)])),
    [filtered],
  );

  function moveLeadToStage(leadId: number, nextStage: string) {
    const current = leads.find((l) => l.id === leadId);
    if (!current || current.status === nextStage) return;

    // Optimistic UI update
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: nextStage } : l)));

    const fd = new FormData();
    fd.set("id", String(leadId));
    fd.set("status", nextStage);
    startTransition(async () => {
      await updateLeadStage(fd);
      router.refresh();
    });
  }

  function handleSaveDrawer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedLead) return;
    const fd = new FormData(e.currentTarget);
    fd.set("id", String(selectedLead.id));
    startTransition(async () => {
      await updateLeadDetails(fd);
      router.refresh();
      setSelectedId(null);
    });
  }

  function handleConvert(leadId: number) {
    const fd = new FormData();
    fd.set("id", String(leadId));
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: "won" } : l)));
    startTransition(async () => {
      await convertLead(fd);
      router.refresh();
    });
  }

  function handleDelete(leadId: number) {
    if (!window.confirm(dict.common.deleteConfirm)) return;
    const fd = new FormData();
    fd.set("id", String(leadId));
    setLeads((prev) => prev.filter((l) => l.id !== leadId));
    if (selectedId === leadId) setSelectedId(null);
    startTransition(async () => {
      await deleteLead(fd);
      router.refresh();
    });
  }

  return (
    <div className={isPending ? "opacity-90 transition-opacity" : ""}>
      {/* Toolbar: Search + Filters + View Toggle */}
      <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-sand-300/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={dict.dash.crm.searchPlaceholder}
              className="input !py-2 ps-10 text-xs"
            />
          </div>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="select-styled !w-auto !py-2 text-xs font-semibold"
          >
            <option value="all">{dict.dash.crm.allSources}</option>
            <option value="website">{dict.dash.crm.sources.website}</option>
            <option value="checkout">{dict.dash.crm.sources.checkout}</option>
            <option value="manual">{dict.dash.crm.sources.manual}</option>
          </select>

          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="select-styled !w-auto !py-2 text-xs font-semibold"
          >
            <option value="all">{dict.dash.crm.allOwners}</option>
            {team.map((m) => (
              <option key={m.id} value={m.id}>{m.fullName}</option>
            ))}
          </select>

          {(search || sourceFilter !== "all" || ownerFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSourceFilter("all");
                setOwnerFilter("all");
              }}
              className="cursor-pointer text-xs font-bold text-rose-600 hover:underline"
            >
              {dict.common.clearFilters}
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {view === "kanban" && (
            <span className="hidden text-[11px] font-medium text-ink-500 xl:inline">
              {dict.dash.crm.dragHint}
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
        <div className="-mx-5 overflow-x-auto px-5 pb-4 lg:-mx-9 lg:px-9">
          <div className="flex min-w-max gap-4">
            {stages.map((stage) => {
              const isDropTarget = dropStage === stage;
              return (
                <div
                  key={stage}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDropStage(stage);
                  }}
                  onDragLeave={() => setDropStage((prev) => (prev === stage ? null : prev))}
                  onDrop={(e) => {
                    e.preventDefault();
                    const idRaw = e.dataTransfer.getData("text/plain");
                    const leadId = Number(idRaw || dragId);
                    if (Number.isInteger(leadId) && leadId > 0) {
                      moveLeadToStage(leadId, stage);
                    }
                    setDropStage(null);
                    setDragId(null);
                  }}
                  className={`flex w-76 shrink-0 flex-col rounded-3xl border border-t-4 p-3 transition-all ${stageColumn[stage]} ${
                    isDropTarget
                      ? "border-brand-400 bg-brand-50/75 ring-4 ring-brand-200/60"
                      : "border-sand-300/75 bg-sand-100/80"
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between px-2 pt-1.5">
                    <span className="text-sm font-extrabold text-ink-900">{dict.dash.crm.stages[stage]}</span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-brand-800 shadow-xs">
                      {byStage[stage].length}
                    </span>
                  </div>

                  <div className="flex flex-col gap-3">
                    {byStage[stage].length === 0 && (
                      <div className="rounded-2xl border border-dashed border-sand-300/90 bg-white/50 p-6 text-center text-xs text-ink-400">
                        —
                      </div>
                    )}
                    {byStage[stage].map((lead) => {
                      const serviceTitle = dict.services.items.find((i) => i.key === lead.service)?.title;
                      const owner = team.find((m) => m.id === lead.assignedEmployeeId);
                      return (
                        <article
                          key={lead.id}
                          draggable
                          onDragStart={(e) => {
                            setDragId(lead.id);
                            e.dataTransfer.setData("text/plain", String(lead.id));
                            e.dataTransfer.effectAllowed = "move";
                          }}
                          onDragEnd={() => {
                            setDragId(null);
                            setDropStage(null);
                          }}
                          className={`group cursor-grab rounded-2xl bg-white p-4 shadow-xs ring-1 ring-sand-200/90 transition hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing ${
                            dragId === lead.id ? "opacity-50" : ""
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedId(lead.id)}
                              className="cursor-pointer text-start text-sm font-bold text-ink-900 hover:text-brand-700"
                            >
                              {lead.fullName}
                            </button>
                            <span className="text-ink-400 opacity-60 group-hover:opacity-100">
                              <GripVertical className="h-4 w-4" />
                            </span>
                          </div>

                          <div className="mt-2.5 space-y-1 text-xs text-ink-500">
                            {lead.company && (
                              <div className="flex items-center gap-1.5 font-medium text-ink-700">
                                <Building2 className="h-3.5 w-3.5 text-brand-600" /> {lead.company}
                              </div>
                            )}
                            <div className="flex items-center gap-1.5" dir="ltr">
                              <Mail className="h-3.5 w-3.5" /> <span className="truncate">{lead.email}</span>
                            </div>
                            {lead.phone && (
                              <div className="flex items-center gap-1.5" dir="ltr">
                                <Phone className="h-3.5 w-3.5" /> {lead.phone}
                              </div>
                            )}
                            {lead.budget && (
                              <div className="flex items-center gap-1.5 font-bold text-sage-700">
                                <Wallet className="h-3.5 w-3.5" /> ${lead.budget}
                              </div>
                            )}
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            <Badge
                              label={dict.dash.crm.sources[lead.source as keyof typeof dict.dash.crm.sources] ?? lead.source}
                              tone="slate"
                            />
                            {serviceTitle && <Badge label={serviceTitle} tone="teal" />}
                          </div>

                          {owner && (
                            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-ink-500">
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-800">
                                {owner.fullName.slice(0, 1)}
                              </span>
                              {owner.fullName}
                            </div>
                          )}

                          <div className="mt-3.5 flex items-center justify-between border-t border-sand-200 pt-3">
                            <button
                              type="button"
                              onClick={() => setSelectedId(lead.id)}
                              className="cursor-pointer text-xs font-bold text-brand-700 hover:text-brand-950"
                            >
                              {dict.common.viewDetails}
                            </button>

                            {lead.status !== "won" ? (
                              <button
                                type="button"
                                onClick={() => handleConvert(lead.id)}
                                className="cursor-pointer text-xs font-bold text-sage-700 hover:text-sage-600"
                              >
                                {dict.dash.crm.convert}
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-sage-700">
                                <CheckCircle2 className="h-3.5 w-3.5" /> {dict.dash.crm.converted}
                              </span>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Structured CRM Table View */
        <div className="overflow-hidden rounded-3xl border border-sand-300/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px]">
              <thead className="border-b border-sand-200 bg-sand-50">
                <tr>
                  <th className="table-th">{dict.dash.crm.fullName}</th>
                  <th className="table-th">{dict.dash.crm.service}</th>
                  <th className="table-th">{dict.dash.crm.budget}</th>
                  <th className="table-th">{dict.dash.crm.source}</th>
                  <th className="table-th">{dict.dash.crm.assign}</th>
                  <th className="table-th">{dict.common.status}</th>
                  <th className="table-th">{dict.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200">
                {filtered.map((lead) => {
                  const owner = team.find((m) => m.id === lead.assignedEmployeeId);
                  const serviceTitle = dict.services.items.find((i) => i.key === lead.service)?.title;
                  return (
                    <tr key={lead.id} className="hover:bg-sand-50/70">
                      <td className="table-td">
                        <button
                          type="button"
                          onClick={() => setSelectedId(lead.id)}
                          className="cursor-pointer text-start font-bold text-ink-900 hover:text-brand-700"
                        >
                          {lead.fullName}
                        </button>
                        <div className="text-xs text-ink-500">{lead.company || lead.email}</div>
                      </td>
                      <td className="table-td">{serviceTitle || "—"}</td>
                      <td className="table-td font-semibold text-ink-900" dir="ltr">
                        {lead.budget ? `$${lead.budget}` : "—"}
                      </td>
                      <td className="table-td">
                        <Badge
                          label={dict.dash.crm.sources[lead.source as keyof typeof dict.dash.crm.sources] ?? lead.source}
                          tone="slate"
                        />
                      </td>
                      <td className="table-td">{owner?.fullName ?? "—"}</td>
                      <td className="table-td">
                        <select
                          value={lead.status}
                          onChange={(e) => moveLeadToStage(lead.id, e.target.value)}
                          className="select-styled !w-auto !py-1.5 text-xs font-bold"
                        >
                          {stages.map((s) => (
                            <option key={s} value={s}>{dict.dash.crm.stages[s]}</option>
                          ))}
                        </select>
                      </td>
                      <td className="table-td">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedId(lead.id)}
                            className="cursor-pointer text-xs font-bold text-brand-700 hover:underline"
                          >
                            {dict.common.viewDetails}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(lead.id)}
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
          </div>
        </div>
      )}

      {/* Slide-Over Lead Detail Drawer */}
      {selectedLead && (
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
                <div className="text-xs font-semibold text-gold-300">{dict.dash.crm.detailsTitle}</div>
                <h2 className="mt-0.5 text-xl font-extrabold">{selectedLead.fullName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-6 flex flex-wrap items-center gap-2">
                <Badge
                  label={dict.dash.crm.stages[selectedLead.status as keyof typeof dict.dash.crm.stages] ?? selectedLead.status}
                  tone={stageTone[selectedLead.status] ?? "slate"}
                />
                <Badge
                  label={dict.dash.crm.sources[selectedLead.source as keyof typeof dict.dash.crm.sources] ?? selectedLead.source}
                  tone="slate"
                />
                <span className="text-xs text-ink-500">{formatDate(selectedLead.createdAt, lang)}</span>
              </div>

              <div className="mb-6 grid gap-3 rounded-2xl bg-sand-50 p-4 text-sm sm:grid-cols-2">
                <div>
                  <div className="text-xs text-ink-500">{dict.common.email}</div>
                  <div className="font-semibold text-ink-900" dir="ltr">{selectedLead.email}</div>
                </div>
                <div>
                  <div className="text-xs text-ink-500">{dict.common.company}</div>
                  <div className="font-semibold text-ink-900">{selectedLead.company || "—"}</div>
                </div>
                <div>
                  <div className="text-xs text-ink-500">{dict.common.phone}</div>
                  <div className="font-semibold text-ink-900" dir="ltr">{selectedLead.phone || "—"}</div>
                </div>
                <div>
                  <div className="text-xs text-ink-500">{dict.dash.crm.budget}</div>
                  <div className="font-bold text-sage-700">
                    {selectedLead.budget
                      ? formatMoney(parseBudgetCents(selectedLead.budget), lang)
                      : "—"}
                  </div>
                </div>
              </div>

              <form onSubmit={handleSaveDrawer} className="space-y-4">
                <input type="hidden" name="lang" value={lang} />
                <div>
                  <label className="label">{dict.common.status}</label>
                  <select name="status" defaultValue={selectedLead.status} className="select-styled">
                    {stages.map((s) => (
                      <option key={s} value={s}>{dict.dash.crm.stages[s]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">{dict.dash.crm.assign}</label>
                  <select
                    name="assignedEmployeeId"
                    defaultValue={selectedLead.assignedEmployeeId ?? ""}
                    className="select-styled"
                  >
                    <option value="">—</option>
                    {team.map((m) => (
                      <option key={m.id} value={m.id}>{m.fullName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">{dict.dash.crm.budget}</label>
                  <input name="budget" defaultValue={selectedLead.budget ?? ""} dir="ltr" className="input" />
                </div>
                <div>
                  <label className="label">{dict.common.notes}</label>
                  <textarea name="message" rows={4} defaultValue={selectedLead.message ?? ""} className="input" />
                </div>
                <button type="submit" className="btn-primary w-full">
                  {dict.common.save}
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sand-200 pt-5">
                <div className="flex flex-wrap gap-2">
                  {selectedLead.status !== "won" && (
                    <button
                      type="button"
                      onClick={() => handleConvert(selectedLead.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-sage-600 px-4 py-2 text-xs font-bold text-white hover:bg-sage-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> {dict.dash.crm.convert}
                    </button>
                  )}
                  <a
                    href={`/${lang}/dashboard/contracts?new=1&title=${encodeURIComponent(`Contract — ${selectedLead.company || selectedLead.fullName}`)}&value=${encodeURIComponent(selectedLead.budget ?? "")}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-4 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100"
                  >
                    <FileSignature className="h-3.5 w-3.5" /> {dict.dash.crm.createContractAction}
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(selectedLead.id)}
                  className="cursor-pointer text-xs font-bold text-rose-600 hover:underline"
                >
                  {dict.common.delete}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
