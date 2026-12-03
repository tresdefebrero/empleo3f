import { z } from "zod";
import { applicantSchema } from "./applicant";
import { answerSchema } from "./answer";

export const applicationResponse = applicantSchema.extend({
  jobId: z.string().nullable(),
  jobTitle: z.string(),
  reviewed: z.boolean(),
  hasCV: z.boolean(),
  canReview: z.boolean(),
  cvUrl: z
    .string()
    .regex(/^\/api\/admin\/cv\/[^/]+$/)
    .nullable(),
  answers: z.array(answerSchema),
  answerCount: z.number().int().nonnegative(),
});

export type ApplicationDetail = z.infer<typeof applicationResponse>;
