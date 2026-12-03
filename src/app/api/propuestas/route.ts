import { maxBytes } from "@/constants/proposals";

import { apiTranslator } from "@/i18n/messages";
import { proposalSchema, saveProposal } from "@/lib/proposals";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const t = apiTranslator("proposalForm");
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !==
    "application/json"
  )
    return Response.json({ error: t("jsonRequired") }, { status: 415 });
  if (!request.body)
    return Response.json({ error: t("emptyRequest") }, { status: 400 });
  const reader = request.body.getReader(),
    decoder = new TextDecoder();
  let raw = "",
    size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return Response.json({ error: t("tooLarge") }, { status: 413 });
      }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: t("invalidJson") }, { status: 400 });
  }
  const parsed = proposalSchema.safeParse(body);
  if (!parsed.success)
    return Response.json(
      {
        error: t("invalidFields"),
        fields: parsed.error.issues.map((i) => i.path.join(".")),
      },
      { status: 400 },
    );
  const result = saveProposal(parsed.data);
  if (result === "limited")
    return Response.json(
      {
        error: t("rateLimited"),
      },
      { status: 429, headers: { "Retry-After": "3600" } },
    );
  if (result === "conflict")
    return Response.json({ error: t("conflictingRequest") }, { status: 409 });
  return Response.json(
    {
      id: parsed.data.requestId,
      status: result === "confirmed" ? "confirmed" : "awaiting_confirmation",
    },
    {
      status: result === "created" ? 201 : 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
