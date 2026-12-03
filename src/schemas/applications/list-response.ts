import { z } from "zod";
import { applicantSchema } from "./applicant";

export const applicantsResponse = z.object({
  items: z.array(applicantSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pages: z.number().int().positive(),
});

export type ApplicantPage = z.infer<typeof applicantsResponse>;
