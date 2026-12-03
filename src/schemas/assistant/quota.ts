import { z } from "zod";

export const assistantQuota = z.object({
  handoff: z.boolean(),
  retryAfterMs: z.number().nonnegative(),
});
