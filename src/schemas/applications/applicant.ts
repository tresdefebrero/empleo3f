import { z } from "zod";
import { recordId } from "@/schemas/shared/record-id";

export const applicantSchema = z.object({
  id: recordId,
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  createdAt: z.string(),
  reviewedAt: z.string().nullable(),
  dismissed: z.boolean(),
});

export type Applicant = z.infer<typeof applicantSchema>;
