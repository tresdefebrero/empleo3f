import { maxBytes } from "@/constants/proposals";
import { apiTranslator } from "@/i18n/messages";
import { readJson } from "@/lib/api/request";
import { publicRequestError } from "@/lib/api/public-request";
import { apiData, apiError, apiRateLimited } from "@/lib/api/response";
import { saveProposal } from "@/services/proposals/submission";
import { proposalSchema } from "@/schemas/proposals/submission";
import { proposalReceipt } from "@/schemas/proposals/receipt";

export const runtime = "nodejs";
const t = apiTranslator("proposalForm");

export async function POST(request: Request) {
  const blocked = publicRequestError(request, "proposal", (delay) =>
    apiRateLimited(t("rateLimited"), delay),
  );
  if (blocked) return blocked;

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
    return apiRateLimited(t("rateLimited"), 3600);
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
