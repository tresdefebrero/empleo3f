import { z } from "zod";
import { emailAddress } from "@/schemas/shared/email-address";
import { usernameSchema } from "./username";
import { passwordSchema } from "./password";
import { roleSchema } from "./role";

export const accountSchema = z
  .object({
    username: usernameSchema,
    email: emailAddress,
    name: z.string().trim().min(1).max(120),
    password: passwordSchema,
    role: roleSchema.default("user"),
  })
  .strict();
