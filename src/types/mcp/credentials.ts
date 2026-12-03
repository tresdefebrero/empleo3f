import type { authUsers } from "@/services/auth/schema/user";
import type { McpAdminIdentity, McpScope } from "@/types/mcp/contracts";

export type McpCredential = {
  id: string;
  label: string;
  scope: McpScope;
  created_at: number;
  expires_at: number;
  last_used_at: number | null;
  revoked_at: number | null;
};

export type TokenIdentity = { tokenId: string; username: string; expiresAt: number };

export type McpIdentity =
  (TokenIdentity & { scope: "read" }) | McpAdminIdentity;

export type TokenOwner = Pick<
  typeof authUsers.$inferSelect,
  "id" | "role" | "banned" | "username"
>;
