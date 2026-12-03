import { NextRequest } from "next/server";
import { adminCookie, authenticatedAdmin } from "@/lib/admin-auth";
import { validAccessIntent } from "@/lib/admin-access-events";
import { recordAuditAccess } from "@/lib/admin-audit";
import { isSameOriginRequest } from "@/lib/request-origin";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  const response = (status: number) =>
    new Response(null, {
      status,
      headers: { "Cache-Control": "private, no-store" },
    });
  const actor = authenticatedAdmin(request.cookies.get(adminCookie)?.value);
  if (!actor) return response(401);
  if (!isSameOriginRequest(request)) return response(403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return response(415);
  const event: unknown = await request.json().catch(() => null);
  if (!validAccessIntent(event)) return response(400);
  const database = db();
  let entityType = "section";
  if (event.action === "applications.open") {
    if (!database.prepare("SELECT 1 FROM jobs WHERE id=?").get(event.id))
      return response(404);
    entityType = "offer";
  }
  if (event.action === "application.link_copy") {
    if (
      !database.prepare("SELECT 1 FROM applications WHERE id=?").get(event.id)
    )
      return response(404);
    entityType = "application";
  }
  recordAuditAccess(database, {
    actor,
    action: event.action,
    entityType,
    entityId: event.id,
  });
  return response(204);
}
