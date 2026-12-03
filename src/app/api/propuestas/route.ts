import { proposalSchema, saveProposal } from "@/lib/proposals";
export const runtime = "nodejs";
const maxBytes = 64 * 1024;

export async function POST(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !==
    "application/json"
  )
    return Response.json(
      { error: "Enviá la propuesta como JSON." },
      { status: 415 },
    );
  if (!request.body)
    return Response.json({ error: "Completá la propuesta." }, { status: 400 });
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
        return Response.json(
          { error: "La propuesta supera el tamaño máximo." },
          { status: 413 },
        );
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
    return Response.json(
      { error: "No pudimos leer la propuesta." },
      { status: 400 },
    );
  }
  const parsed = proposalSchema.safeParse(body);
  if (!parsed.success)
    return Response.json(
      {
        error:
          "Revisá los campos obligatorios, el correo y la extensión de tus respuestas.",
        fields: parsed.error.issues.map((i) => i.path.join(".")),
      },
      { status: 400 },
    );
  const result = saveProposal(parsed.data);
  if (result === "limited")
    return Response.json(
      {
        error:
          "Ya se solicitaron varios correos. Intentá nuevamente más tarde.",
      },
      { status: 429, headers: { "Retry-After": "3600" } },
    );
  if (result === "conflict")
    return Response.json(
      { error: "Ese identificador ya corresponde a otra propuesta." },
      { status: 409 },
    );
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
