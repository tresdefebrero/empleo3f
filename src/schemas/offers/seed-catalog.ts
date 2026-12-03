import { z } from "zod";
import { jobSchema } from "./input";

export const seedCatalogSchema = jobSchema
  .extend({
    id: z.string().trim().min(1),
    applicationFieldsComplete: z.boolean().optional(),
  })
  .array();
