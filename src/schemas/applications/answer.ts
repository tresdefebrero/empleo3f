import { z } from "zod";

export const answerSchema = z.object({
  label: z.string(),
  answer: z.union([z.string(), z.array(z.string())]),
});
