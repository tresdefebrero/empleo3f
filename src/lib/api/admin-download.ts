import { adminAccess } from "@/services/auth/admin-access";
import { privateHeaders } from "@/lib/api/response";

export async function downloadAccess(request: Request) {
  const headers = { ...privateHeaders, "Content-Security-Policy": "sandbox" };
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none")
    return {
      response: new Response(null, { status: 403, headers }),
      admin: null,
    } as const;
  const { admin, status } = await adminAccess(request.headers);
  if (!admin)
    return {
      response: new Response(null, { status, headers }),
      admin: null,
    } as const;
  if (
    request.method === "HEAD" ||
    request.headers.has("next-router-prefetch") ||
    ["purpose", "sec-purpose"].some((key) =>
      request.headers.get(key)?.includes("prefetch"),
    )
  ) {
    return {
      response: new Response(null, { status: 204, headers }),
      admin: null,
    } as const;
  }
  return { admin, headers, response: null } as const;
}
