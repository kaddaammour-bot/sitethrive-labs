import { sql } from "drizzle-orm";
import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
  index,
} from "drizzle-orm/pg-core";

const createdAt = timestamp("created_at", { withTimezone: true })
  .notNull()
  .default(sql`now()`);
const updatedAt = timestamp("updated_at", { withTimezone: true })
  .notNull()
  .default(sql`now()`);

/** Back-office login accounts (admins / managers). */
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 180 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 20 }).notNull().default("admin"),
  createdAt,
});

/** Team members (HR records). */
export const employees = pgTable("employees", {
  id: serial("id").primaryKey(),
  fullName: varchar("full_name", { length: 120 }).notNull(),
  email: varchar("email", { length: 180 }).notNull(),
  phone: varchar("phone", { length: 40 }),
  position: varchar("position", { length: 120 }).notNull(),
  department: varchar("department", { length: 80 }).notNull().default("general"),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active | on_leave | left
  hireDate: varchar("hire_date", { length: 20 }),
  createdAt,
});

/** Customers / accounts. */
export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  companyName: varchar("company_name", { length: 180 }).notNull(),
  contactName: varchar("contact_name", { length: 120 }),
  email: varchar("email", { length: 180 }),
  phone: varchar("phone", { length: 40 }),
  country: varchar("country", { length: 80 }),
  industry: varchar("industry", { length: 80 }),
  status: varchar("status", { length: 20 }).notNull().default("active"), // prospect | active | inactive
  notes: text("notes"),
  createdAt,
});

/** CRM leads / pipeline. */
export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    fullName: varchar("full_name", { length: 120 }).notNull(),
    company: varchar("company", { length: 180 }),
    email: varchar("email", { length: 180 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    source: varchar("source", { length: 40 }).notNull().default("website"),
    service: varchar("service", { length: 80 }),
    budget: varchar("budget", { length: 40 }),
    message: text("message"),
    status: varchar("status", { length: 20 }).notNull().default("new"), // new | contacted | qualified | proposal | won | lost
    assignedEmployeeId: integer("assigned_employee_id").references(() => employees.id, { onDelete: "set null" }),
    createdAt,
    updatedAt,
  },
  (t) => [index("leads_status_idx").on(t.status)],
);

/** Work items / tasks. */
export const tasks = pgTable(
  "tasks",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description"),
    status: varchar("status", { length: 20 }).notNull().default("todo"), // todo | in_progress | review | done
    priority: varchar("priority", { length: 20 }).notNull().default("medium"), // low | medium | high
    dueDate: varchar("due_date", { length: 20 }),
    employeeId: integer("employee_id").references(() => employees.id, { onDelete: "set null" }),
    clientId: integer("client_id").references(() => clients.id, { onDelete: "set null" }),
    createdAt,
    updatedAt,
  },
  (t) => [index("tasks_status_idx").on(t.status)],
);

/** Contracts with clients. Values stored in cents. */
export const contracts = pgTable("contracts", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  clientId: integer("client_id").references(() => clients.id, { onDelete: "set null" }),
  valueCents: integer("value_cents").notNull().default(0),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  status: varchar("status", { length: 20 }).notNull().default("draft"), // draft | sent | signed | cancelled
  startDate: varchar("start_date", { length: 20 }),
  endDate: varchar("end_date", { length: 20 }),
  notes: text("notes"),
  createdAt,
  updatedAt,
});

/** Orders created from the pricing / checkout flow. */
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  planKey: varchar("plan_key", { length: 40 }).notNull(),
  planName: varchar("plan_name", { length: 120 }).notNull(),
  amountCents: integer("amount_cents").notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  customerName: varchar("customer_name", { length: 120 }).notNull(),
  email: varchar("email", { length: 180 }).notNull(),
  company: varchar("company", { length: 180 }),
  phone: varchar("phone", { length: 40 }),
  country: varchar("country", { length: 80 }),
  locale: varchar("locale", { length: 5 }).notNull().default("ar"),
  paymentMethod: varchar("payment_method", { length: 30 }).notNull().default("card"),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending | paid | failed | cancelled
  stripeSessionId: varchar("stripe_session_id", { length: 200 }),
  createdAt,
  updatedAt,
});
