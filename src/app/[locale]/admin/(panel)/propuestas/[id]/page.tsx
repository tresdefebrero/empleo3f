import { HiddenInput, Form } from "@/components/ui/FormLayout";
import { Label } from "@/components/ui/Label";
import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { Button, Textarea } from "@/components/ui/Controls";

import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin-session";
import { getProposal } from "@/services/proposals/review";
import { getTranslations } from "next-intl/server";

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
  const t = await getTranslations("adminProposalDetail");
  const program = await getTranslations("firstJob");
  const { proposal: p, title, status, created, reviewed, note, offerId } = data;
  const rows = [
    [t("fields.type"), t(`kinds.${p.type}`)],
    [t("fields.status"), t(`statuses.${status}`)],
    [t("fields.received"), created],
    ...(p.type === "primer-empleo"
      ? [
          [t("fields.location"), program(`localities.${p.location}`)],
          [t("fields.industry"), p.otherIndustry || program(`industries.${p.industry}`)],
          [t("fields.technicalProfile"), p.otherTechnicalProfile || program(`profiles.${p.technicalProfile}`)],
        ]
      : [
          [t("fields.description"), p.description],
          [t("fields.location"), p.location],
          [t("fields.modality"), p.modality],
          [t("fields.requirements"), p.requirements],
          [t("fields.audience"), p.audience],
          [t("fields.availability"), p.availability],
        ]),
    [t("fields.organization"), p.organization],
    [t("fields.address"), p.type === "empleo" ? p.address : undefined],
    ...(p.type === "empleo"
      ? [
          [t("fields.selectedRequirements"), p.quickRequirements?.join("\n")],
          [t("fields.screeningQuestions"), p.screeningQuestions?.join("\n")],
          [
            t("fields.cudOutreach"),
            p.cudOutreach ? t("states.requested") : undefined,
          ],
          [
            t("fields.adjustments"),
            p.offersAdjustments ? t("states.available") : undefined,
          ],
        ]
      : []),
    [t("fields.schedule"), p.type === "habilidad" ? p.workSchedule : undefined],
    [
      t("fields.timeSlots"),
      p.type === "habilidad" ? p.timeSlots?.join(", ") : undefined,
    ],
    [t("fields.contact"), p.contactName],
    [t("fields.email"), p.contactEmail],
    [t("fields.phone"), p.contactPhone],
    [t("fields.reviewed"), reviewed],
    [t("fields.note"), note],
  ];
  return (
    <>
      <Link href="/admin/propuestas" variant="inline">
        {t("back")}
      </Link>
      <Heading as="h1" variant="page" className="my-6">
        {title}
      </Heading>
      {status === "approved" && p.type === "empleo" && (
        <Link
          variant="primary"
          href={offerId
            ? "/admin/ofertas/" + encodeURIComponent(offerId)
            : "/admin/ofertas/nueva?propuesta=" + encodeURIComponent(id)}
          className="mb-4"
        >
          {t(offerId ? "openOffer" : "prepare")}
        </Link>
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
        <Form
          action={decide}
          className="my-7 grid max-w-2xl gap-4 rounded-lg border border-line p-5"
        >
          <Heading as="h2" variant="card">
            {t("review")}
          </Heading>
          <HiddenInput name="id" value={p.requestId} />
          <Label variant="uppercase">
            {t("internalNote")}
            <Textarea rows={3} name="note" maxLength={2000} />
          </Label>
          <div className="flex flex-wrap gap-3">
            <Button name="decision" value="approved">
              {t("approve")}
            </Button>
            <Button variant="secondary" name="decision" value="rejected">
              {t("reject")}
            </Button>
          </div>
        </Form>
      )}
    </>
  );
}
