import { z } from "zod";
import { recordId } from "@/schemas/shared/record-id";

export const dismissalResponse = z.object({
  id: recordId,
  dismissed: z.boolean(),
  changed: z.boolean(),
});
