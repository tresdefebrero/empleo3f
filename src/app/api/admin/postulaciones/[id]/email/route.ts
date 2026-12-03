import { auditMutation } from "@/lib/admin/admin-audit";
import { authorizeAdmin } from "@/lib/api/admin";
import { readJson } from "@/lib/api/request";
import { apiData, apiError } from "@/lib/api/response";
import { apiTranslator } from "@/i18n/messages";
import { db } from "@/lib/data/db";
import { emailRequest } from "@/schemas/applications/email-request";
import { emailResponse } from "@/schemas/applications/email-response";
import { idParams } from "@/schemas/shared/record-params";
import {
  queueApplicationEmailResult,
  setupApplicationEmail,
} from "@/services/applications/application-email";

const t = apiTranslator("adminApplicationFeedback");
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await authorizeAdmin(request, { write: true });
  if (access.response) return access.response;
  const route = idParams.safeParse(await params);
  if (!route.success) return apiError(t("notFound"), 404);
  const body = await readJson(request, emailRequest, {
    validationMessage: t("invalidRecipient"),
  });
  if (body.response) return body.response;
  const database = db();
  setupApplicationEmail(database);
  const result = auditMutation(
    database,
    access.admin.username,
    "application.email",
    () => queueApplicationEmailResult(database, route.data.id, body.data),
  );
  if (result.status === "missing") return apiError(t("notFound"), 404);
  if (result.status === "conflict") return apiError(t("emailConflict"), 409);
  return apiData(emailResponse, result, result.status === "sent" ? 200 : 202);
}
