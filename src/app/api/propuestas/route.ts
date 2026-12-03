import { maxBytes } from "@/constants/proposals";
import { apiTranslator } from "@/i18n/messages";
import { crossSite, readJson } from "@/lib/api/request";
import { retryAfter } from "@/services/rate-limits/requests";
import { apiData, apiError } from "@/lib/api/response";
import { saveProposal } from "@/services/proposals/submission";
import { proposalSchema } from "@/schemas/proposals/submission";
import { proposalReceipt } from "@/schemas/proposals/receipt";

export const runtime = "nodejs";
const t = apiTranslator("proposalForm");
const api = apiTranslator("api");

export async function POST(request: Request) {
  if (crossSite(request)) return apiError(api("invalidOrigin"), 403);
  const delay = retryAfter(request, "proposal");
  if (delay)
    return apiError(t("rateLimited"), 429, { "Retry-After": String(delay) });

  const body = await readJson(request, proposalSchema, {
    maxBytes,
    validationMessage: t("invalidFields"),
    reportFields: true,
    messages: {
      mediaType: t("jsonRequired"),
      empty: t("emptyRequest"),
      tooLarge: t("tooLarge"),
      malformed: t("invalidJson"),
    },
  });
  if (body.response) return body.response;
  const result = saveProposal(body.data);
  if (result === "limited")
    return apiError(t("rateLimited"), 429, { "Retry-After": "3600" });
  if (result === "conflict") return apiError(t("conflictingRequest"), 409);
  return apiData(
    proposalReceipt,
    {
      id: body.data.requestId,
      status: result === "confirmed" ? "confirmed" : "awaiting_confirmation",
    },
    result === "created" ? 201 : 200,
  );
}
