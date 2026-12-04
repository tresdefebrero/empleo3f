import { z } from "zod";
import {
  firstJobIndustries,
  firstJobLocalities,
  firstJobProfiles,
} from "@/constants/employers/first-job";
import { proposalFields, proposalLine } from "./fields";

const other = z.string().trim().max(160).optional();

export const firstJobRegistration = z.strictObject({
  type: z.literal("primer-empleo"),
  requestId: proposalFields.requestId,
  contactName: proposalFields.contactName,
  contactPhone: proposalFields.contactPhone,
  contactEmail: proposalFields.contactEmail,
  organization: proposalLine(160),
  location: z.enum(firstJobLocalities),
  industry: z.enum(firstJobIndustries),
  otherIndustry: other,
  technicalProfile: z.enum(firstJobProfiles),
  otherTechnicalProfile: other,
}).refine(
  (registration) => (registration.industry === "other") === Boolean(registration.otherIndustry),
  { path: ["otherIndustry"] },
).refine(
  (registration) => (registration.technicalProfile === "other") === Boolean(registration.otherTechnicalProfile),
  { path: ["otherTechnicalProfile"] },
);
