import { z } from "zod";
import { usernameSchema } from "./username";
import { passwordSchema } from "./password";
import { roleSchema } from "./role";

export const accountSchema = z
  .object({
    username: usernameSchema,
    email: z.email().max(254),
    name: z.string().trim().min(1).max(120),
    password: passwordSchema,
    role: roleSchema.default("user"),
  })
  .strict();

export type AccountInput = z.input<typeof accountSchema>;
