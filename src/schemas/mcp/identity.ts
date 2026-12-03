import { z } from "zod";

export const mcpAdminIdentity = z.object({
  scope: z.literal("admin"),
  tokenId: z.uuid(),
  username: z.string().min(1),
  userId: z.string().min(1),
  expiresAt: z.number(),
});

export type McpAdminIdentity = z.infer<typeof mcpAdminIdentity>;
