import { idParams } from "@/schemas/shared/record-params";

import { readApplicationCv } from "@/lib/applications/application-inspection";
import type { NextRequest } from "next/server";
import { downloadAccess } from "@/lib/admin/admin-download";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await downloadAccess(request);
  if (access.response) return access.response;
  const route = idParams.safeParse(await params);
  const bytes = route.success
    ? readApplicationCv(route.data.id, access.admin)
    : null;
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
