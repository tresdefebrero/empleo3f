import type { loginSchema } from "@/schemas/auth/login";
import type { z } from "zod";

export type LoginInput = z.infer<typeof loginSchema>;
