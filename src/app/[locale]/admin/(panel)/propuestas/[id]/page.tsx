import { HiddenInput, Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { Button, Textarea } from "@/components/ui/Controls";

import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin-session";
import { statusLabels, typeLabels } from "@/constants/proposals";
import { getProposal } from "@/services/proposals/review";

import { decide } from "@/actions/proposals/review";

export default async function ProposalDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params,
    data = getProposal(id);
  if (!data) notFound();
  const { proposal: p, status, created, reviewed, note } = data;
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
    [
      "Franjas horarias",
      p.type === "habilidad" ? p.timeSlots?.join(", ") : undefined,
    ],
    ["Disponibilidad", p.availability],
    ["Contacto", p.contactName],
    ["Correo electrónico", p.contactEmail],
    ["Teléfono", p.contactPhone],
    ["Revisión (UTC)", reviewed],
    ["Nota de revisión", note],
  ];
  return (
    <>
      <Link href="/admin/propuestas" variant="inline">
        Volver a propuestas
      </Link>
      <Heading as="h1" variant="page" className="my-6">
        {p.title}
      </Heading>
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
        <Form
          action={decide}
          className="my-7 grid max-w-2xl gap-4 rounded-lg border border-line p-5"
        >
          <Heading as="h2" variant="card">
            Revisar propuesta
          </Heading>
          <HiddenInput name="id" value={p.requestId} />
          <Label variant="uppercase">
            Nota interna (opcional)
            <Textarea rows={3} name="note" maxLength={2000} />
          </Label>
          <div className="flex flex-wrap gap-3">
            <Button name="decision" value="approved">
              Aprobar
            </Button>
            <Button variant="secondary" name="decision" value="rejected">
              Rechazar
            </Button>
          </div>
        </Form>
      )}
    </>
  );
}
