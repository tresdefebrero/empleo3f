import { z } from "zod";
import { applicantSortColumns } from "@/constants/admin/sort";

export const recordId = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[^\p{C}]+$/u);
export const idParams = z.object({ id: recordId });
export const reviewQuery = z.object({ details: z.enum(["0", "1"]).optional() });
export const applicantsQuery = z.object({
  page: z.coerce.number().int().min(1).max(Number.MAX_SAFE_INTEGER).default(1),
  app: recordId.optional(),
  orden: z
    .string()
    .refine((key) => Object.hasOwn(applicantSortColumns, key))
    .optional(),
  dir: z.enum(["asc", "desc"]).optional(),
});
export const dismissalRequest = z
  .object({
    applicationId: recordId,
    dismissed: z.boolean(),
  })
  .strict();
export const reviewRequest = z.object({ reviewed: z.boolean() }).strict();
export const emailRequest = z
  .object({
    to: z
      .string()
      .trim()
      .max(254)
      .email()
      .regex(/^[^-\s][^\r\n]*$/),
    requestId: z.uuid(),
  })
  .strict();

export const applicantSchema = z.object({
  id: recordId,
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  createdAt: z.string(),
  reviewedAt: z.string().nullable(),
  dismissed: z.boolean(),
});
export const applicantsResponse = z.object({
  items: z.array(applicantSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pages: z.number().int().positive(),
});
export const dismissalResponse = z.object({
  id: recordId,
  dismissed: z.boolean(),
  changed: z.boolean(),
});
export const reviewResponse = z.object({
  reviewed: z.boolean(),
  reviewedAt: z.string().nullable(),
  changed: z.boolean(),
  canReview: z.boolean(),
});
export const answerSchema = z.object({
  label: z.string(),
  answer: z.union([z.string(), z.array(z.string())]),
});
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
export const emailResponse = z.object({
  status: z.enum(["sent", "queued"]),
  changed: z.boolean(),
});
export const applicationReceipt = z.object({ ok: z.literal(true) });

export type Applicant = z.infer<typeof applicantSchema>;
export type ApplicantPage = z.infer<typeof applicantsResponse>;
export type Review = z.infer<typeof reviewResponse>;
export type ApplicationDetail = z.infer<typeof applicationResponse>;
export type ApplicationAnswer = z.infer<typeof answerSchema>;
export type EmailRequest = z.infer<typeof emailRequest>;
