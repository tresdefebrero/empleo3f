import { z } from "zod";
import { municipalCodeDigits } from "@/constants/auth/municipal-otp";
import { municipalMailbox } from "./municipal-mailbox";

export const municipalCode = z.object({
  email: municipalMailbox,
  code: z.string().length(municipalCodeDigits).regex(/^\d+$/),
});
