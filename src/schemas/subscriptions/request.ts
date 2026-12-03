import { z } from "zod";
import { normalizedEmailAddress } from "@/schemas/shared/email-address";
import { sectorNames } from "@/constants/job-sectors";

export const subscriptionRequest = z
  .object({
    email: normalizedEmailAddress,
    categories: z
      .array(
        z
          .string()
          .refine((value) => sectorNames.some((name) => name === value)),
      )
      .max(sectorNames.length)
      .default([]),
  })
  .strict();

// El endpoint conserva un mensaje específico para cada campo.
export const subscriptionEnvelope = z
  .object({ email: z.unknown(), categories: z.unknown() })
  .strict();
