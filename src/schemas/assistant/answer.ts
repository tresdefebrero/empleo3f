import { z } from "zod";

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

export type AssistantAnswer = z.infer<typeof assistantAnswer>;
