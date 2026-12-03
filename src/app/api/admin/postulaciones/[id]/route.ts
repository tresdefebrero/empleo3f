import { type NextRequest } from "next/server";
import { adminCookie } from "@/constants/admin/session";
import { authenticatedAdmin } from "@/lib/admin-auth";
import {
  applicationDetail,
  setApplicationReview,
} from "@/lib/application-inspection";
import { downloadAccess } from "@/lib/admin-download";
import { isSameOriginRequest } from "@/lib/request-origin";

type Context = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
function response(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
export async function GET(request: NextRequest, { params }: Context) {
  const access = downloadAccess(request);
  if (access.response) return access.response;
  const detail = applicationDetail(
    (await params).id,
    request.cookies.get(adminCookie)!.value,
    request.nextUrl.searchParams.get("details") === "1",
  );
  return detail
    ? response(detail)
    : response({ error: "Postulación no encontrada." }, 404);
}
export async function POST(request: NextRequest, { params }: Context) {
  const token = request.cookies.get(adminCookie)?.value;
  if (!token || !authenticatedAdmin(token))
    return response({ error: "Iniciá sesión." }, 401);
  if (!isSameOriginRequest(request))
    return response({ error: "Origen inválido." }, 403);
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return response({ error: "Formato inválido." }, 415);
  const data = await request.json().catch(() => null);
  if (typeof data?.reviewed !== "boolean")
    return response({ error: "Indicá un estado válido." }, 400);
  const { status, ...body } = setApplicationReview(
    (await params).id,
    token,
    data.reviewed,
  );
  return response(body, status);
}
