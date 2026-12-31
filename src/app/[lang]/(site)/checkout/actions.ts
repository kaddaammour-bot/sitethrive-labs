"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isLocale } from "@/i18n/config";
import { convertCents, getPlan, isCurrency } from "@/lib/plans";
import { markOrderPaid } from "@/lib/orders";

const planNames: Record<string, string> = { launch: "Launch", growth: "Growth", scale: "Scale" };

function clean(value: FormDataEntryValue | null, max = 180) {
  return String(value ?? "").trim().slice(0, max);
}

export async function startCheckout(formData: FormData) {
  const lang = clean(formData.get("lang"), 5);
  const planKey = clean(formData.get("plan"), 40);
  const currencyRaw = clean(formData.get("currency"), 5).toUpperCase();
  const currency = isCurrency(currencyRaw) ? currencyRaw : "USD";
  const safeLang = isLocale(lang) ? lang : "ar";

  const plan = getPlan(planKey);
  if (!plan) redirect(`/${safeLang}/pricing`);

  const fullName = clean(formData.get("fullName"), 120);
  const email = clean(formData.get("email"), 180).toLowerCase();
  const company = clean(formData.get("company"));
  const phone = clean(formData.get("phone"), 40);
  const country = clean(formData.get("country"), 80);
  const paymentMethod = clean(formData.get("paymentMethod"), 30) === "bank" ? "bank" : "card";
  const accepted = formData.get("terms") === "on";

  if (!fullName || !/^\S+@\S+\.\S+$/.test(email) || !accepted) {
    redirect(`/${safeLang}/checkout/${plan.key}?currency=${currency}&error=invalid`);
  }

  const amountCents = convertCents(plan.priceCents, currency);

  const [order] = await db
    .insert(orders)
    .values({
      planKey: plan.key,
      planName: planNames[plan.key],
      amountCents,
      currency,
      customerName: fullName,
      email,
      company: company || null,
      phone: phone || null,
      country: country || null,
      locale: safeLang,
      paymentMethod,
      status: "pending",
    })
    .returning({ id: orders.id });

  if (paymentMethod === "bank") {
    redirect(`/${safeLang}/checkout/success?order=${order.id}&bank=1`);
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;

  if (!stripeKey) {
    await markOrderPaid(order.id);
    redirect(`/${safeLang}/checkout/success?order=${order.id}&demo=1`);
  }

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${proto}://${host}`;

  const zeroDecimal = currency === "SAR" ? false : false;
  const body = new URLSearchParams({
    mode: "payment",
    success_url: `${origin}/${safeLang}/checkout/success?order=${order.id}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/${safeLang}/checkout/${plan.key}?currency=${currency}&cancelled=1`,
    customer_email: email,
    client_reference_id: String(order.id),
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": currency.toLowerCase(),
    "line_items[0][price_data][unit_amount]": String(zeroDecimal ? amountCents : amountCents),
    "line_items[0][price_data][product_data][name]": `SiteThrive Labs — ${planNames[plan.key]}`,
    "metadata[orderId]": String(order.id),
  });

  let checkoutUrl: string | null = null;
  let sessionId: string | null = null;
  try {
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      cache: "no-store",
    });
    const data = (await res.json()) as { id?: string; url?: string | null };
    if (res.ok && data.url) {
      checkoutUrl = data.url;
      sessionId = data.id ?? null;
    }
  } catch {
    checkoutUrl = null;
  }

  if (!checkoutUrl) {
    await db.update(orders).set({ status: "failed", updatedAt: new Date() }).where(eq(orders.id, order.id));
    redirect(`/${safeLang}/checkout/${plan.key}?currency=${currency}&error=gateway`);
  }

  await db
    .update(orders)
    .set({ stripeSessionId: sessionId, updatedAt: new Date() })
    .where(eq(orders.id, order.id));

  redirect(checkoutUrl);
}
