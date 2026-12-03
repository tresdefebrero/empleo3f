import { z } from "zod";
import { maxOffers, validId } from "@/constants/assistant/context";
import { questionText } from "./question";

export const assistantPrior = z
  .array(
    z
      .object({
        question: questionText,
        offerIds: z.array(z.string().regex(validId)).max(maxOffers),
      })
      .strict(),
  )
  .max(3)
  .default([]);

export type PriorTurn = z.output<typeof assistantPrior>[number];
