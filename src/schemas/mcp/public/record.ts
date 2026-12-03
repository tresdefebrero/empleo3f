import { z } from "zod";

export const publicRecord = z
  .object({ id: z.string().min(1).max(200) })
  .strict();
