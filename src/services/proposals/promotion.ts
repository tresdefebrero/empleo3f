import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { demoOfferIdPrefix, demoProposalIdPrefix } from "@/constants/demo";
import { db } from "@/database/connection";
import { proposals } from "@/database/schema/proposals/proposal";
import { transaction } from "@/database/transaction";
import { employmentProposal } from "@/schemas/proposals/employment";
import { OfferMutationError } from "@/services/offers/mutation-error";
import { saveJobWithResult } from "@/services/offers/writes";
import type { JobInput } from "@/types/offers/contracts";
import { getProposalOfferInput } from "./offer-input";

export function promoteProposal(id: string, input?: JobInput, database = db()) {
  return transaction(database, () => {
    const proposal = database
      .select()
      .from(proposals)
      .where(eq(proposals.id, id))
      .get();
    if (proposal?.status !== "approved" || proposal.kind !== "empleo")
      throw new OfferMutationError("promotionUnavailable");
    if (proposal.offer_id)
      throw new OfferMutationError("proposalAlreadyPromoted");

    const source = employmentProposal.safeParse(JSON.parse(proposal.payload));
    if (!source.success) throw new OfferMutationError("promotionUnavailable");
    const data = input ?? getProposalOfferInput(source.data);
    if (!data) throw new OfferMutationError("promotionUnavailable");
    const isDemo = id.startsWith(demoProposalIdPrefix);
    const demoMarker = " · DEMO";
    const title = isDemo && !data.title.endsWith(demoMarker)
      ? data.title.slice(0, 180 - demoMarker.length).trimEnd() + demoMarker
      : data.title;
    const saved = saveJobWithResult(
      undefined,
      { ...data, title, status: "open" },
      undefined,
      { database, newId: isDemo ? demoOfferIdPrefix + randomUUID() : undefined },
    );
    database
      .update(proposals)
      .set({ offer_id: saved.id })
      .where(eq(proposals.id, id))
      .run();
    return saved;
  });
}
