import { z } from "zod";

export const dashboardRange = z
  .object({
    days: z.union([z.literal(7), z.literal(30), z.literal(90)]).default(30),
  })
  .strict();
