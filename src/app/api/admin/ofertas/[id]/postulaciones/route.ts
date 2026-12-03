import { apiTranslator } from "@/i18n/messages";
import { auditMutation } from "@/lib/admin-audit";
import { isSameOriginRequest } from "@/lib/request-origin";
import { NextRequest } from "next/server";
import { adminCookie } from "@/constants/admin/session";
import { authenticatedAdmin, isSessionValid } from "@/lib/admin-auth";
import { db, listJobApplications, setApplicationDismissed } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };
function result(payload: unknown, status = 200) {
  return Response.json(payload, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
const t = apiTranslator("adminApplicationFeedback");

export async function GET(request: NextRequest, { params }: Context) {
  if (!isSessionValid(request.cookies.get(adminCookie)?.value))
    return result({ error: t("readAuthRequired") }, 401);
  const query = request.nextUrl.searchParams;
  const rows = listJobApplications(
    (await params).id,
    Number(query.get("page")),
    query.get("app") || undefined,
    { orden: query.get("orden"), dir: query.get("dir") },
  );
  return rows
    ? result(rows)
    : result({ error: t("jobOrApplicationMissing") }, 404);
}
export async function POST(request: NextRequest, { params }: Context) {
  const actor = authenticatedAdmin(request.cookies.get(adminCookie)?.value);
  if (!actor) return result({ error: t("editAuthRequired") }, 401);
  if (!isSameOriginRequest(request))
    return result({ error: t("invalidOrigin") }, 403);
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return result({ error: t("requireJson") }, 415);
  const data = await request.json().catch(() => null);
  if (
    typeof data?.applicationId !== "string" ||
    !data.applicationId ||
    data.applicationId.length > 200 ||
    typeof data.dismissed !== "boolean"
  )
    return result({ error: t("invalidApplicationStatus") }, 400);
  const jobId = (await params).id;
  const updated = auditMutation(
    db(),
    actor,
    data.dismissed ? "application.dismiss" : "application.restore",
    () => setApplicationDismissed(jobId, data.applicationId, data.dismissed),
  );
  return updated ? result(updated) : result({ error: t("notInOffer") }, 404);
}
