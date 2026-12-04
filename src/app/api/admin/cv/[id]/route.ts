import { idParams } from "@/schemas/shared/record-params";

import { readApplicationCv } from "@/services/applications/inspection";
import type { NextRequest } from "next/server";
import { downloadAccess } from "@/lib/api/admin-download";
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
  const headers = new Headers(access.headers);
  if (!bytes) return new Response(null, { status: 404, headers });
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", 'attachment; filename="curriculum.pdf"');
  return new Response(bytes, { headers });
}
