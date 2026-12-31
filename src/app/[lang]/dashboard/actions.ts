"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { clients, contracts, employees, leads, orders, tasks } from "@/db/schema";
import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { markOrderPaid } from "@/lib/orders";
import { isLocale } from "@/i18n/config";

export async function logout(fd: FormData) {
  const lang = String(fd.get("lang") ?? "");
  await clearSessionCookie();
  redirect(`/${isLocale(lang) ? lang : "ar"}/login`);
}

async function requireUser() {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

function str(fd: FormData, key: string, max = 200) {
  return String(fd.get(key) ?? "").trim().slice(0, max);
}

function id(fd: FormData, key = "id") {
  const n = Number(fd.get(key));
  return Number.isInteger(n) && n > 0 ? n : null;
}

function optId(fd: FormData, key: string) {
  const raw = str(fd, key, 20);
  if (!raw) return null;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function pick<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

function refresh() {
  revalidatePath("/", "layout");
}

const EMPLOYEE_STATUS = ["active", "on_leave", "left"] as const;
const CLIENT_STATUS = ["prospect", "active", "inactive"] as const;
const TASK_STATUS = ["todo", "in_progress", "review", "done"] as const;
const TASK_PRIORITY = ["low", "medium", "high"] as const;
const LEAD_STATUS = ["new", "contacted", "qualified", "proposal", "won", "lost"] as const;
const CONTRACT_STATUS = ["draft", "sent", "signed", "cancelled"] as const;
const ORDER_STATUS = ["pending", "paid", "failed", "cancelled"] as const;

/* ---------- Employees ---------- */

export async function createEmployee(fd: FormData) {
  await requireUser();
  const fullName = str(fd, "fullName", 120);
  const position = str(fd, "position", 120);
  if (!fullName || !position) return;
  await db.insert(employees).values({
    fullName,
    email: str(fd, "email", 180).toLowerCase(),
    phone: str(fd, "phone", 40) || null,
    position,
    department: str(fd, "department", 80) || "general",
    status: "active",
    hireDate: str(fd, "hireDate", 20) || null,
  });
  refresh();
}

export async function updateEmployeeStatus(fd: FormData) {
  await requireUser();
  const empId = id(fd);
  if (!empId) return;
  await db
    .update(employees)
    .set({ status: pick(str(fd, "status", 20), EMPLOYEE_STATUS, "active") })
    .where(eq(employees.id, empId));
  refresh();
}

export async function deleteEmployee(fd: FormData) {
  await requireUser();
  const empId = id(fd);
  if (empId) await db.delete(employees).where(eq(employees.id, empId));
  refresh();
}

/* ---------- Clients ---------- */

export async function createClient(fd: FormData) {
  await requireUser();
  const companyName = str(fd, "companyName", 180);
  if (!companyName) return;
  await db.insert(clients).values({
    companyName,
    contactName: str(fd, "contactName", 120) || null,
    email: str(fd, "email", 180).toLowerCase() || null,
    phone: str(fd, "phone", 40) || null,
    country: str(fd, "country", 80) || null,
    industry: str(fd, "industry", 80) || null,
    status: pick(str(fd, "status", 20), CLIENT_STATUS, "active"),
    notes: str(fd, "notes", 2000) || null,
  });
  refresh();
}

export async function updateClientStatus(fd: FormData) {
  await requireUser();
  const clientId = id(fd);
  if (!clientId) return;
  await db
    .update(clients)
    .set({ status: pick(str(fd, "status", 20), CLIENT_STATUS, "active") })
    .where(eq(clients.id, clientId));
  refresh();
}

export async function deleteClient(fd: FormData) {
  await requireUser();
  const clientId = id(fd);
  if (clientId) await db.delete(clients).where(eq(clients.id, clientId));
  refresh();
}

/* ---------- Tasks ---------- */

export async function createTask(fd: FormData) {
  await requireUser();
  const title = str(fd, "title", 200);
  if (!title) return;
  await db.insert(tasks).values({
    title,
    description: str(fd, "description", 2000) || null,
    status: "todo",
    priority: pick(str(fd, "priority", 20), TASK_PRIORITY, "medium"),
    dueDate: str(fd, "dueDate", 20) || null,
    employeeId: optId(fd, "employeeId"),
    clientId: optId(fd, "clientId"),
  });
  refresh();
}

export async function updateTaskStatus(fd: FormData) {
  await requireUser();
  const taskId = id(fd);
  if (!taskId) return;
  await db
    .update(tasks)
    .set({ status: pick(str(fd, "status", 20), TASK_STATUS, "todo"), updatedAt: new Date() })
    .where(eq(tasks.id, taskId));
  refresh();
}

export async function deleteTask(fd: FormData) {
  await requireUser();
  const taskId = id(fd);
  if (taskId) await db.delete(tasks).where(eq(tasks.id, taskId));
  refresh();
}

/* ---------- CRM / Leads ---------- */

export async function createLead(fd: FormData) {
  await requireUser();
  const fullName = str(fd, "fullName", 120);
  const email = str(fd, "email", 180).toLowerCase();
  if (!fullName || !email) return;
  await db.insert(leads).values({
    fullName,
    email,
    phone: str(fd, "phone", 40) || null,
    company: str(fd, "company", 180) || null,
    service: str(fd, "service", 80) || null,
    budget: str(fd, "budget", 40) || null,
    message: str(fd, "message", 2000) || null,
    source: "manual",
    status: "new",
    assignedEmployeeId: optId(fd, "assignedEmployeeId"),
  });
  refresh();
}

export async function updateLeadStage(fd: FormData) {
  await requireUser();
  const leadId = id(fd);
  if (!leadId) return;
  await db
    .update(leads)
    .set({ status: pick(str(fd, "status", 20), LEAD_STATUS, "new"), updatedAt: new Date() })
    .where(eq(leads.id, leadId));
  refresh();
}

export async function updateLeadDetails(fd: FormData) {
  await requireUser();
  const leadId = id(fd);
  if (!leadId) return;
  await db
    .update(leads)
    .set({
      status: pick(str(fd, "status", 20), LEAD_STATUS, "new"),
      budget: str(fd, "budget", 40) || null,
      assignedEmployeeId: optId(fd, "assignedEmployeeId"),
      message: str(fd, "message", 2000) || null,
      updatedAt: new Date(),
    })
    .where(eq(leads.id, leadId));
  refresh();
}

export async function convertLead(fd: FormData) {
  await requireUser();
  const leadId = id(fd);
  if (!leadId) return;
  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1);
  if (!lead) return;

  const [existing] = await db.select({ id: clients.id }).from(clients).where(eq(clients.email, lead.email)).limit(1);
  if (!existing) {
    await db.insert(clients).values({
      companyName: lead.company || lead.fullName,
      contactName: lead.fullName,
      email: lead.email,
      phone: lead.phone,
      status: "active",
      notes: `Converted from lead #${lead.id}`,
    });
  }
  await db.update(leads).set({ status: "won", updatedAt: new Date() }).where(eq(leads.id, leadId));
  refresh();
}

export async function deleteLead(fd: FormData) {
  await requireUser();
  const leadId = id(fd);
  if (leadId) await db.delete(leads).where(eq(leads.id, leadId));
  refresh();
}

/* ---------- Contracts ---------- */

export async function createContract(fd: FormData) {
  await requireUser();
  const title = str(fd, "title", 200);
  if (!title) return;
  const amount = Number(str(fd, "value", 20).replace(/[^\d.]/g, ""));
  await db.insert(contracts).values({
    title,
    clientId: optId(fd, "clientId"),
    valueCents: Number.isFinite(amount) ? Math.round(amount * 100) : 0,
    currency: "USD",
    status: pick(str(fd, "status", 20), CONTRACT_STATUS, "draft"),
    startDate: str(fd, "startDate", 20) || null,
    endDate: str(fd, "endDate", 20) || null,
    notes: str(fd, "notes", 2000) || null,
  });
  refresh();
}

export async function updateContractStatus(fd: FormData) {
  await requireUser();
  const contractId = id(fd);
  if (!contractId) return;
  await db
    .update(contracts)
    .set({ status: pick(str(fd, "status", 20), CONTRACT_STATUS, "draft"), updatedAt: new Date() })
    .where(eq(contracts.id, contractId));
  refresh();
}

export async function deleteContract(fd: FormData) {
  await requireUser();
  const contractId = id(fd);
  if (contractId) await db.delete(contracts).where(eq(contracts.id, contractId));
  refresh();
}

/* ---------- Orders ---------- */

export async function updateOrderStatus(fd: FormData) {
  await requireUser();
  const orderId = id(fd);
  if (!orderId) return;
  const status = pick(str(fd, "status", 20), ORDER_STATUS, "pending");
  if (status === "paid") {
    await markOrderPaid(orderId);
  } else {
    await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, orderId));
  }
  refresh();
}
