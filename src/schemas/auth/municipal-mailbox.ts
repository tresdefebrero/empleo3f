import { municipalMailDomain } from "@/constants/auth/municipal-otp";
import { normalizedEmailAddress } from "@/schemas/shared/email-address";

export const municipalMailbox = normalizedEmailAddress.refine(
  (email) => email.split("@")[1] === municipalMailDomain && !email.startsWith("-"),
);
