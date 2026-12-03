import { z } from "zod";

export const reviewResponse = z.object({
  reviewed: z.boolean(),
  reviewedAt: z.string().nullable(),
  changed: z.boolean(),
  canReview: z.boolean(),
});

export type Review = z.infer<typeof reviewResponse>;
