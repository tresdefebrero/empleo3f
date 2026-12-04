import { readJson } from "@/lib/api/request";
import { publicRequestError } from "@/lib/api/public-request";
import { privateHeaders } from "@/lib/api/response";
import { assistantQuestion } from "@/schemas/assistant/question";
import { assistantReady } from "@/schemas/assistant/readiness";
import { assistantReply } from "@/schemas/assistant/reply";
import { assistantQuota } from "@/schemas/assistant/quota";
import { apiTranslator } from "@/i18n/messages";
import { NextRequest, NextResponse } from "next/server";
import { quotaStatus } from "@/services/assistant/assistant-quota";
import { readPrior } from "@/services/assistant/context";
import { ask } from "@/services/assistant/assistant";
import { visitorSeconds } from "@/constants/assistant/quota";
import { whatsapp } from "@/constants/office";
import { visitor } from "@/services/assistant/identity";

import { db } from "@/database/connection";
import { listJobs } from "@/services/offers/queries";
export const runtime = "nodejs";
function response(
  request: NextRequest,
  token: string | undefined,
  payload: unknown,
  status = 200,
) {
  const result = NextResponse.json(payload, {
    status,
    headers: privateHeaders,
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
  const blocked = publicRequestError(request, "assistantSession");
  if (blocked) return blocked;
  const session = visitor(db(), request.cookies.get("empleo_consultas")?.value);
  return response(
    request,
    session.token,
    assistantReady.parse({
      ready: true,
      handoff: session.handoff,
      retryAfterMs: session.retryAfterMs,
    }),
  );
}
export async function POST(request: NextRequest) {
  const t = apiTranslator("assistant");
  const blocked = publicRequestError(request, "assistant", (delay) => {
    const limited = response(
      request,
      undefined,
      { whatsapp, handoff: true, retryAfterMs: delay * 1000 },
      429,
    );
    limited.headers.set("Retry-After", String(delay));
    return limited;
  });
  if (blocked) return blocked;
  const body = await readJson(request, assistantQuestion, {
    validationMessage: t("invalidQuestion"),
  });
  if (body.response) return body.response;
  const session = visitor(db(), request.cookies.get("empleo_consultas")?.value);
  const jobs = listJobs();
  const prior = readPrior(body.data.prior, new Set(jobs.map((job) => job.id)));
  if (prior === null)
    return response(
      request,
      session.token,
      { error: t("invalidContext") },
      400,
    );
  const result = await ask(db(), session.id, body.data.question, jobs, prior);
  if (result)
    return response(request, session.token, assistantReply.parse(result));
  const quota = quotaStatus(db(), session.id);
  const limited = response(
    request,
    session.token,
    { whatsapp, ...assistantQuota.parse(quota) },
    429,
  );
  limited.headers.set(
    "Retry-After",
    String(Math.max(1, Math.ceil(quota.retryAfterMs / 1000))),
  );
  return limited;
}
