import type { answerSchema } from "@/schemas/applications/answer";
import type { applicantSchema } from "@/schemas/applications/applicant";
import type { applicationResponse } from "@/schemas/applications/detail";
import type { emailRequest } from "@/schemas/applications/email-request";
import type { applicantsResponse } from "@/schemas/applications/list-response";
import type { reviewResponse } from "@/schemas/applications/review-response";
import type { z } from "zod";

export type ApplicationAnswer = z.infer<typeof answerSchema>;

export type Applicant = z.infer<typeof applicantSchema>;

export type ApplicationDetail = z.infer<typeof applicationResponse>;

export type EmailRequest = z.infer<typeof emailRequest>;

export type ApplicantPage = z.infer<typeof applicantsResponse>;

export type Review = z.infer<typeof reviewResponse>;
