import { z } from "zod";
import { offerBatchAction } from "@/schemas/offers/batch-action";
import { proposalBatchAction } from "@/schemas/proposals/batch-action";
import { adminBatchEntry } from "./batch-entry";

export const adminBatchRequest = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("offers"),
    action: offerBatchAction,
    entries: z.array(adminBatchEntry.required()).min(1),
  }),
  z.object({
    kind: z.literal("proposals"),
    action: proposalBatchAction,
    entries: z.array(adminBatchEntry).min(1),
  }),
]);
