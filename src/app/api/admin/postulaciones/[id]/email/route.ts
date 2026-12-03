import { isSameOriginRequest } from "@/lib/request-origin";
import { authenticated } from "@/lib/admin-session";
import { db } from "@/lib/db";
import {
  emailRequest,
  queueApplicationEmail,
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
  if (!(await authenticated())) return reply(401, { error: "Iniciá sesión." });
  if (!isSameOriginRequest(request))
    return reply(403, { error: "Origen inválido." });
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return reply(415, { error: "Formato inválido." });
  const parsed = emailRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return reply(400, { error: "Revisá el correo de destino." });
  const result = queueApplicationEmail(db(), (await params).id, parsed.data);
  if (result === "missing")
    return reply(404, { error: "Postulación no encontrada." });
  if (result === "conflict")
    return reply(409, { error: "El envío cambió. Volvé a intentarlo." });
  return reply(result === "sent" ? 200 : 202, { status: result });
}
