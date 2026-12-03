import { db } from "@/lib/db";
import { recordAuditAccess } from "@/lib/admin-audit";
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
  const { actor } = access;
  const { id } = await params;
  const database = db();
  const row = database
    .prepare("SELECT cv FROM applications WHERE id=?")
    .get(id);
  if (!row)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  recordAuditAccess(database, {
    actor,
    action: "application.cv_download",
    entityType: "application",
    entityId: id,
  });
  return new Response(new Uint8Array(row.cv as Uint8Array), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="curriculum.pdf"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
    },
  });
}
