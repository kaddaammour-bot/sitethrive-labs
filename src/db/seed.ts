/**
 * Seeds the database with an admin account and realistic sample data.
 * Safe to re-run: it does nothing if an admin user already exists.
 *
 * Usage: DATABASE_URL=... npx tsx src/db/seed.ts
 */
import { randomBytes, scryptSync } from "node:crypto";
import { count } from "drizzle-orm";
import { db, pool } from "./index";
import { clients, contracts, employees, leads, orders, tasks, users } from "./schema";

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

function daysFromNow(n: number) {
  return new Date(Date.now() + n * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

async function main() {
  const [{ n }] = await db.select({ n: count() }).from(users);
  if (Number(n) > 0) {
    console.log("Seed skipped: users already exist.");
    return;
  }

  await db.insert(users).values({
    name: "SiteThrive Admin",
    email: "admin@sitethrive-labs.com",
    passwordHash: hashPassword("Admin@2026"),
    role: "admin",
  });

  const team = await db
    .insert(employees)
    .values([
      { fullName: "Sara Al-Otaibi", email: "sara@sitethrive-labs.com", phone: "+966500000001", position: "Lead UI/UX Designer", department: "design", status: "active", hireDate: "2023-02-12" },
      { fullName: "Omar Khalid", email: "omar@sitethrive-labs.com", phone: "+966500000002", position: "Senior Full-stack Developer", department: "development", status: "active", hireDate: "2022-09-01" },
      { fullName: "Maya Haddad", email: "maya@sitethrive-labs.com", phone: "+966500000003", position: "SEO & Growth Specialist", department: "marketing", status: "active", hireDate: "2024-01-15" },
      { fullName: "Faisal Nasser", email: "faisal@sitethrive-labs.com", phone: "+966500000004", position: "Account Executive", department: "sales", status: "on_leave", hireDate: "2023-06-20" },
    ])
    .returning();

  const customers = await db
    .insert(clients)
    .values([
      { companyName: "Nour Real Estate", contactName: "Sara Al-Harbi", email: "sara@nour-re.com", phone: "+966555000111", country: "KSA", industry: "Real estate", status: "active", notes: "Corporate website and lead dashboard." },
      { companyName: "Flora Store", contactName: "Ahmed Al-Mutairi", email: "ahmed@florastore.com", phone: "+966555000222", country: "UAE", industry: "E-commerce", status: "active", notes: "Brand identity and online store." },
      { companyName: "Atlas Consulting", contactName: "Lina Haddad", email: "lina@atlas-consulting.com", phone: "+20100000333", country: "Egypt", industry: "Consulting", status: "prospect", notes: "Interested in the Scale plan." },
    ])
    .returning();

  await db.insert(leads).values([
    { fullName: "Youssef Amin", company: "Amin Medical", email: "youssef@aminmed.com", phone: "+201001112233", source: "website", service: "web", budget: "4000", message: "We need a bilingual clinic website with online booking.", status: "new" },
    { fullName: "Hala Saeed", company: "Hala Studio", email: "hala@halastudio.com", source: "website", service: "branding", budget: "2500", message: "Full brand identity refresh.", status: "contacted", assignedEmployeeId: team[0].id },
    { fullName: "Tariq Mansour", company: "Mansour Logistics", email: "tariq@mansour-log.com", phone: "+966550000444", source: "manual", service: "marketing", budget: "7000", message: "Monthly paid campaigns for three markets.", status: "qualified", assignedEmployeeId: team[2].id },
    { fullName: "Rania Kamel", company: "Kamel Fashion", email: "rania@kamelfashion.com", source: "website", service: "ecommerce", budget: "9000", message: "Online store with Arabic and English catalogue.", status: "proposal", assignedEmployeeId: team[1].id },
    { fullName: "Bassam Omar", company: "Omar Trading", email: "bassam@omartrading.com", source: "manual", service: "seo", budget: "3000", status: "won", assignedEmployeeId: team[2].id },
    { fullName: "Dana Qasem", company: "Qasem Dental", email: "dana@qasemdental.com", source: "website", service: "web", budget: "1500", message: "Budget is too small for the current scope.", status: "lost" },
  ]);

  await db.insert(tasks).values([
    { title: "Design homepage mockups", description: "Three directions for Nour Real Estate.", status: "done", priority: "high", dueDate: daysFromNow(-3), employeeId: team[0].id, clientId: customers[0].id },
    { title: "Build product catalogue", description: "Import 120 products with bilingual data.", status: "in_progress", priority: "high", dueDate: daysFromNow(4), employeeId: team[1].id, clientId: customers[1].id },
    { title: "Keyword research — Q3", status: "review", priority: "medium", dueDate: daysFromNow(2), employeeId: team[2].id, clientId: customers[0].id },
    { title: "Prepare proposal for Atlas", description: "Scale plan with custom integrations.", status: "todo", priority: "medium", dueDate: daysFromNow(6), employeeId: team[3].id, clientId: customers[2].id },
    { title: "Set up analytics & tracking", status: "todo", priority: "low", dueDate: daysFromNow(10), employeeId: team[1].id },
    { title: "Monthly maintenance check", status: "in_progress", priority: "low", dueDate: daysFromNow(1), employeeId: team[1].id, clientId: customers[1].id },
  ]);

  await db.insert(contracts).values([
    { title: "Corporate website & CRM dashboard", clientId: customers[0].id, valueCents: 2400000, currency: "USD", status: "signed", startDate: daysFromNow(-45), endDate: daysFromNow(120), notes: "Milestone-based payment." },
    { title: "Brand identity & online store", clientId: customers[1].id, valueCents: 1250000, currency: "USD", status: "signed", startDate: daysFromNow(-20), endDate: daysFromNow(90) },
    { title: "Scale plan — growth platform", clientId: customers[2].id, valueCents: 799000, currency: "USD", status: "sent", startDate: daysFromNow(7), endDate: daysFromNow(180) },
  ]);

  await db.insert(orders).values([
    { planKey: "growth", planName: "Growth", amountCents: 349000, currency: "USD", customerName: "Ahmed Al-Mutairi", email: "ahmed@florastore.com", company: "Flora Store", phone: "+966555000222", country: "UAE", locale: "ar", paymentMethod: "card", status: "paid" },
    { planKey: "launch", planName: "Launch", amountCents: 149000, currency: "USD", customerName: "Youssef Amin", email: "youssef@aminmed.com", company: "Amin Medical", country: "Egypt", locale: "en", paymentMethod: "bank", status: "pending" },
  ]);

  console.log("Seed complete. Admin login: admin@sitethrive-labs.com / Admin@2026");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
