import { z } from "zod";
import { page, search } from "../shared/query";

export const subscriptionList = z
  .object({
    page,
    query: search,
    status: z.enum(["verificadas", "pendientes", "cambios"]).optional(),
  })
  .strict();
