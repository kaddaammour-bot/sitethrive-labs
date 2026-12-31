import { notFound } from "next/navigation";
import { desc, sql, eq } from "drizzle-orm";
import { Clock, CreditCard, Sparkles, Wallet } from "lucide-react";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { formatMoney } from "@/lib/format";
import { PageHeader, Stat } from "@/components/dash/ui";
import { OrdersManager } from "@/components/dash/orders-manager";

export default async function OrdersPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);

  const [rows, paid, pending] = await Promise.all([
    db.select().from(orders).orderBy(desc(orders.createdAt)),
    db
      .select({ total: sql<number>`coalesce(sum(amount_cents),0)::int`, n: sql<number>`count(*)::int` })
      .from(orders)
      .where(eq(orders.status, "paid")),
    db
      .select({ total: sql<number>`coalesce(sum(amount_cents),0)::int`, n: sql<number>`count(*)::int` })
      .from(orders)
      .where(eq(orders.status, "pending")),
  ]);

  const serialized = rows.map((r) => ({
    id: r.id,
    planKey: r.planKey,
    planName: r.planName,
    amountCents: r.amountCents,
    currency: r.currency,
    customerName: r.customerName,
    email: r.email,
    company: r.company,
    phone: r.phone,
    country: r.country,
    paymentMethod: r.paymentMethod,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <>
      <PageHeader title={t.dash.orders.title} subtitle={t.dash.orders.subtitle} />

      <div className="mb-7 grid gap-4 md:grid-cols-3">
        <Stat
          label={t.dash.orders.totalPaid}
          value={formatMoney(paid[0]?.total ?? 0, l)}
          hint={`${paid[0]?.n ?? 0} ${t.dash.orders.statuses.paid}`}
          icon={<Wallet className="h-5 w-5" />}
          tone="sage"
        />
        <Stat
          label={t.dash.orders.pendingValue}
          value={formatMoney(pending[0]?.total ?? 0, l)}
          hint={`${pending[0]?.n ?? 0} ${t.dash.orders.statuses.pending}`}
          icon={<Clock className="h-5 w-5" />}
          tone="gold"
        />
        <Stat
          label={t.dash.orders.title}
          value={rows.length}
          icon={<CreditCard className="h-5 w-5" />}
          tone="teal"
        />
      </div>

      {/* Plan Mix Summary Pills */}
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-sand-300/75 bg-white px-5 py-3.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold text-ink-700">
          <Sparkles className="h-3.5 w-3.5 text-gold-500" /> {t.dash.orders.plan}:
        </span>
        {(["launch", "growth", "scale"] as const).map((pk) => {
          const count = rows.filter((r) => r.planKey === pk).length;
          return (
            <span key={pk} className="rounded-full bg-sand-100 px-3 py-1 font-bold text-ink-700">
              {t.pricing.plans[pk].name}: <span className="text-brand-700">{count}</span>
            </span>
          );
        })}
      </div>

      <OrdersManager lang={l} dict={t} initialOrders={serialized} />
    </>
  );
}
