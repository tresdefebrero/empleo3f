import { z } from "zod";

export const usernameSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[^\s\p{C}]+$/u);
export const passwordSchema = z.string().min(16).max(256);

export const loginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1).max(256),
});

export const roleSchema = z.enum(["user", "admin"]);
export const accountSchema = z
  .object({
    username: usernameSchema,
    email: z.email().max(254),
    name: z.string().trim().min(1).max(120),
    password: passwordSchema,
    role: roleSchema.default("user"),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;
export type AccountInput = z.input<typeof accountSchema>;
export const setRoleSchema = z
  .object({ userId: z.string().min(1).max(200), role: roleSchema })
  .strict();

export type AccountRole = z.infer<typeof roleSchema>;
