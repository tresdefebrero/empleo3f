import { z } from "zod";
import { offerStatus } from "@/schemas/offers/status";

export const publicOfferList = z
  .object({
    query: z.string().trim().max(180).optional(),
    status: offerStatus.optional(),
    offset: z.number().int().min(0).default(0),
    limit: z.number().int().min(1).max(100).default(25),
  })
  .strict();
