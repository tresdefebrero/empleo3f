import { z } from "zod";
import { applicationSortColumns } from "@/constants/admin/sort";
import { recordId } from "@/schemas/shared/record-id";
import { page, search, sortDirection } from "../shared/query";

export const applicationSearch = z
  .object({
    query: search,
    page,
    offerId: recordId.optional(),
    status: z.enum(["new", "reviewed", "dismissed"]).optional(),
    orden: z.enum(Object.keys(applicationSortColumns)).optional(),
    dir: sortDirection,
  })
  .strict();
