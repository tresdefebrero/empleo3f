import { z } from "zod";
import { emailCodeDigits } from "@/constants/auth/email-otp";
import { signInEmail } from "./sign-in-email";

export const emailCode = z.object({
  email: signInEmail,
  code: z.string().length(emailCodeDigits).regex(/^\d+$/),
});
