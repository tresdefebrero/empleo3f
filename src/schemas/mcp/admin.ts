import { z } from "zod";
import { changes } from "@/constants/admin/bulk";
import {
  applicantsQuery,
  dismissalRequest,
  emailRequest,
  recordId,
  reviewRequest,
} from "@/schemas/api/applications";
import { jobSchema } from "@/lib/offers/job-model";

export const mcpAdminIdentity = z.object({
  scope: z.literal("admin"),
  tokenId: z.uuid(),
  username: z.string().min(1),
  userId: z.string().min(1),
  expiresAt: z.number(),
});

export const idInput = z.object({ id: recordId }).strict();
export const page = z.number().int().min(1).max(100000).default(1);
export const search = z.string().trim().max(180).default("");
export const revision = z.number().int().min(1).max(Number.MAX_SAFE_INTEGER);
export const revisedOffer = idInput.extend({ revision });
export const offerInput = jobSchema.strict();
export const offerBatch = z
  .object({
    action: z.enum(Object.keys(changes) as (keyof typeof changes)[]),
    entries: z.array(revisedOffer).min(1).max(100),
  })
  .strict();
export const proposalBatch = z
  .object({
    action: z.enum(["approve", "reject"]),
    ids: z.array(recordId).min(1).max(100),
  })
  .strict();
export const applicantList = applicantsQuery
  .extend({ id: recordId, page })
  .strict();
export const applicationDetailInput = idInput.extend({
  full: z.boolean().default(false),
});
export const dismissApplication = dismissalRequest.extend({ id: recordId });
export const reviewApplication = reviewRequest.extend({ id: recordId });
export const emailApplication = emailRequest.extend({
  id: recordId,
  confirm: z.literal(true),
});
export const confirmRecord = idInput.extend({ confirm: z.literal(true) });
