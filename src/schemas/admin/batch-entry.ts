import { z } from "zod";

export const adminBatchEntry = z.object({
  id: z.string().min(1),
  revision: z.number().int().positive().optional(),
});

export type BatchEntry = z.input<typeof adminBatchEntry>;
