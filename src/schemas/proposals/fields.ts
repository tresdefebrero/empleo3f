import { z } from "zod";
import { applicationFieldError } from "@/lib/applications/application-validation";

export const proposalLine = (max: number) => z.string().trim().min(1).max(max);
const optional = (max: number) =>
  z.string().trim().max(max).optional().default("");
// Sigue siendo válido para reintentos de formularios anteriores.

export const proposalFields = {
  requestId: z.uuid(),
  title: proposalLine(160),
  description: proposalLine(5000),
  contactName: proposalLine(160),
  contactPhone: proposalLine(80).refine(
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
