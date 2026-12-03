import { z } from "zod";

export const credentialId = z.uuid();

export const credentialForm = z.object({
  label: z.string().trim().min(1).max(80),
  scope: z.enum(["read", "admin"]).default("read"),
});
