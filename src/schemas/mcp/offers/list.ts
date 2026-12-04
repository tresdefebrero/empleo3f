import { z } from "zod";
import { jobSortColumns } from "@/constants/admin/sort";
import { offerPublication } from "@/schemas/offers/publication";
import { offerStatus } from "@/schemas/offers/status";
import { search, sortDirection } from "../shared/query";

export const offerList = z
  .object({
    query: search,
    publication: offerPublication.optional(),
    status: offerStatus.optional(),
    orden: z
      .enum(Object.keys(jobSortColumns) as (keyof typeof jobSortColumns)[])
      .optional(),
    dir: sortDirection,
    offset: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER).default(0),
    limit: z.number().int().min(1).max(100).default(25),
  })
  .strict();
