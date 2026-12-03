import { apiData, apiError } from "@/lib/api/response";
import { crossSite } from "@/lib/api/request";
import { retryAfter } from "@/services/rate-limits/requests";
import { applicationReceipt } from "@/schemas/applications/receipt";
import { idParams } from "@/schemas/shared/record-params";
import { apiTranslator } from "@/i18n/messages";
import { jobDetails } from "@/services/offers/queries";
import { saveApplication } from "@/services/applications/writes";
import { readApplicantForm } from "@/lib/api/applicant-form";
import { parseApplicant } from "@/services/applications/applicant";
import { FormError } from "@/services/applications/form-error";
export const runtime = "nodejs";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const t = apiTranslator("application");
  const api = apiTranslator("api");
  if (crossSite(request)) return apiError(api("invalidOrigin"), 403);
  const delay = retryAfter(request, "application");
  if (delay)
    return apiError(api("rateLimited"), 429, { "Retry-After": String(delay) });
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
    if (error instanceof Error && error.message.startsWith("La oferta cambió"))
      return apiError(t("outdated"), 409);
    throw error;
  }
}
