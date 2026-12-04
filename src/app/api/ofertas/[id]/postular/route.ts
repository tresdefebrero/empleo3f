import { apiData, apiError } from "@/lib/api/response";
import { publicRequestError } from "@/lib/api/public-request";
import { applicationReceipt } from "@/schemas/applications/receipt";
import { idParams } from "@/schemas/shared/record-params";
import { apiTranslator } from "@/i18n/messages";
import { jobDetails } from "@/services/offers/queries";
import { saveApplication } from "@/services/applications/writes";
import { readApplicantForm } from "@/lib/api/applicant-form";
import { parseApplicant } from "@/services/applications/applicant";
import { FormError } from "@/services/applications/form-error";
import { OfferMutationError } from "@/services/offers/mutation-error";
export const runtime = "nodejs";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const t = apiTranslator("application");
  const blocked = publicRequestError(request, "application");
  if (blocked) return blocked;
  const route = idParams.safeParse(await params);
  if (!route.success) return apiError(t("unavailable"), 409);
  const { id } = route.data;
  const data = jobDetails(id);
  if (!data || data.job.status !== "open")
    return apiError(t("unavailable"), 409);
  try {
    const form = await readApplicantForm(request);
    if (String(data.revision) !== form.get("revision"))
      throw new FormError(t("outdated"), 409);
    const applicant = await parseApplicant(data.job, form);
    saveApplication(id, data.revision, applicant);
    return apiData(applicationReceipt, { ok: true }, 201);
  } catch (error) {
    if (error instanceof FormError)
      return apiError(error.message, error.status);
    if (error instanceof OfferMutationError && error.code === "staleOffer")
      return apiError(t("outdated"), 409);
    throw error;
  }
}
