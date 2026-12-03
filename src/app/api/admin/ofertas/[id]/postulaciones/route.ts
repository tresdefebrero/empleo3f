import { isSameOriginRequest } from "@/lib/request-origin";
import { NextRequest } from "next/server";
import { adminCookie, isSessionValid } from "@/lib/admin-auth";
import { listJobApplications, setApplicationDismissed } from "@/lib/db";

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
export async function GET(request: NextRequest, { params }: Context) {
  if (!isSessionValid(request.cookies.get(adminCookie)?.value))
    return result({ error: "Ingresá para ver las postulaciones." }, 401);
  const query = request.nextUrl.searchParams;
  const rows = listJobApplications(
    (await params).id,
    Number(query.get("page")),
    query.get("app") || undefined,
    { orden: query.get("orden"), dir: query.get("dir") },
  );
  return rows
    ? result(rows)
    : result({ error: "No se encontró la oferta o la postulación." }, 404);
}
export async function POST(request: NextRequest, { params }: Context) {
  if (!isSessionValid(request.cookies.get(adminCookie)?.value))
    return result(
      { error: "Ingresá para administrar las postulaciones." },
      401,
    );
  if (!isSameOriginRequest(request))
    return result({ error: "El origen de la solicitud es inválido." }, 403);
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return result({ error: "Enviá los datos como JSON." }, 415);
  const data = await request.json().catch(() => null);
  if (
    typeof data?.applicationId !== "string" ||
    !data.applicationId ||
    data.applicationId.length > 200 ||
    typeof data.dismissed !== "boolean"
  )
    return result(
      { error: "Revisá la postulación y el estado solicitado." },
      400,
    );
  const updated = setApplicationDismissed(
    (await params).id,
    data.applicationId,
    data.dismissed,
  );
  return updated
    ? result(updated)
    : result({ error: "No se encontró la postulación en esta oferta." }, 404);
}
