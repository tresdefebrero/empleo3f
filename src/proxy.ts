import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import type { NextRequest } from "next/server";
import { allowsIndexing, publicOrigin } from "./lib/seo";

const localize = createMiddleware(routing);
export default function proxy(request: NextRequest) {
  const response = localize(request);
  if (!allowsIndexing(publicOrigin, request.headers.get("host"))) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}
export const config = { matcher: ["/((?!api|admin|_next|.*\\..*).*)"] };
