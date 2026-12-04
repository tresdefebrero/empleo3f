import { z } from "zod";
import { historyColumns } from "@/constants/admin/history";
import { page, search, sortDirection } from "../shared/query";

export const auditHistoryQuery = z
  .object({
    page,
    query: search,
    action: z.string().trim().max(100).default(""),
    orden: z.enum(Object.keys(historyColumns)).optional(),
    dir: sortDirection,
  })
  .strict();
