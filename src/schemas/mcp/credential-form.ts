import { z } from "zod";

export const credentialForm = z.object({
  label: z.string().trim().min(1).max(80),
  scope: z.enum(["read", "admin"]).default("read"),
});
export type McpScope = z.infer<typeof credentialForm.shape.scope>;
