import { z } from "zod";
import { offerBatchAction } from "@/schemas/offers/batch-action";
import { revisedOffer } from "./revision";

export const offerBatch = z
  .object({
    action: offerBatchAction,
    entries: z.array(revisedOffer).min(1).max(100),
  })
  .strict();
