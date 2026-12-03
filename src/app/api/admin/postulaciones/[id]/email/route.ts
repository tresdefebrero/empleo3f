import { auditMutation } from "@/lib/admin-audit";
import { isSameOriginRequest } from "@/lib/request-origin";
import { authenticatedUsername } from "@/lib/admin-session";
import { db } from "@/lib/db";
import {
  emailRequest,
  queueApplicationEmailResult,
  setupApplicationEmail,
} from "@/services/application-email";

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
  if (!actor) return reply(401, { error: "Iniciá sesión." });
  if (!isSameOriginRequest(request))
    return reply(403, { error: "Origen inválido." });
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return reply(415, { error: "Formato inválido." });
  const parsed = emailRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return reply(400, { error: "Revisá el correo de destino." });
  const id = (await params).id;
  setupApplicationEmail(db());
  const result = auditMutation(db(), actor, "application.email", () =>
    queueApplicationEmailResult(db(), id, parsed.data),
  );
  if (result.status === "missing")
    return reply(404, { error: "Postulación no encontrada." });
  if (result.status === "conflict")
    return reply(409, { error: "El envío cambió. Volvé a intentarlo." });
  return reply(result.status === "sent" ? 200 : 202, result);
}
