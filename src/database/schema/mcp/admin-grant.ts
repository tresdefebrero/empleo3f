import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { mcpTokens } from "./token";

export const mcpAdminGrants = sqliteTable("mcp_admin_grants", {
  tokenId: text("token_id")
    .primaryKey()
    .references(() => mcpTokens.id, { onDelete: "cascade" }),
  // Keep the original account ID even when Better Auth removes the account.
  userId: text("user_id").notNull(),
});
