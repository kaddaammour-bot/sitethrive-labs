import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { clients, leads, orders } from "@/db/schema";

/**
 * Marks an order as paid (idempotent) and syncs it with CRM:
 * - creates or activates the matching client
 * - records a "won" lead so the sale appears in the pipeline
 */
export async function markOrderPaid(orderId: number) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (!order || order.status === "paid") return order ?? null;

  await db
    .update(orders)
    .set({ status: "paid", updatedAt: new Date() })
    .where(eq(orders.id, orderId));

  const [existingClient] = await db
    .select({ id: clients.id })
    .from(clients)
    .where(eq(clients.email, order.email))
    .limit(1);

  if (existingClient) {
    await db.update(clients).set({ status: "active" }).where(eq(clients.id, existingClient.id));
  } else {
    await db.insert(clients).values({
      companyName: order.company || order.customerName,
      contactName: order.customerName,
      email: order.email,
      phone: order.phone,
      country: order.country,
      status: "active",
      notes: `Order #${order.id} — ${order.planName}`,
    });
  }

  const [existingLead] = await db
    .select({ id: leads.id })
    .from(leads)
    .where(and(eq(leads.email, order.email), eq(leads.source, "checkout")))
    .limit(1);

  if (!existingLead) {
    await db.insert(leads).values({
      fullName: order.customerName,
      company: order.company,
      email: order.email,
      phone: order.phone,
      source: "checkout",
      service: order.planKey,
      budget: String(order.amountCents / 100),
      message: `Paid order #${order.id} (${order.planName})`,
      status: "won",
    });
  }

  return order;
}
