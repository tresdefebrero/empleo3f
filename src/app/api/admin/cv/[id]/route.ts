import { adminCookie } from "@/constants/admin/session";

import { readApplicationCv } from "@/lib/application-inspection";
import type { NextRequest } from "next/server";
import { downloadAccess } from "@/lib/admin-download";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = downloadAccess(request);
  if (access.response) return access.response;
  const { id } = await params;
  const bytes = readApplicationCv(id, request.cookies.get(adminCookie)!.value);
  if (!bytes)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  return new Response(bytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="curriculum.pdf"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
    },
  });
}
