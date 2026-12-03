import { z } from "zod";
import { newsletterFrequency } from "@/schemas/subscriptions/frequency";

export const newsletterFrequencyChange = z
  .object({ frequency: newsletterFrequency })
  .strict();
