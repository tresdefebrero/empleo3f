import { z } from "zod";
import { proposalSortColumns } from "@/constants/admin/sort";
import { page, sortDirection } from "../shared/query";

export const proposalList = z
  .object({
    status: z.enum(["pending", "approved", "rejected"]).default("pending"),
    page,
    orden: z.enum(Object.keys(proposalSortColumns)).optional(),
    dir: sortDirection,
  })
  .strict();
