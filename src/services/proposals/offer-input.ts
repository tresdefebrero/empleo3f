import { inclusionStatements } from "@/constants/offers";
import { remoteLocation } from "@/constants/proposals";
import { readOfferParts, writeOfferParts } from "@/services/offers/editor-details";
import type { JobInput } from "@/types/offers/contracts";
import type { Proposal } from "@/types/proposals/contracts";

export function getProposalOfferInput(proposal: Proposal): JobInput | undefined {
  if (proposal.type !== "empleo") return undefined;

  const parts = readOfferParts("");
  parts.overview = proposal.description;
  parts.modality = proposal.modality;
  parts.requirements = [
    proposal.requirements,
    ...(proposal.quickRequirements ?? []),
  ].filter(Boolean).join("\n");
  parts.inclusion = [
    proposal.cudOutreach && inclusionStatements.cud,
    proposal.offersAdjustments && inclusionStatements.adjustments,
  ].filter(Boolean).join("\n");

  return {
    title: proposal.title,
    description: writeOfferParts("", parts),
    location: proposal.location === remoteLocation ? "Remoto" : proposal.location,
    source: proposal.organization,
    status: "open",
    publication: "published",
    fields: (proposal.screeningQuestions ?? []).map((label) => ({
      label,
      type: "textarea",
      required: false,
    })),
  };
}
