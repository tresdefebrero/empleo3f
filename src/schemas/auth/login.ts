import { z } from "zod";
import { usernameSchema } from "./username";

export const loginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1).max(256),
});

export type LoginInput = z.infer<typeof loginSchema>;
