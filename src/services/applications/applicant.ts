import { MAX_CV } from "@/constants/application";
import { applicationFieldError } from "@/services/applications/field-validation";
import { applicantContact } from "@/schemas/applications/contact";
import type { Job } from "@/types/offers/offer";
import { parseAnswers } from "./answers";
import { FormError } from "./form-error";

export async function parseApplicant(job: Job, form: FormData) {
  const result = applicantContact.safeParse({
    name: form.get("name"),
    email: form.get("email"),
    phone: form.get("phone") || "",
  });
  if (!result.success)
    throw new FormError("Completá tu nombre y un correo válido.");
  const phoneError = applicationFieldError(
    "tel",
    "Teléfono",
    result.data.phone,
  );
  if (phoneError) throw new FormError(phoneError);
  const cv = form.get("cv");
  if (!cv || typeof cv === "string" || !cv.size)
    throw new FormError("Adjuntá tu CV en PDF.");
  if (cv.size > MAX_CV)
    throw new FormError("El CV debe pesar hasta 4 MB.", 413);
  const bytes = Buffer.from(await cv.arrayBuffer());
  if (
    bytes.subarray(0, 5).toString("ascii") !== "%PDF-" ||
    !bytes.subarray(-2048).includes(Buffer.from("%%EOF"))
  ) {
    throw new FormError("El archivo debe ser un PDF válido.");
  }
  let answers;
  try {
    answers = parseAnswers(job.fields, form);
  } catch (error) {
    throw new FormError(
      error instanceof Error ? error.message : "Revisá las respuestas.",
    );
  }
  return { ...result.data, cv: bytes, answers };
}
