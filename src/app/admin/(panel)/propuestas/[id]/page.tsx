import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-session";
import { getProposal, statusLabels, typeLabels } from "@/lib/proposals";
import { title } from "@/app/admin/styles";
import {
  control,
  label,
  link,
  primary,
  secondary,
} from "@/components/municipal-styles";
import { decide } from "../actions";

export default async function ProposalDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ resultado?: string }>;
}) {
  await requireAdmin();
  const { id } = await params,
    data = getProposal(id);
  if (!data) notFound();
  const { proposal: p, status, created, reviewed, note } = data;
  const result = (await searchParams).resultado;
  const rows = [
    ["Tipo", typeLabels[p.type]],
    ["Estado", statusLabels[status]],
    ["Recepción (UTC)", created],
    ["Descripción", p.description],
    ["Organización", p.organization],
    ["Ubicación", p.location],
    ["Dirección", p.type === "empleo" ? p.address : undefined],
    ["Modalidad", p.modality],
    ...(p.type === "empleo"
      ? [
          ["Requisitos seleccionados", p.quickRequirements?.join("\n")],
          ["Preguntas para la postulación", p.screeningQuestions?.join("\n")],
          [
            "Difusión a personas con CUD",
            p.cudOutreach ? "Solicitada" : undefined,
          ],
          [
            "Ajustes en el proceso de selección",
            p.offersAdjustments ? "Disponibles" : undefined,
          ],
        ]
      : []),
    ["Requisitos", p.requirements],
    ["Destinatarios", p.audience],
    ["Jornada", p.type === "habilidad" ? p.workSchedule : undefined],
    ["Franjas horarias", p.type === "habilidad" ? p.timeSlots?.join(", ") : undefined],
    ["Disponibilidad", p.availability],
    ["Contacto", p.contactName],
    ["Correo electrónico", p.contactEmail],
    ["Teléfono", p.contactPhone],
    ["Revisión (UTC)", reviewed],
    ["Nota de revisión", note],
  ];
  return (
    <>
      <Link href="/admin/propuestas" className={link}>
        Volver a propuestas
      </Link>
      <h1 className={title}>{p.title}</h1>
      {result && (
        <p role="status" className="mb-4 rounded bg-mint p-4">
          {result === "revisada"
            ? "Esta propuesta ya fue revisada. Se conservó la decisión registrada."
            : "Decisión guardada."}
        </p>
      )}
      <dl className="max-w-3xl divide-y divide-line">
        {rows
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr]" key={k}>
              <dt className="font-semibold">{k}</dt>
              <dd className="min-w-0 wrap-anywhere whitespace-pre-line">{v}</dd>
            </div>
          ))}
      </dl>
      {status === "pending" && (
        <form
          action={decide}
          className="my-7 grid max-w-2xl gap-4 rounded-lg border border-line p-5"
        >
          <h2 className="text-xl font-semibold">Revisar propuesta</h2>
          <input type="hidden" name="id" value={p.requestId} />
          <label className={label}>
            Nota interna (opcional)
            <textarea
              className={control}
              rows={3}
              name="note"
              maxLength={2000}
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button className={primary} name="decision" value="approved">
              Aprobar
            </button>
            <button className={secondary} name="decision" value="rejected">
              Rechazar
            </button>
          </div>
        </form>
      )}
    </>
  );
}
