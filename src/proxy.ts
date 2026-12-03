import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextResponse, type NextRequest } from "next/server";
import { titleFromQuery } from "@/lib/cv/cv-guidance";
import { allowsIndexing, publicOrigin } from "@/lib/seo/seo";

const localize = createMiddleware(routing);
const localePrefix = new RegExp(`^/(${routing.locales.join("|")})(?=/|$)`);

export default function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname.replace(localePrefix, "");
  const job =
    pathname === "/ayuda"
      ? titleFromQuery(request.nextUrl.searchParams.get("puesto") ?? undefined)
      : "";
  let response: NextResponse;
  if (job) {
    const destination = request.nextUrl.clone();
    destination.pathname = "/ayuda/cv";
    destination.search = "";
    destination.searchParams.set("puesto", job);
    response = NextResponse.redirect(destination);
  } else {
    response = localize(request);
  }
  if (
    /^\/admin(?:\/|$)/.test(pathname) ||
    !allowsIndexing(publicOrigin, request.headers.get("host"))
  ) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}
export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)", "/admin/:path*", "/es/admin/:path*"],
};
