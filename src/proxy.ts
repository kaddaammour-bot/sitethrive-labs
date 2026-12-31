import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/i18n/config";

const SESSION_COOKIE = "st_session";
const LANG_COOKIE = "st_lang";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0] ?? "";

  // 1) Ensure every page lives under a locale prefix (/ar, /fr, /en).
  if (!isLocale(first)) {
    const cookieLang = request.cookies.get(LANG_COOKIE)?.value;
    const locale = cookieLang && isLocale(cookieLang) ? cookieLang : defaultLocale;
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  // 2) Optimistic guard for the dashboard (real verification happens in the layout).
  const section = segments[1];
  if (section === "dashboard" && !request.cookies.get(SESSION_COOKIE)?.value) {
    const url = request.nextUrl.clone();
    url.pathname = `/${first}/login`;
    url.search = search ? `?next=${encodeURIComponent(pathname)}` : "";
    return NextResponse.redirect(url);
  }

  // 3) Remember the visitor's last language choice.
  const response = NextResponse.next();
  if (request.cookies.get(LANG_COOKIE)?.value !== first) {
    response.cookies.set(LANG_COOKIE, first, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|images|favicon.ico).*)"],
};
