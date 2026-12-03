import { z } from "zod";
import { officialUrl } from "@/lib/offers/job-model";
import { fieldSchema } from "./application-field";
import { offerPublication } from "./publication";
import { offerStatus } from "./status";

export const jobSchema = z.object({
  publication: offerPublication.exclude(["archived"]).optional(),
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().min(1).max(20000),
  location: z.string().trim().min(1).max(200),
  source: z.string().trim().min(1).max(300),
  sourceUrl: z
    .string()
    .trim()
    .max(1500)
    .refine((v) => !v || !!officialUrl(v), {
      params: { translationKey: "invalidSourceUrl" },
    })
    .optional(),
  status: offerStatus,
  fields: z
    .array(fieldSchema)
    .max(80)
    .refine((fields) => fields.filter((f) => f.type === "file").length <= 1, {
      params: { translationKey: "singleCv" },
    }),
});
export type JobInput = z.infer<typeof jobSchema>;
