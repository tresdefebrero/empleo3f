import { z } from "zod";

export const questionText = z.string().max(450).trim().min(1);

export const assistantQuestion = z
  .object({
    question: questionText,
    prior: z.unknown().optional(),
  })
  .strict();
