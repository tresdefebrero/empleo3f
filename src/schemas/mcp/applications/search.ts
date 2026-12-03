import { z } from "zod";
import { recordId } from "@/schemas/shared/record-id";
import { page, search } from "../shared/query";

export const applicationSearch = z
  .object({
    query: search,
    page,
    offerId: recordId.optional(),
    status: z.enum(["new", "reviewed", "dismissed"]).optional(),
  })
  .strict();
