import { z } from "zod";
import { subscriberSortColumns } from "@/constants/admin/sort";
import { page, search, sortDirection } from "../shared/query";

export const subscriptionList = z
  .object({
    page,
    query: search,
    status: z.enum(["verificadas", "pendientes", "cambios"]).optional(),
    orden: z.enum(Object.keys(subscriberSortColumns)).optional(),
    dir: sortDirection,
  })
  .strict();
