import { z } from "zod";
import { mailboxPattern } from "@/schemas/mail/mailbox";

export const emailRequest = z
  .object({
    to: z.string().trim().max(254).email().regex(mailboxPattern),
    requestId: z.uuid(),
  })
  .strict();

export type EmailRequest = z.infer<typeof emailRequest>;
