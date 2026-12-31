"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, Printer, Search, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { formatDate, formatMoney } from "@/lib/format";
import { Badge, EmptyState, TableShell, type Tone } from "./ui";
import { updateOrderStatus } from "@/app/[lang]/dashboard/actions";

export type OrderRow = {
  id: number;
  planKey: string;
  planName: string;
  amountCents: number;
  currency: string;
  customerName: string;
  email: string;
  company: string | null;
  phone: string | null;
  country: string | null;
  paymentMethod: string;
  status: string;
  createdAt: string;
};

const statuses = ["pending", "paid", "failed", "cancelled"] as const;
const statusTone: Record<string, Tone> = { pending: "amber", paid: "green", failed: "red", cancelled: "slate" };

export function OrdersManager({
  lang,
  dict,
  initialOrders,
}: {
  lang: Locale;
  dict: Dict;
  initialOrders: OrderRow[];
}) {
  const router = useRouter();
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [receipt, setReceipt] = useState<OrderRow | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (q) {
        const hay = `#${o.id} ${o.customerName} ${o.email} ${o.company ?? ""} ${o.planName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, search, statusFilter]);

  function changeStatus(id: number, next: string) {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: next } : o)));
    const fd = new FormData();
    fd.set("id", String(id));
    fd.set("status", next);
    startTransition(async () => {
      await updateOrderStatus(fd);
      router.refresh();
    });
  }

  return (
    <div className={isPending ? "opacity-90" : ""}>
      {/* Search & Status Tabs */}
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
              {st === "all" ? dict.common.all : dict.dash.orders.statuses[st]}
            </button>
          ))}
        </div>
        <div className="relative min-w-[240px]">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={dict.dash.orders.searchPlaceholder}
            className="input !py-2 ps-10 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState text={dict.common.noResults} />
      ) : (
        <TableShell>
          <table className="w-full min-w-[980px]">
            <thead className="border-b border-sand-200 bg-sand-50">
              <tr>
                <th className="table-th">#</th>
                <th className="table-th">{dict.dash.orders.plan}</th>
                <th className="table-th">{dict.dash.orders.customer}</th>
                <th className="table-th">{dict.dash.orders.amount}</th>
                <th className="table-th">{dict.dash.orders.method}</th>
                <th className="table-th">{dict.dash.orders.date}</th>
                <th className="table-th">{dict.common.status}</th>
                <th className="table-th">{dict.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-sand-50/70">
                  <td className="table-td font-mono text-xs font-bold text-brand-700">
                    #{o.id.toString().padStart(5, "0")}
                  </td>
                  <td className="table-td">
                    <Badge label={o.planName} tone={o.planKey === "scale" ? "violet" : o.planKey === "growth" ? "teal" : "blue"} />
                  </td>
                  <td className="table-td">
                    <div className="font-bold text-ink-900">{o.customerName}</div>
                    <div className="text-xs text-ink-500" dir="ltr">{o.email}</div>
                  </td>
                  <td className="table-td font-extrabold text-ink-900">{formatMoney(o.amountCents, lang, o.currency)}</td>
                  <td className="table-td">
                    {dict.dash.orders.methods[o.paymentMethod as keyof typeof dict.dash.orders.methods] ?? o.paymentMethod}
                  </td>
                  <td className="table-td text-xs">{formatDate(o.createdAt, lang)}</td>
                  <td className="table-td">
                    <Badge
                      label={dict.dash.orders.statuses[o.status as keyof typeof dict.dash.orders.statuses] ?? o.status}
                      tone={statusTone[o.status] ?? "slate"}
                    />
                  </td>
                  <td className="table-td">
                    <div className="flex flex-wrap items-center gap-2">
                      {o.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => changeStatus(o.id, "paid")}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-sage-600 px-3 py-1 text-xs font-bold text-white transition hover:bg-sage-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> {dict.dash.orders.markPaid}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setReceipt(o)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800 hover:bg-brand-100"
                      >
                        <Eye className="h-3.5 w-3.5" /> {dict.dash.orders.receipt}
                      </button>
                      <select
                        value={o.status}
                        onChange={(e) => changeStatus(o.id, e.target.value)}
                        className="select-styled !w-auto !py-1 text-xs"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>{dict.dash.orders.statuses[s]}</option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableShell>
      )}

      {/* Printable Order Receipt Modal */}
      {receipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/65 p-4 backdrop-blur-xs"
          onClick={() => setReceipt(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-[2rem] border border-sand-300 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-brand-950 px-6 py-5 text-white">
              <div>
                <div className="text-xs font-bold text-gold-300">SiteThrive Labs</div>
                <div className="font-mono text-sm font-extrabold">
                  {dict.checkout.orderRef} #{receipt.id.toString().padStart(5, "0")}
                </div>
              </div>
              <div className="no-print flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/25"
                >
                  <Printer className="h-3.5 w-3.5" /> {dict.common.print}
                </button>
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <dl className="grid gap-4 p-6 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-ink-500">{dict.dash.orders.customer}</dt>
                <dd className="mt-0.5 font-bold text-ink-900">{receipt.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-500">{dict.common.email}</dt>
                <dd className="mt-0.5 font-semibold text-ink-900" dir="ltr">{receipt.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-500">{dict.dash.orders.plan}</dt>
                <dd className="mt-0.5 font-bold text-brand-800">{receipt.planName}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-500">{dict.dash.orders.amount}</dt>
                <dd className="mt-0.5 text-lg font-extrabold text-ink-900">
                  {formatMoney(receipt.amountCents, lang, receipt.currency)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-500">{dict.common.company}</dt>
                <dd className="mt-0.5 font-semibold text-ink-900">{receipt.company || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-500">{dict.dash.orders.date}</dt>
                <dd className="mt-0.5 font-semibold text-ink-900">{formatDate(receipt.createdAt, lang)}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
