import type { ResourceRouteContext as Context } from "@/types/api/route";
import { auditMutation } from "@/services/audit/admin-audit";
import { authorizeAdmin } from "@/lib/api/admin";
import { readJson } from "@/lib/api/request";
import { apiData, apiError } from "@/lib/api/response";
import { db } from "@/services/database/connection";
import { listJobApplications } from "@/services/applications/queries";
import { setApplicationDismissed } from "@/services/applications/writes";
import { apiTranslator } from "@/i18n/messages";
import { applicantsQuery } from "@/schemas/applications/list-request";
import { applicantsResponse } from "@/schemas/applications/list-response";
import { dismissalRequest } from "@/schemas/applications/dismissal-request";
import { dismissalResponse } from "@/schemas/applications/dismissal-response";
import { idParams } from "@/schemas/shared/record-params";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const t = apiTranslator("adminApplicationFeedback");

export async function GET(request: Request, { params }: Context) {
  const access = await authorizeAdmin(request);
  if (access.response) return access.response;
  const route = idParams.safeParse(await params);
  const query = applicantsQuery.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!route.success || !query.success)
    return apiError(t("invalidApplicationStatus"), 400);
  const { page, app, orden, dir } = query.data;
  const rows = listJobApplications(route.data.id, page, app, { orden, dir });
  return rows
    ? apiData(applicantsResponse, rows)
    : apiError(t("jobOrApplicationMissing"), 404);
}

export async function POST(request: Request, { params }: Context) {
  const access = await authorizeAdmin(request, { write: true });
  if (access.response) return access.response;
  const route = idParams.safeParse(await params);
  if (!route.success) return apiError(t("invalidApplicationStatus"), 400);
  const body = await readJson(request, dismissalRequest, {
    validationMessage: t("invalidApplicationStatus"),
  });
  if (body.response) return body.response;
  const { applicationId, dismissed } = body.data;
  const updated = auditMutation(
    db(),
    access.admin.username,
    dismissed ? "application.dismiss" : "application.restore",
    () => setApplicationDismissed(route.data.id, applicationId, dismissed),
  );
  return updated
    ? apiData(dismissalResponse, updated)
    : apiError(t("notInOffer"), 404);
}
