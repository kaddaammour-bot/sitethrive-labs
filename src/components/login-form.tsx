"use client";

import { useRef } from "react";
import { KeyRound, Sparkles } from "lucide-react";
import type { Dict } from "@/i18n/dictionaries";
import { SubmitButton } from "./submit-button";

export function LoginForm({
  lang,
  nextPath,
  dict,
  action,
}: {
  lang: string;
  nextPath: string;
  dict: Dict["login"];
  action: (formData: FormData) => void | Promise<void>;
}) {
  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);

  function fillDemo() {
    if (emailRef.current) emailRef.current.value = "admin@sitethrive-labs.com";
    if (passRef.current) passRef.current.value = "Admin@2026";
  }

  return (
    <div className="space-y-6">
      <form action={action} className="space-y-5">
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="next" value={nextPath} />
        <div>
          <label className="label" htmlFor="email">{dict.email}</label>
          <input
            ref={emailRef}
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            dir="ltr"
            placeholder="admin@sitethrive-labs.com"
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="password">{dict.password}</label>
          <input
            ref={passRef}
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            dir="ltr"
            placeholder="••••••••••"
            className="input"
          />
        </div>
        <SubmitButton className="btn-primary w-full !py-3.5">{dict.submit}</SubmitButton>
      </form>

      {/* Demo helper box */}
      <div className="rounded-2xl border border-brand-200/80 bg-brand-50/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-800">
              <KeyRound className="h-3.5 w-3.5 text-gold-500" /> {dict.demoAccessTitle}
            </div>
            <div className="mt-1 font-mono text-[11px] text-ink-600" dir="ltr">
              admin@sitethrive-labs.com · Admin@2026
            </div>
          </div>
          <button
            type="button"
            onClick={fillDemo}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-brand-700 shadow-xs ring-1 ring-brand-200 transition hover:bg-brand-600 hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5" /> {dict.demoAccessBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
