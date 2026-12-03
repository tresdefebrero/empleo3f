import { z } from "zod";
import {
  acceptedRequirements,
  timeSlots,
  workSchedules,
  maxScreeningQuestions,
  maxScreeningQuestionLength,
  proposalLocations,
  remoteLocation,
} from "@/constants/proposals";
import { applicationFieldError } from "@/lib/applications/application-validation";

const line = (max: number) => z.string().trim().min(1).max(max);
const optional = (max: number) =>
  z.string().trim().max(max).optional().default("");
// Sigue siendo válido para reintentos de formularios anteriores.

const common = {
  requestId: z.uuid(),
  title: line(160),
  description: line(5000),
  contactName: line(160),
  contactPhone: line(80).refine(
    (v) => !applicationFieldError("tel", "Teléfono", v),
    "Ingresá un teléfono válido.",
  ),
  contactEmail: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((email) => email.toLowerCase()),
  organization: optional(160),
  location: optional(160),
  modality: optional(120),
  requirements: optional(5000),
  audience: optional(1000),
  availability: optional(1000),
};
export const proposalSchema = z
  .discriminatedUnion("type", [
    z
      .object({
        ...common,
        type: z.literal("empleo"),
        organization: line(160),
        location: z.enum([...proposalLocations, remoteLocation]),
        address: z.string().trim().max(250).optional(),
        modality: line(120),
        quickRequirements: z
          .array(z.enum(acceptedRequirements))
          .max(acceptedRequirements.length)
          .optional(),
        screeningQuestions: z
          .array(line(maxScreeningQuestionLength))
          .max(maxScreeningQuestions)
          .optional(),
        cudOutreach: z.boolean().optional(),
        offersAdjustments: z.boolean().optional(),
      })
      .strict(),
    z
      .object({
        ...common,
        type: z.literal("habilidad"),
        audience: line(1000),
        workSchedule: z.enum(workSchedules).optional(),
        timeSlots: z.array(z.enum(timeSlots)).max(timeSlots.length).optional(),
      })
      .strict(),
  ])
  .refine(
    (p) =>
      p.type !== "habilidad" ||
      Boolean(p.availability || p.workSchedule || p.timeSlots?.length),
    { path: ["availability"], message: "Indicá tu disponibilidad." },
  )
  .transform((proposal) => {
    if (
      proposal.type === "empleo" &&
      (proposal.location === remoteLocation || !proposal.address)
    ) {
      return { ...proposal, address: undefined };
    }
    return proposal;
  });
export type Proposal = z.infer<typeof proposalSchema>;
