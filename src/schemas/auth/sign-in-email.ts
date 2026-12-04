import { normalizedEmailAddress } from "@/schemas/shared/email-address";

export const signInEmail = normalizedEmailAddress.refine(
  (address) => !address.startsWith("-") && !address.endsWith(".invalid"),
);
