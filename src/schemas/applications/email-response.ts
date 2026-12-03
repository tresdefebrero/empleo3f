import { z } from "zod";

export const emailResponse = z.object({
  status: z.enum(["sent", "queued"]),
  changed: z.boolean(),
});
