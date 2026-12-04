import { MAX_MULTIPART } from "@/constants/application";
import { FormError } from "@/services/applications/form-error";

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
