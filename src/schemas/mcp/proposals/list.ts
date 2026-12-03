import { z } from "zod";
import { page } from "../shared/query";

export const proposalList = z
  .object({
    status: z.enum(["pending", "approved", "rejected"]).default("pending"),
    page,
  })
  .strict();
