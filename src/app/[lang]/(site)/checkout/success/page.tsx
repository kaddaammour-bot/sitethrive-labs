import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { CheckCircle2, Clock, XCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { markOrderPaid } from "@/lib/orders";
import { formatDate, formatMoney } from "@/lib/format";
import { PrintButton } from "@/components/print-button";

export const metadata = { title: "Order Confirmation" };

async function confirmStripeSession(sessionId: string) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as { payment_status?: string; status?: string };
  } catch {
    return null;
  }
}

export default async function CheckoutSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ order?: string; session_id?: string; demo?: string; bank?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);
  const sp = await searchParams;

  const orderId = Number(sp.order);
  if (!Number.isInteger(orderId) || orderId <= 0) notFound();

  if (sp.session_id) {
    const session = await confirmStripeSession(sp.session_id);
    if (session?.payment_status === "paid") {
      await markOrderPaid(orderId);
    }
  }

  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (!order) notFound();

  const state: "paid" | "pending" | "failed" =
    order.status === "paid" ? "paid" : order.status === "failed" || order.status === "cancelled" ? "failed" : "pending";

  const view = {
    paid: {
      icon: CheckCircle2,
      color: "text-sage-700 bg-sage-100 ring-sage-200",
      badge: "bg-sage-50 text-sage-700 border-sage-200",
      title: t.checkout.successTitle,
      desc: t.checkout.successDesc,
    },
    pending: {
      icon: Clock,
      color: "text-gold-600 bg-gold-100 ring-gold-200",
      badge: "bg-gold-50 text-gold-600 border-gold-200",
      title: t.checkout.pendingTitle,
      desc: t.checkout.pendingDesc,
    },
    failed: {
      icon: XCircle,
      color: "text-rose-600 bg-rose-100 ring-rose-200",
      badge: "bg-rose-50 text-rose-600 border-rose-200",
      title: t.checkout.failedTitle,
      desc: t.checkout.failedDesc,
    },
  }[state];
  const Icon = view.icon;

  return (
    <section className="mx-auto max-w-3xl px-5 py-16 lg:py-22">
      <div className="text-center">
        <span className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ring-8 ${view.color}`}>
          <Icon className="h-10 w-10" />
        </span>
        <h1 className="mt-7 text-3xl font-extrabold tracking-tight md:text-4xl">{view.title}</h1>
        <p className="mx-auto mt-3 max-w-xl text-base leading-8 text-ink-700 md:text-lg">{view.desc}</p>
      </div>

      {/* Printable Official Receipt Card */}
      <div className="card-elevated mx-auto mt-10 overflow-hidden !p-0">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand-200 bg-brand-950 px-7 py-5 text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-gold-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-extrabold tracking-wide">SiteThrive Labs</div>
              <div className="text-xs text-brand-200/75">{t.checkout.orderRef} #{order.id.toString().padStart(5, "0")}</div>
            </div>
          </div>
          <span className={`rounded-full border px-3 py-1 text-xs font-bold ${view.badge}`}>
            {t.dash.orders.statuses[order.status as keyof typeof t.dash.orders.statuses] ?? order.status}
          </span>
        </div>

        <dl className="grid gap-5 p-7 text-sm sm:grid-cols-2 md:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold text-ink-500">{t.checkout.plan}</dt>
            <dd className="mt-1 text-base font-extrabold text-brand-800">{order.planName}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-500">{t.checkout.total}</dt>
            <dd className="mt-1 text-base font-extrabold text-ink-900">{formatMoney(order.amountCents, l, order.currency)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-500">{t.checkout.date}</dt>
            <dd className="mt-1 font-semibold text-ink-900">{formatDate(order.createdAt, l)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-500">{t.checkout.fullName}</dt>
            <dd className="mt-1 font-semibold text-ink-900">{order.customerName}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-500">{t.checkout.email}</dt>
            <dd className="mt-1 font-semibold text-ink-900" dir="ltr">{order.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-500">{t.checkout.paymentMethodLabel}</dt>
            <dd className="mt-1 font-semibold text-ink-900">
              {t.dash.orders.methods[order.paymentMethod as keyof typeof t.dash.orders.methods] ?? order.paymentMethod}
            </dd>
          </div>
          {order.company && (
            <div>
              <dt className="text-xs font-semibold text-ink-500">{t.checkout.company}</dt>
              <dd className="mt-1 font-semibold text-ink-900">{order.company}</dd>
            </div>
          )}
          {order.country && (
            <div>
              <dt className="text-xs font-semibold text-ink-500">{t.checkout.country}</dt>
              <dd className="mt-1 font-semibold text-ink-900">{order.country}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="no-print mt-8 flex flex-wrap items-center justify-center gap-3">
        <PrintButton label={t.checkout.printReceipt} />
        <Link href={`/${l}/pricing`} className="btn-ghost">
          {t.checkout.backToPricing}
        </Link>
        <Link href={`/${l}/login`} className="btn-primary">
          {t.checkout.goDashboard} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>
      {sp.demo === "1" && (
        <p className="no-print mt-6 text-center text-xs text-ink-500">{t.checkout.demoNote}</p>
      )}
    </section>
  );
}
