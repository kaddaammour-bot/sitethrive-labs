"use server";

import { redirect } from "next/navigation";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { isLocale } from "@/i18n/config";

function clean(value: FormDataEntryValue | null, max = 180) {
  return String(value ?? "").trim().slice(0, max);
}

export async function submitContact(formData: FormData) {
  const lang = clean(formData.get("lang"), 5);
  const safeLang = isLocale(lang) ? lang : "ar";

  const fullName = clean(formData.get("fullName"), 120);
  const email = clean(formData.get("email"), 180).toLowerCase();
  const phone = clean(formData.get("phone"), 40);
  const company = clean(formData.get("company"));
  const service = clean(formData.get("service"), 80);
  const budget = clean(formData.get("budget"), 40);
  const message = clean(formData.get("message"), 3000);

  if (!fullName || !/^\S+@\S+\.\S+$/.test(email)) {
    redirect(`/${safeLang}/contact?error=invalid`);
  }

  await db.insert(leads).values({
    fullName,
    email,
    phone: phone || null,
    company: company || null,
    service: service || null,
    budget: budget || null,
    message: message || null,
    source: "website",
    status: "new",
  });

  redirect(`/${safeLang}/contact?sent=1`);
}
