import { z } from "zod";
import {
  acceptedRequirements,
  maxScreeningQuestions,
  maxScreeningQuestionLength,
  proposalLocations,
  remoteLocation,
} from "@/constants/proposals";
import { proposalFields, proposalLine } from "./fields";

export const employmentProposal = z
  .object({
    ...proposalFields,
    type: z.literal("empleo"),
    organization: proposalLine(160),
    location: z.enum([...proposalLocations, remoteLocation]),
    address: z.string().trim().max(250).optional(),
    modality: proposalLine(120),
    quickRequirements: z
      .array(z.enum(acceptedRequirements))
      .max(acceptedRequirements.length)
      .optional(),
    screeningQuestions: z
      .array(proposalLine(maxScreeningQuestionLength))
      .max(maxScreeningQuestions)
      .optional(),
    cudOutreach: z.boolean().optional(),
    offersAdjustments: z.boolean().optional(),
  })
  .strict();
