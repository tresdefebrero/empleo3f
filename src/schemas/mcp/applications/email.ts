import { z } from "zod";
import { emailRequest } from "@/schemas/applications/email-request";
import { recordId } from "@/schemas/shared/record-id";

export const emailApplication = emailRequest.extend({
  id: recordId,
  confirm: z.literal(true),
});
