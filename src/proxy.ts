import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import type { NextRequest } from "next/server";
import { allowsIndexing, publicOrigin } from "@/lib/seo/seo";

const localize = createMiddleware(routing);
const localePrefix = new RegExp(`^/(${routing.locales.join("|")})(?=/|$)`);

export default function proxy(request: NextRequest) {
  const response = localize(request);
  const adminPath = request.nextUrl.pathname.replace(localePrefix, "");
  if (
    /^\/admin(?:\/|$)/.test(adminPath) ||
    !allowsIndexing(publicOrigin, request.headers.get("host"))
  ) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}
export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)", "/admin/:path*", "/es/admin/:path*"],
};
