import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AlertTriangle, ArrowLeft, ShieldCheck, CheckCircle2 } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { getSession } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { LoginForm } from "@/components/login-form";
import { login } from "./actions";

export const metadata = { title: "Sign In" };

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const l = lang as Locale;
  const t = getDict(l);
  const sp = await searchParams;

  const session = await getSession();
  if (session) redirect(`/${l}/dashboard`);

  return (
    <section className="mx-auto max-w-5xl px-5 py-14 lg:py-20">
      <div className="grid overflow-hidden rounded-[2.25rem] border border-sand-300/80 bg-white shadow-[0_32px_70px_-28px_rgba(12,49,56,0.28)] lg:grid-cols-[1fr_1.05fr]">
        {/* Left Trust Showcase Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-950 via-brand-800 to-sage-700 p-8 text-white md:p-10">
          <div className="bg-architect-grid-dark pointer-events-none absolute inset-0 opacity-45" />
          <div className="pointer-events-none absolute -bottom-24 -end-20 h-64 w-64 rounded-full bg-gold-400/20 blur-3xl" />

          <div className="relative">
            <div className="[&_.text-brand-900]:text-white [&_.text-sage-600]:text-gold-300">
              <Logo lang={l} siteName={t.meta.siteName} />
            </div>
            <div className="mt-10 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gold-300 backdrop-blur">
              <ShieldCheck className="h-4 w-4" /> SiteThrive OS · Agency Control
            </div>
            <h2 className="mt-5 text-2xl font-extrabold leading-snug md:text-3xl">{t.dash.title}</h2>
            <p className="mt-3 text-sm leading-7 text-brand-100/80">{t.dash.subtitle}</p>

            <ul className="mt-8 space-y-3.5">
              {t.login.trustPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm text-brand-50/95">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-300" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-10 border-t border-white/15 pt-5 text-xs text-brand-200/75">
            © {new Date().getFullYear()} SiteThrive Labs · 256-bit Encrypted Workspace
          </div>
        </div>

        {/* Right Credentials Card */}
        <div className="p-8 md:p-10">
          <h1 className="text-2xl font-extrabold text-ink-900">{t.login.title}</h1>
          <p className="mt-2 text-sm text-ink-600">{t.login.subtitle}</p>

          {sp.error && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-600">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {t.login.error}
            </div>
          )}

          <div className="mt-7">
            <LoginForm lang={l} nextPath={sp.next ?? ""} dict={t.login} action={login} />
          </div>

          <div className="mt-6 text-center">
            <Link href={`/${l}`} className="btn-ghost text-xs">
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" /> {t.login.back}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
