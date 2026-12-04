import { z } from "zod";
import { proposalId } from "@/schemas/proposals/id";
import { offerInput } from "../offers/create";
import { confirmRecord } from "../shared/confirm-record";

export const promoteProposalInput = confirmRecord.extend({
  id: proposalId,
  offer: offerInput
    .extend({
      status: z.literal("open").optional(),
      publication: z.literal("published").optional(),
    })
    .optional(),
});
