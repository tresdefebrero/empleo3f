import { z } from "zod";
import { applicantSortColumns } from "@/constants/admin/sort";
import { recordId } from "@/schemas/shared/record-id";

export const applicantsQuery = z.object({
  page: z.coerce.number().int().min(1).max(Number.MAX_SAFE_INTEGER).default(1),
  app: recordId.optional(),
  orden: z
    .string()
    .refine((key) => Object.hasOwn(applicantSortColumns, key))
    .optional(),
  dir: z.enum(["asc", "desc"]).optional(),
});
