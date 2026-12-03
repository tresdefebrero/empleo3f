import type { NextRequest } from "next/server";
import { adminCookie } from "@/constants/admin/session";
import { authenticatedAdmin } from "./admin-auth";

// Next.js routes can also be reached by HEAD requests and speculative fetches.
export function downloadAccess(request: NextRequest) {
  const actor = authenticatedAdmin(request.cookies.get(adminCookie)?.value);
  const headers = {
    "Cache-Control": "private, no-store",
    "Content-Security-Policy": "sandbox",
    "X-Content-Type-Options": "nosniff",
  };
  if (!actor) return { response: new Response(null, { status: 401, headers }) };
  if (
    request.method === "HEAD" ||
    request.headers.has("next-router-prefetch") ||
    ["purpose", "sec-purpose"].some((key) =>
      request.headers.get(key)?.includes("prefetch"),
    )
  )
    return { response: new Response(null, { status: 204, headers }) };
  return { actor, headers };
}
