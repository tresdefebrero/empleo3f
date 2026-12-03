import { jobDetails, saveApplication } from "@/lib/db";
import {
  FormError,
  parseApplicant,
  readApplicantForm,
} from "@/lib/application";
export const runtime = "nodejs";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = (await params).id;
  const data = jobDetails(id);
  if (!data || data.job.status !== "open")
    return Response.json(
      { error: "Esta oferta no recibe postulaciones." },
      { status: 409 },
    );
  try {
    const form = await readApplicantForm(request);
    if (String(data.revision) !== form.get("revision"))
      throw new FormError(
        "La oferta cambió. Recargá la página para revisar las preguntas.",
        409,
      );
    const applicant = await parseApplicant(data.job, form);
    saveApplication(id, data.revision, applicant);
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof FormError)
      return Response.json({ error: error.message }, { status: error.status });
    if (error instanceof Error && error.message.startsWith("La oferta cambió"))
      return Response.json({ error: error.message }, { status: 409 });
    throw error;
  }
}
