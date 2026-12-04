import { z } from "zod";
import { proposalBatchAction } from "@/schemas/proposals/batch-action";
import { recordId } from "@/schemas/shared/record-id";

export const proposalBatch = z
  .object({
    action: proposalBatchAction,
    ids: z.array(recordId).min(1).max(100),
    confirm: z.literal(true),
  })
  .strict();
