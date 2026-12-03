import { MAX_MULTIPART, MAX_CV } from "@/constants/application";

export { MAX_MULTIPART } from "@/constants/application";
import { applicationFieldError } from "./application-validation";
import { z } from "zod";
import { parseAnswers, type Job } from "@/lib/offers/job-model";

export class FormError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export async function readApplicantForm(request: Request): Promise<FormData> {
  const type = request.headers.get("content-type") || "";
  if (!type.toLowerCase().startsWith("multipart/form-data;"))
    throw new FormError("El formato del envío es inválido.", 415);
  if (Number(request.headers.get("content-length")) > MAX_MULTIPART)
    throw new FormError("El archivo supera el máximo permitido.", 413);
  if (!request.body) throw new FormError("El formulario está vacío.");
  const reader = request.body.getReader();
  const chunks: ArrayBuffer[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_MULTIPART) {
        await reader.cancel();
        throw new FormError("El archivo supera el máximo permitido.", 413);
      }
      chunks.push(new Uint8Array(value).buffer);
    }
  } finally {
    reader.releaseLock();
  }
  try {
    return await new Response(new Blob(chunks), {
      headers: { "Content-Type": type },
    }).formData();
  } catch {
    throw new FormError("No se pudo leer el formulario.");
  }
}

const contact = z.object({
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(80),
});
export async function parseApplicant(job: Job, form: FormData) {
  const result = contact.safeParse({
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
