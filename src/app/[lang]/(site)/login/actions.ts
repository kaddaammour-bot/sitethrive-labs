"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { isLocale } from "@/i18n/config";
import { clearSessionCookie, setSessionCookie, verifyPassword } from "@/lib/auth";

export async function login(formData: FormData) {
  const lang = String(formData.get("lang") ?? "");
  const safeLang = isLocale(lang) ? lang : "ar";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    redirect(`/${safeLang}/login?error=1`);
  }

  await setSessionCookie(user.id);

  const target = next.startsWith(`/${safeLang}/dashboard`) && !next.includes("//") ? next : `/${safeLang}/dashboard`;
  redirect(target);
}

export async function logout(formData: FormData) {
  const lang = String(formData.get("lang") ?? "");
  const safeLang = isLocale(lang) ? lang : "ar";
  await clearSessionCookie();
  redirect(`/${safeLang}/login`);
}
