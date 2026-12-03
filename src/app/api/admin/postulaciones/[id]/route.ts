import type { ResourceRouteContext as Context } from "@/types/api/route";
import {
  applicationDetail,
  setApplicationReview,
} from "@/services/applications/inspection";
import { authorizeAdmin } from "@/lib/api/admin";
import { readJson } from "@/lib/api/request";
import { apiData, apiError } from "@/lib/api/response";
import { downloadAccess } from "@/lib/admin/admin-download";
import { apiTranslator } from "@/i18n/messages";
import { applicationResponse } from "@/schemas/applications/detail";
import { idParams } from "@/schemas/shared/record-params";
import { reviewQuery } from "@/schemas/applications/review-query";
import { reviewRequest } from "@/schemas/applications/review-request";
import { reviewResponse } from "@/schemas/applications/review-response";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const t = apiTranslator("adminApplicationFeedback");

export async function GET(request: Request, { params }: Context) {
  const access = await downloadAccess(request);
  if (access.response) return access.response;
  const route = idParams.safeParse(await params);
  const query = reviewQuery.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!route.success || !query.success)
    return apiError(t("invalidReviewStatus"), 400);
  const detail = applicationDetail(
    route.data.id,
    access.admin,
    query.data.details === "1",
  );
  return detail
    ? apiData(applicationResponse, detail)
    : apiError(t("notFound"), 404);
}

export async function POST(request: Request, { params }: Context) {
  const access = await authorizeAdmin(request, { write: true });
  if (access.response) return access.response;
  const route = idParams.safeParse(await params);
  if (!route.success) return apiError(t("invalidReviewStatus"), 400);
  const body = await readJson(request, reviewRequest, {
    validationMessage: t("invalidReviewStatus"),
  });
  if (body.response) return body.response;
  const result = setApplicationReview(
    route.data.id,
    access.admin,
    body.data.reviewed,
  );
  return result.status === 200
    ? apiData(reviewResponse, result)
    : apiError(t(result.error), result.status);
}
