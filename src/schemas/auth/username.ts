import { z } from "zod";

export const usernameSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[^\s\p{C}]+$/u);
