import type { accountSchema } from "@/schemas/auth/account";
import type { loginSchema } from "@/schemas/auth/login";
import type { roleSchema } from "@/schemas/auth/role";
import type { z } from "zod";

export type AccountInput = z.input<typeof accountSchema>;

export type LoginInput = z.infer<typeof loginSchema>;

export type AccountRole = z.infer<typeof roleSchema>;
