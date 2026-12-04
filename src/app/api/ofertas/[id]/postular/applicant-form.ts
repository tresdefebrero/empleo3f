import { MAX_MULTIPART } from "@/constants/application";
import { apiTranslator } from "@/i18n/messages";
import { readRequestBody } from "@/lib/api/request-body";
import { FormError } from "@/services/applications/form-error";

const t = apiTranslator("application");

export async function readApplicantForm(request: Request): Promise<FormData> {
  const type = request.headers.get("content-type") || "";
  if (!type.toLowerCase().startsWith("multipart/form-data;"))
    throw new FormError(t("request.invalidFormat"), 415);
  const chunks: ArrayBuffer[] = [];
  const result = await readRequestBody(request, MAX_MULTIPART, (chunk) => {
    chunks.push(new Uint8Array(chunk).buffer);
  });
  if (result === "tooLarge")
    throw new FormError(t("request.tooLarge"), 413);
  if (result === "empty") throw new FormError(t("request.empty"));
  try {
    return await new Response(new Blob(chunks), {
      headers: { "Content-Type": type },
    }).formData();
  } catch {
    throw new FormError(t("request.unreadable"));
  }
}
