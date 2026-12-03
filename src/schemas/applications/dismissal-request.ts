import { z } from "zod";
import { recordId } from "@/schemas/shared/record-id";

export const dismissalRequest = z
  .object({
    applicationId: recordId,
    dismissed: z.boolean(),
  })
  .strict();
