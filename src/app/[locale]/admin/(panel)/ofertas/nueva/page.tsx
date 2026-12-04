import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";

import { ArrowLeft } from "@/assets/icons";

import { requireAdmin } from "@/lib/auth/admin-session";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { proposalId } from "@/schemas/proposals/id";
import { getProposal } from "@/services/proposals/review";
import { getProposalOfferInput } from "@/services/proposals/offer-input";
import { Editor } from "../editor";

export default async function NewJob({
  searchParams,
}: {
  searchParams: Promise<{ propuesta?: string | string[] }>;
}) {
  await requireAdmin();
  const { propuesta } = await searchParams;
  let proposal;
  if (propuesta !== undefined) {
    const id = proposalId.safeParse(propuesta);
    if (!id.success) notFound();
    const data = getProposal(id.data);
    if (data?.status !== "approved" || data.offerId) notFound();
    const offer = getProposalOfferInput(data.proposal);
    if (!offer) notFound();
    proposal = { id: id.data, offer };
  }
  const [t, nav, breadcrumbs, promotion] = await Promise.all([
    getTranslations("adminOfferEditor.pages"),
    getTranslations("adminNavigation.sections"),
    getTranslations("breadcrumbs"),
    getTranslations("adminProposalDetail"),
  ]);
  const title = proposal ? promotion("prepareTitle") : t("create");
  return (
    <>
      <nav
        aria-label={breadcrumbs("label")}
        className="mt-3 text-sm text-slate-600"
      >
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/admin" variant="inline">
              {nav("overview")}
            </Link>
          </li>
          <li>
            <span aria-hidden="true">/ </span>
            <Link href="/admin/ofertas" variant="inline">
              {nav("offers")}
            </Link>
          </li>
          <li aria-current="page">
            <span aria-hidden="true">/ </span>{title}
          </li>
        </ol>
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Heading as="h1" variant="page" className="my-6">
          {title}
        </Heading>
        <Link href="/admin/ofertas" variant="secondary">
          <ArrowLeft size={16} aria-hidden />
          {t("backToOffers")}
        </Link>
      </div>
      {proposal && (
        <Paragraph className="mb-5" tone="muted">
          {promotion("prepareHelp")}
        </Paragraph>
      )}
      <Editor proposal={proposal} />
    </>
  );
}
