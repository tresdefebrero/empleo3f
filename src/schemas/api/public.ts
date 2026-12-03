import { z } from "zod";
import { sectorNames } from "@/constants/job-sectors";
import { maxOffers, validId } from "@/constants/assistant/context";

export const subscriptionRequest = z
  .object({
    email: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
    categories: z
      .array(
        z
          .string()
          .refine((value) => sectorNames.some((name) => name === value)),
      )
      .max(sectorNames.length)
      .default([]),
  })
  .strict();
export const subscriptionReceipt = z.object({ message: z.string() });
export const proposalReceipt = z.object({
  id: z.uuid(),
  status: z.enum(["confirmed", "awaiting_confirmation"]),
});

export const assistantQuestion = z
  .object({
    question: z.string().max(450).trim().min(1),
    prior: z.unknown().optional(),
  })
  .strict();
export const assistantPrior = z
  .array(
    z
      .object({
        question: assistantQuestion.shape.question,
        offerIds: z.array(z.string().regex(validId)).max(maxOffers),
      })
      .strict(),
  )
  .max(3)
  .default([]);
const assistantLink = z
  .string()
  .refine(
    (href) =>
      /^\/(?![\/\\])[^\\\p{C}]*$/u.test(href) ||
      (URL.canParse(href) &&
        ["https:", "http:", "mailto:", "tel:"].includes(
          new URL(href).protocol,
        )),
  );
export const assistantAnswer = z.object({
  text: z.string(),
  links: z.array(
    z.object({
      href: assistantLink,
      label: z.string(),
      detail: z.string().optional(),
    }),
  ),
  copies: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .optional(),
});
export const assistantQuota = z.object({
  handoff: z.boolean(),
  retryAfterMs: z.number().nonnegative(),
});
export const assistantReady = assistantQuota.extend({ ready: z.literal(true) });
export const assistantReply = assistantQuota.extend({
  answer: assistantAnswer,
});
export type AssistantAnswer = z.infer<typeof assistantAnswer>;
export type PriorTurn = z.output<typeof assistantPrior>[number];
