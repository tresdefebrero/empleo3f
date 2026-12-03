import { z } from "zod";

export const recordId = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[^\p{C}]+$/u);
