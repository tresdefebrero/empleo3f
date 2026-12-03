import { z } from "zod";

export const proposalReceipt = z.object({
  id: z.uuid(),
  status: z.enum(["confirmed", "awaiting_confirmation"]),
});
