import { z } from "zod";
import { trimmedMailbox } from "@/schemas/mail/mailbox";

export const emailRequest = z
  .object({
    to: trimmedMailbox,
    requestId: z.uuid(),
  })
  .strict();
