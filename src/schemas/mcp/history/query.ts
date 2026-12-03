import { z } from "zod";
import { page, search } from "../shared/query";

export const auditHistoryQuery = z
  .object({
    page,
    query: search,
    action: z.string().trim().max(100).default(""),
  })
  .strict();
