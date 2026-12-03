import { apiTranslator } from "@/i18n/messages";
import { auditMutation } from "@/lib/admin-audit";
import { isSameOriginRequest } from "@/lib/request-origin";
import { authenticatedUsername } from "@/lib/admin-session";
import { db } from "@/lib/db";
import {
  emailRequest,
  queueApplicationEmailResult,
  setupApplicationEmail,
} from "@/services/application-email";

const t = apiTranslator("adminApplicationFeedback");

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const reply = (status: number, body: object) =>
    Response.json(body, {
      status,
      headers: { "Cache-Control": "private, no-store" },
    });
  const actor = await authenticatedUsername();
  if (!actor) return reply(401, { error: t("sessionRequired") });
  if (!isSameOriginRequest(request))
    return reply(403, { error: t("invalidOrigin") });
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return reply(415, { error: t("invalidFormat") });
  const parsed = emailRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply(400, { error: t("invalidRecipient") });
  const id = (await params).id;
  setupApplicationEmail(db());
  const result = auditMutation(db(), actor, "application.email", () =>
    queueApplicationEmailResult(db(), id, parsed.data),
  );
  if (result.status === "missing") return reply(404, { error: t("notFound") });
  if (result.status === "conflict")
    return reply(409, { error: t("emailConflict") });
  return reply(result.status === "sent" ? 200 : 202, result);
}
