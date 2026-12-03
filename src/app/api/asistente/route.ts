import { apiTranslator } from "@/i18n/messages";
import { NextRequest, NextResponse } from "next/server";
import { quotaStatus } from "@/services/assistant-quota";
import { readPrior } from "@/lib/assistant-context";
import { ask } from "@/services/assistant";
import { visitorSeconds } from "@/constants/assistant/quota";
import { whatsapp } from "@/constants/office";
import { visitor } from "@/services/identity";

import { db, listJobs } from "@/lib/db";
export const runtime = "nodejs";
function response(
  request: NextRequest,
  token: string | undefined,
  payload: unknown,
  status = 200,
) {
  const result = NextResponse.json(payload, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
  if (token)
    result.cookies.set("empleo_consultas", token, {
      path: "/",
      httpOnly: true,
      secure:
        process.env.NODE_ENV === "production" ||
        request.nextUrl.protocol === "https:",
      sameSite: "lax",
      maxAge: visitorSeconds,
    });
  return result;
}
export function GET(request: NextRequest) {
  const session = visitor(db(), request.cookies.get("empleo_consultas")?.value);
  return response(request, session.token, {
    ready: true,
    handoff: session.handoff,
    retryAfterMs: session.retryAfterMs,
  });
}
export async function POST(request: NextRequest) {
  const t = apiTranslator("assistant");
  const body = await request.json().catch(() => null);
  if (
    typeof body?.question !== "string" ||
    !body.question.trim() ||
    body.question.length > 450
  )
    return response(request, undefined, { error: t("invalidQuestion") }, 400);
  const session = visitor(db(), request.cookies.get("empleo_consultas")?.value);
  const jobs = listJobs();
  const prior = readPrior(body.prior, new Set(jobs.map((job) => job.id)));
  if (prior === null)
    return response(
      request,
      session.token,
      { error: t("invalidContext") },
      400,
    );
  const result = await ask(db(), session.id, body.question, jobs, prior);
  if (result) return response(request, session.token, result);
  const quota = quotaStatus(db(), session.id);
  const limited = response(request, session.token, { whatsapp, ...quota }, 429);
  limited.headers.set(
    "Retry-After",
    String(Math.max(1, Math.ceil(quota.retryAfterMs / 1000))),
  );
  return limited;
}
