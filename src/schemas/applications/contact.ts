import { z } from "zod";
import { trimmedEmailAddress } from "@/schemas/shared/email-address";

export const applicantContact = z.object({
  name: z.string().trim().min(1).max(160),
  email: trimmedEmailAddress,
  phone: z.string().trim().max(80),
});
